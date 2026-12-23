// 화면에 그리는 일. 그림 불러오기, 도트 글꼴, 빛 번짐, 카메라 흔들림을 맡습니다.
const W = 640;
const H = 360;

const View = {
  canvas: null,
  g: null,
  images: {},
  loading: {},
  shake: 0,
  letters: new Map(),
  glows: new Map(),

  async load(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext("2d");
    this.g.imageSmoothingEnabled = false;
    await Promise.all([this.image("sprites"), this.prepare(LEVELS.find((level) => level.id === "roof"))]);
  },
  // 한 번 부른 그림은 다시 받지 않습니다.
  image(name) {
    this.loading[name] ??= new Promise((done, fail) => {
      const image = new Image();
      image.onload = done;
      image.onerror = () => {
        delete this.loading[name];
        fail(new Error(`그림을 불러오지 못했습니다: art/${name}.png`));
      };
      image.src = `art/${name}.png`;
      this.images[name] = image;
    });
    return this.loading[name];
  },
  // 한 장에 필요한 배경. 보스가 있는 장만 새벽 그림이 있습니다.
  prepare(level) {
    const themes = level.arenas.length ? ["night", "dawn"] : ["night"];
    return Promise.all(["sky", "far", "middle", level.near, `ground_${level.id}`].flatMap((name) => themes.map((theme) => this.image(`${name}_${theme}`))));
  },

  // 도트 모음에서 한 장을 그립니다. (x, y)는 발밑이고 flip이면 왼쪽을 봅니다.
  sprite(name, x, y, { flip = false, alpha = 1, flash = 0, angle = 0, sx = 1, sy = 1, glow = 1 } = {}) {
    const [ix, iy, w, h, left, top, lights] = ART[name];
    const { g } = this;
    if (alpha <= 0) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(Math.round(x), Math.round(y));
    if (flip) g.scale(-1, 1);
    if (angle) g.rotate(angle);
    if (sx !== 1 || sy !== 1) g.scale(sx, sy);
    g.drawImage(this.images.sprites, ix, iy, w, h, left, top, w, h);
    if (flash > 0) {
      g.globalAlpha *= flash;
      g.drawImage(this.white(name), left, top);
    }
    g.restore();
    if (glow) for (const [gx, gy, rx, ry, color, strength] of lights) this.glow(x + (flip ? -gx : gx), y + gy, rx, ry, color, strength * glow * alpha);
  },

  // 맞았을 때 번쩍이는 하얀 실루엣
  white(name) {
    const id = `white:${name}`;
    if (!this.letters.has(id)) {
      const [ix, iy, w, h] = ART[name];
      const c = document.createElement("canvas");
      [c.width, c.height] = [w, h];
      const g = c.getContext("2d");
      g.drawImage(this.images.sprites, ix, iy, w, h, 0, 0, w, h);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#fff6e8";
      g.fillRect(0, 0, w, h);
      this.letters.set(id, c);
    }
    return this.letters.get(id);
  },

  // 네 단계로 끊은 빛 번짐
  glow(x, y, rx, ry, color, strength) {
    const { g } = this;
    if (strength <= 0) return;
    g.save();
    g.globalCompositeOperation = "lighter";
    g.fillStyle = color;
    for (let i = 4; i >= 1; i--) {
      g.globalAlpha = Math.min(1, strength * 0.16);
      g.beginPath();
      g.ellipse(Math.round(x), Math.round(y), (rx * i) / 4, (ry * i) / 4, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  },

  rect(x, y, w, h, color, alpha = 1) {
    this.g.globalAlpha = alpha;
    this.g.fillStyle = color;
    this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    this.g.globalAlpha = 1;
  },

  line(x0, y0, x1, y1, color, alpha = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    this.g.globalAlpha = alpha;
    this.g.fillStyle = color;
    for (let i = 0; i <= n; i++) this.g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
    this.g.globalAlpha = 1;
  },

  width(text, size) {
    return [...text].reduce((sum, ch) => sum + (FONT[size][ch]?.[0] ?? size), 0) - 1;
  },

  text(text, x, y, size, color, { align = "left", shadow, alpha = 1, bold = false } = {}) {
    if (align !== "left") x -= align === "center" ? Math.floor(this.width(text, size) / 2) : this.width(text, size);
    x = Math.round(x);
    y = Math.round(y);
    if (shadow) this.text(text, x + 1, y + 1, size, shadow, { alpha, bold });
    this.g.globalAlpha = alpha;
    for (const ch of text) {
      const id = `${size}${color}${ch}`;
      if (!this.letters.has(id)) {
        const [advance, dots] = FONT[size][ch] ?? FONT[size]["?"];
        const c = document.createElement("canvas");
        [c.width, c.height] = [advance + 2, size + 6];
        const g = c.getContext("2d");
        g.fillStyle = color;
        for (let i = 0; i < dots.length; i += 2) g.fillRect(dots[i], dots[i + 1], 1, 1);
        this.letters.set(id, c);
      }
      this.g.drawImage(this.letters.get(id), x, y);
      if (bold) this.g.drawImage(this.letters.get(id), x + 1, y);
      x += (FONT[size][ch] ?? FONT[size]["?"])[0];
    }
    this.g.globalAlpha = 1;
  },

  // 자판 모양 그림
  key(label, x, y, { on = true, size = 9 } = {}) {
    const w = Math.max(15, this.width(label, size) + 9);
    this.rect(x, y, w, 15, on ? "#fff2d8" : "#4a4868");
    this.rect(x, y + 13, w, 3, on ? "#b89a80" : "#2c2a48");
    this.text(label, x + Math.floor(w / 2) + 1, y + 2, size, on ? "#33203c" : "#8a88a8", { align: "center" });
    return w;
  },

  backdrop({ near }, camera, rise, dawn) {
    const { g } = this;
    for (const theme of ["night", "dawn"]) {
      const alpha = theme === "night" ? 1 : dawn;
      if (alpha <= 0) continue;
      g.globalAlpha = alpha;
      g.drawImage(this.images[`sky_${theme}`], 0, 0);
      for (const [name, speed] of [["far", 0.12], ["middle", 0.26], [near, 0.5]]) {
        const image = this.images[`${name}_${theme}`];
        const offset = Math.round(camera * speed) % image.width;
        for (let x = -offset; x < W; x += image.width) g.drawImage(image, x, Math.round(-rise * speed * 0.3));
      }
    }
    g.globalAlpha = 1;
  },

  ground({ id, top }, camera, rise, dawn) {
    this.g.drawImage(this.images[`ground_${id}_night`], camera, rise - top, W, H, 0, rise, W, H);
    if (dawn > 0) {
      this.g.globalAlpha = dawn;
      this.g.drawImage(this.images[`ground_${id}_dawn`], camera, rise - top, W, H, 0, rise, W, H);
      this.g.globalAlpha = 1;
    }
  },
};

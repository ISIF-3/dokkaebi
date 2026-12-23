// 겹겹이 움직이는 배경과 옥상 지형 그림. 같은 그림을 그믐밤과 새벽, 두 가지 색으로 만듭니다.
import { Canvas, HEIGHT, P, WIDTH, gradeWith, mix } from "../backgrounds/kit.mjs";
import { apartment, church, platform, pole, seoulTower, tower, villa } from "../backgrounds/parts.mjs";
import { dawnSky, inkSky } from "../backgrounds/rooftop.mjs";
import "../../game/js/level.js";

const { LEVEL } = globalThis;

// 칠한 곳만 남기고 나머지는 투명하게 저장하는 캔버스. loop가 참이면 좌우가 이어집니다.
class Layer extends Canvas {
  constructor(seed, width, loop) {
    super(seed, width, HEIGHT);
    this.loop = loop;
    this.mask = new Uint8Array(width * HEIGHT);
  }
  dot(x, y, color, alpha = 1) {
    x = Math.round(x);
    if (this.loop) x = ((x % this.width) + this.width) % this.width;
    super.dot(x, y, color, alpha);
    y = Math.round(y);
    if (alpha > 0.5 && x >= 0 && y >= 0 && x < this.width && y < HEIGHT) this.mask[y * this.width + x] = 1;
  }
  each(change) {
    for (let i = 0; i < this.mask.length; i++) {
      if (!this.mask[i]) continue;
      const color = change([...this.data.subarray(i * 3, i * 3 + 3)], Math.floor(i / this.width));
      this.data.set(color, i * 3);
    }
  }
  mist(color, from, to, amount) {
    this.each((c, y) => mix(c, color, P.clamp((y - from) / (to - from)) * amount));
  }
  image() {
    const buf = new P.Buf(this.width, HEIGHT);
    for (let i = 0; i < this.mask.length; i++)
      if (this.mask[i]) buf.px[i] = P.rgb(...[0, 1, 2].map((k) => P.clamp(Math.round(this.data[i * 3 + k]), 0, 255)));
    return buf;
  }
}

function sky(night) {
  const c = new Canvas(17);
  (night ? inkSky : dawnSky)(c);
  if (night) c.rect(0, 262, WIDTH, HEIGHT - 262, "#4d6496");
  return c.toBuffer();
}

function far(night) {
  const c = new Layer(21, 960, true);
  for (let x = 0; x < 960; x++) {
    const wave = Math.sin((x / 960) * Math.PI * 2) * 6 + Math.sin((x / 960) * Math.PI * 6) * 4;
    const top = 232 - Math.exp(-(((x - 300) / 110) ** 2)) * 46 - wave;
    for (let y = Math.round(top); y < HEIGHT; y++) c.dot(x, y, "#2c3868");
  }
  seoulTower(c, 300, 190, "#2c3868", "#3b4b80", false);
  for (let x = 0; x < 960; x += c.int(24, 40)) apartment(c, { x, top: c.int(196, 232), w: c.int(20, 32), h: 170, body: "#28315f", side: "#2f3a6c", lit: night ? 0.13 : 0.02, cell: 4 });
  if (!night) c.each(gradeWith(["#7d5788", "#c47f8a", "#ffd0a0"], 0.12, 2));
  c.mist(night ? "#3d4f86" : "#ffc890", 180, 300, 0.4);
  return c.image();
}

function middle(night) {
  const c = new Layer(34, 1280, true);
  const lit = night ? 0.17 : 0.03;
  [[-14, 172, 62, "101"], [58, 186, 58, "102"], [300, 178, 60, "105"], [372, 160, 64, "106"], [640, 182, 66, "201"], [716, 168, 60, "202"], [960, 176, 62, "305"], [1034, 188, 58, "306"]].forEach(([x, top, w, number]) =>
    apartment(c, { x, top, w, h: 200, body: "#1c2249", side: "#252d5a", number, lit }));
  for (const [x, top, w, crown] of [[170, 150, 34, 8], [520, 142, 40, 0], [566, 176, 30, 6], [850, 148, 36, 9], [1160, 158, 38, 0], [1204, 186, 30, 6]])
    tower(c, x, top, w, "#1f2652", { lit: night ? 0.24 : 0.04, crown, beacon: false });
  for (const [x, y] of [[262, 224], [478, 218], [812, 222], [1118, 220]]) church(c, x, y, "#1a1e42", false);
  if (!night) c.each(gradeWith(["#4f3d70", "#96628a", "#ffd2a2"], 0.12, 1.7));
  c.mist(night ? "#33427a" : "#ffb488", 200, 320, night ? 0.5 : 0.36);
  return c.image();
}

function near(night) {
  const c = new Layer(55, 1280, true);
  const tanks = ["yellow", undefined, "blue", undefined, undefined, "yellow", undefined, "blue"];
  for (let x = 0, i = 0; x < 1270; i++) {
    const w = Math.min(c.int(62, 96), 1280 - x);
    villa(c, x, c.int(254, 280), w, { tank: w > 60 ? tanks[i % tanks.length] : undefined, warm: night ? 0.1 : 0 });
    x += w + c.int(2, 14);
  }
  for (const x of [120, 560, 980]) pole(c, x, 196);
  for (const [a, b] of [[120, 560], [560, 980], [980, 1400]])
    for (const [y, sag] of [[205, 15], [211, 19], [218, 14]]) c.cable(a + 2, y, b + 2, y, sag, "#0c0b1c");
  if (!night) c.each(gradeWith(["#3b2d58", "#8f5b78", "#e89a80", "#ffe0b0"], 0.3, 1.6));
  c.mist(night ? "#34437c" : "#f0a088", 180, 330, night ? 0.44 : 0.3);
  return c.image();
}

const RIM = "#8fe3dc";
const EDGE = "#5f8aa0";
const props = {
  ac(c, { x, y, w, h }) {
    const top = y;
    c.rect(x, top, w, h, "#1d1c38");
    c.rect(x, top, w, 1, RIM);
    c.rect(x + w - 1, top, 1, h, EDGE);
    c.disc(x + Math.floor(w / 2) - 6, top + 12, 9, 9, "#0c0b18");
    c.rect(x + Math.floor(w / 2) - 7, top + 4, 2, 17, "#2a2a4c");
    c.rect(x + Math.floor(w / 2) - 14, top + 11, 17, 2, "#2a2a4c");
    for (let i = 0; i < 5; i++) c.rect(x + w - 12, top + 5 + i * 3, 8, 1, "#33335a");
  },
  duct(c, { x, y, w, h }) {
    c.rect(x, 0, w, y + h, "#191832");
    for (let j = 8; j < y + h; j += 24) {
      c.rect(x - 2, j, w + 4, 4, "#2a294c");
      c.rect(x - 2, j, w + 4, 1, EDGE);
    }
    c.rect(x + w - 1, 0, 1, y + h, RIM);
    c.rect(x + 6, 0, 3, y + h, "#23224a");
    c.rect(x, y + h - 5, w, 5, "#2f2e54");
    c.rect(x, y + h - 1, w, 1, RIM);
    for (const i of [x + 4, x + w - 7]) c.rect(i, y + h, 3, 20, "#141330");
  },
  shed(c, { x, y, w, h }) {
    c.rect(x, y, w, h, "#17152f");
    c.rect(x - 2, y, w + 4, 4, "#25244a");
    c.rect(x - 2, y, w + 4, 1, RIM);
    c.rect(x + w - 1, y + 4, 1, h - 4, EDGE);
    c.rect(x + 20, y + 32, 24, 48, "#1c2040");
    c.frame(x + 19, y + 31, 26, 49, "#0a0916");
    c.rect(x + 38, y + 56, 2, 3, "#8fa6bd");
  },
  house(c, { x, y }) {
    c.rect(x, y - 76, 92, 76, "#131127");
    c.rect(x - 4, y - 80, 104, 5, "#1f1d3b");
    c.rect(x - 4, y - 80, 104, 1, EDGE);
    c.rect(x + 91, y - 75, 1, 75, "#4a7c92");
    c.rect(x + 58, y - 46, 24, 46, "#1c2040");
    c.frame(x + 57, y - 47, 26, 48, "#0a0916");
    c.rect(x + 76, y - 24, 2, 3, "#8fa6bd");
    c.rect(x + 14, y - 54, 32, 24, "#0a0916");
    c.rect(x + 16, y - 52, 28, 20, "#d8904c");
    c.rect(x + 16, y - 52, 28, 5, "#ffc878");
    c.rect(x + 29, y - 52, 2, 20, "#0a0916");
  },
  jars(c, { x, y }) {
    for (const [dx, w, h] of [[12, 11, 14], [0, 15, 20], [23, 13, 15]]) {
      for (let j = 0; j < h; j++) {
        const half = Math.round((w / 2) * Math.sin(0.75 + (j / h) * 1.95));
        const mid = x + dx + Math.floor(w / 2);
        c.rect(mid - half, y - h + j, half * 2, 1, "#2c2038");
        if (j > 1 && j < h - 2) c.dot(mid + half - 1, y - h + j, "#6f93a6");
      }
      c.rect(x + dx + 1, y - h - 2, w - 2, 3, "#443248");
      c.rect(x + dx + 1, y - h - 2, w - 2, 1, "#6d86a0");
    }
  },
  laundry(c, { x, y }) {
    for (const i of [x, x + 74]) c.rect(i, y - 50, 2, 50, "#15132a");
    c.rect(x + 75, y - 50, 1, 50, "#4a7c92");
    c.cable(x + 1, y - 48, x + 75, y - 48, 3, "#5c6a90");
    const patch = ["#6a4560", "#3f4c7c", "#7e5848", "#364472", "#78406a", "#4a5488"];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) c.rect(x + 10 + i * 8, y - 45 + j * 8, 8, 8, patch[(i * 2 + j * 3) % 6]);
    c.rect(x + 49, y - 45, 1, 32, "#8fc4c8");
    c.rect(x + 55, y - 45, 14, 19, "#39426e");
  },
  antenna(c, { x, y }) {
    c.rect(x, y - 44, 2, 44, "#171430");
    c.rect(x + 1, y - 44, 1, 44, "#3f6d84");
    for (const [dy, half] of [[42, 9], [36, 7], [30, 5]]) c.rect(x - half, y - dy, half * 2 + 2, 2, "#1f1d3b");
  },
  tank(c, { x, y, color }) {
    const body = color === "blue" ? "#34628f" : "#94793a";
    c.rect(x + 2, y - 14, 3, 14, "#171430");
    c.rect(x + 25, y - 14, 3, 14, "#171430");
    c.rect(x, y - 38, 30, 25, body);
    c.rect(x, y - 38, 9, 25, mix(body, "#0b0a1c", 0.45));
    c.rect(x + 4, y - 41, 22, 3, mix(body, "#ffffff", 0.15));
    for (const dy of [32, 25, 18]) c.rect(x, y - dy, 30, 1, mix(body, "#0b0a1c", 0.35));
    c.rect(x + 29, y - 38, 1, 25, RIM);
  },
};

function ground(night) {
  const c = new Layer(72, LEVEL.width, false);
  for (const p of LEVEL.props) props[p.look](c, p);
  for (const { x, y, w } of LEVEL.roofs) {
    platform(c, x, y, w);
    c.rect(x, y, 1, HEIGHT - y, "#2c4a62");
    for (let j = y + 26; j < HEIGHT; j += 30)
      for (let i = x + 16; i < x + w - 24; i += 34) {
        const on = night && c.chance(0.09);
        c.rect(i - 1, j - 1, 18, 14, "#07060f");
        c.rect(i, j, 16, 12, on ? "#5f86a8" : "#171732");
        c.rect(i + 7, j, 2, 12, "#07060f");
      }
  }
  for (const b of LEVEL.blocks) props[b.look](c, b);
  for (const { x, y, w } of LEVEL.planks) {
    c.rect(x, y, w, 5, "#2a2648");
    c.rect(x, y, w, 1, RIM);
    c.rect(x, y + 4, w, 1, "#0f0d20");
    for (let i = x + 11; i < x + w; i += 12) c.rect(i, y + 1, 1, 3, "#17152f");
    for (const i of [x + 6, x + w - 8]) {
      c.line(i, y + 5, i + (i < x + w / 2 ? 8 : -8), y + 15, "#1d1a38");
      c.rect(i, y + 5, 2, 12, "#1d1a38");
    }
  }
  if (!night) c.each(gradeWith(["#271f3e", "#5d4266", "#d08a80", "#ffe2b0"], 0.25, 1.5));
  return c.image();
}

export const scenery = () =>
  Object.entries({ sky, far, middle, near, ground }).flatMap(([name, draw]) => [
    [`${name}_night`, draw(true)],
    [`${name}_dawn`, draw(false)],
  ]);

// 배경을 그리는 데 쓰는 도구 모음입니다. 모든 좌표는 640×360 화면의 실제 도트입니다.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import P from "../codixel/pixel.cjs";

export { P };
export const WIDTH = 640;
export const HEIGHT = 360;

const rgbCache = new Map();
export function rgb(color) {
  if (typeof color !== "string") return color;
  if (!rgbCache.has(color)) rgbCache.set(color, [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)));
  return rgbCache.get(color);
}
export const mix = (a, b, t) => P.mix(rgb(a), rgb(b), t);

// 갈무리(OFL-1.1) 비트맵 글꼴에서 필요한 글자만 읽습니다.
const require = createRequire(import.meta.url);
const fonts = new Map();
function loadFont(size) {
  if (!fonts.has(size)) {
    const file = path.join(path.dirname(require.resolve("galmuri/package.json")), "dist", `Galmuri${size}.bdf`);
    const text = readFileSync(file, "utf8");
    const ascent = Number(text.match(/^FONT_ASCENT (\d+)/m)[1]);
    fonts.set(size, { text, ascent, glyphs: new Map() });
  }
  return fonts.get(size);
}
function glyph(font, char) {
  if (!font.glyphs.has(char)) {
    const start = font.text.indexOf(`\nENCODING ${char.codePointAt(0)}\n`);
    if (start < 0) throw new Error(`글꼴에 없는 글자입니다: ${char}`);
    const body = font.text.slice(start, font.text.indexOf("ENDCHAR", start));
    const [w, h, left, bottom] = body.match(/^BBX (-?\d+) (-?\d+) (-?\d+) (-?\d+)/m).slice(1).map(Number);
    const rows = body.slice(body.indexOf("BITMAP") + 7).trim().split("\n");
    const dots = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if ((parseInt(rows[y].slice((x >> 2), (x >> 2) + 1), 16) >> (3 - (x & 3))) & 1)
          dots.push([left + x, font.ascent - bottom - h + y]);
    font.glyphs.set(char, { dots, advance: Number(body.match(/^DWIDTH (\d+)/m)[1]) });
  }
  return font.glyphs.get(char);
}

// 밝기를 색 띠로 바꿉니다. keep만큼 원래 색을 남깁니다.
export function gradeWith(colors, keep = 0.25, gain = 1) {
  const stops = colors.map(rgb);
  return (color) => {
    const light = P.clamp(((color[0] * 0.3 + color[1] * 0.5 + color[2] * 0.2) / 255) * gain);
    return P.mix(P.ramp(stops, light), color, keep);
  };
}

export class Canvas {
  constructor(seed = 1, width = WIDTH, height = HEIGHT) {
    this.width = width;
    this.height = height;
    this.data = new Float32Array(width * height * 3);
    this.random = P.rng(seed);
  }
  int(min, max) {
    return min + Math.floor(this.random() * (max - min + 1));
  }
  chance(p) {
    return this.random() < p;
  }
  pick(list) {
    return list[Math.floor(this.random() * list.length)];
  }

  dot(x, y, color, alpha = 1) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 3;
    const c = rgb(color);
    for (let k = 0; k < 3; k++) this.data[i + k] += (c[k] - this.data[i + k]) * alpha;
  }
  get(x, y) {
    x = P.clamp(Math.round(x), 0, this.width - 1);
    y = P.clamp(Math.round(y), 0, this.height - 1);
    const i = (y * this.width + x) * 3;
    return [this.data[i], this.data[i + 1], this.data[i + 2]];
  }
  rect(x, y, w, h, color, alpha = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, color, alpha);
  }
  frame(x, y, w, h, color) {
    this.rect(x, y, w, 1, color);
    this.rect(x, y + h - 1, w, 1, color);
    this.rect(x, y, 1, h, color);
    this.rect(x + w - 1, y, 1, h, color);
  }
  line(x0, y0, x1, y1, color, alpha = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.dot(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, color, alpha);
  }
  // 두 점 사이에 늘어진 전깃줄
  cable(x0, y0, x1, y1, sag, color, alpha = 1) {
    let last = y0;
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      const y = Math.round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t));
      const from = x === x0 ? y : last < y ? last + 1 : last > y ? last - 1 : y;
      for (let yy = Math.min(from, y); yy <= Math.max(from, y); yy++) this.dot(x, yy, color, alpha);
      last = y;
    }
  }
  disc(cx, cy, rx, ry, color, alpha = 1) {
    for (let y = -ry; y <= ry; y++)
      for (let x = -rx; x <= rx; x++)
        if ((x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2 <= 1) this.dot(cx + x, cy + y, color, alpha);
  }
  // 색 띠 사이만 살짝 섞는 세로 그라데이션
  sky(y0, y1, colors, steps) {
    for (let y = y0; y < y1; y++)
      for (let x = 0; x < this.width; x++) {
        const v = ((y - y0) / (y1 - y0)) * steps;
        const band = Math.floor(v + (P.bt(x, y) - 0.5) * 0.35);
        this.dot(x, y, P.ramp(colors.map(rgb), P.clamp(band / (steps - 1))));
      }
  }
  // 빛 번짐. 네 단계로 끊고 경계만 섞어 도트 느낌을 지킵니다.
  glow(cx, cy, rx, ry, color, strength = 0.5) {
    const c = rgb(color);
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(this.height - 1, cy + ry); y++)
      for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(this.width - 1, cx + rx); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d >= 1) continue;
        const v = Math.floor((1 - d) ** 1.7 * 6 + P.bt(x, y) * 0.9) / 6;
        const i = (y * this.width + x) * 3;
        for (let k = 0; k < 3; k++) this.data[i + k] += c[k] * v * strength * (1 - this.data[i + k] / 300);
      }
  }
  haze(color, alphaAt) {
    for (let y = 0; y < this.height; y++) {
      const a = alphaAt(y);
      if (a > 0) for (let x = 0; x < this.width; x++) this.dot(x, y, color, a);
    }
  }
  // draw가 새로 칠한 도트에만 grade를 적용합니다. 같은 장소를 다른 시간대의 색으로 바꿀 때 씁니다.
  layer(draw, grade) {
    const before = this.data.slice();
    draw();
    if (!grade) return;
    for (let i = 0; i < this.data.length; i += 3) {
      if ([0, 1, 2].every((k) => this.data[i + k] === before[i + k])) continue;
      const n = i / 3;
      const color = grade([this.data[i], this.data[i + 1], this.data[i + 2]], n % this.width, Math.floor(n / this.width));
      for (let k = 0; k < 3; k++) this.data[i + k] = color[k];
    }
  }
  textWidth(text, size) {
    const font = loadFont(size);
    return [...text].reduce((sum, ch) => sum + glyph(font, ch).advance, 0) - 1;
  }
  text(text, x, y, size, color) {
    const font = loadFont(size);
    for (const ch of text) {
      const g = glyph(font, ch);
      for (const [dx, dy] of g.dots) this.dot(x + dx, y + dy, color);
      x += g.advance;
    }
  }
  boldText(text, x, y, size, color) {
    this.text(text, x, y, size, color);
    this.text(text, x + 1, y, size, color);
  }
  textDown(text, x, y, size, color, gap = 1) {
    [...text].forEach((ch, i) => this.text(ch, x, y + i * (size + gap), size, color));
  }
  // 글자로 찍은 도트 그림. 색 규칙은 draw.mjs와 같습니다.
  sprite(art, x, y, { palette, rim = {} }) {
    const sides = { right: [1, 0], top: [0, -1], left: [-1, 0] };
    const isEmpty = (i, j) => (art[j]?.[i] ?? " ") === " ";
    art.forEach((row, j) =>
      [...row].forEach((key, i) => {
        if (key === " ") return;
        const edge = Object.keys(sides).find((s) => rim[s]?.[key] && isEmpty(i + sides[s][0], j + sides[s][1]));
        this.dot(x + i, y + j, edge ? rim[edge][key] : palette[key]);
      }),
    );
  }
  toBuffer() {
    const buf = new P.Buf(this.width, this.height);
    for (let i = 0; i < this.width * this.height; i++)
      buf.px[i] = P.rgb(...[0, 1, 2].map((k) => P.clamp(Math.round(this.data[i * 3 + k]), 0, 255)));
    return buf;
  }
}

const here = path.dirname(fileURLToPath(import.meta.url));
const nubi = JSON.parse(readFileSync(path.join(here, "..", "sprites", "01_nubi_simple_v3.json"), "utf8"));
export function drawNubi(c, pose, x, ground, { night = true } = {}) {
  const { art } = nubi.poses.find((p) => p.name === pose);
  c.sprite(art, x, ground - art.length, night ? nubi.night : nubi);
}

// 옆모습 행인. 얼굴은 그리지 않습니다. facing이 1이면 오른쪽을 봅니다.
export function drawPerson(c, x, ground, { coat, shade, legs, hair, facing, skin = "#f0c09a", height = 62, apron, rim, phone }) {
  const top = ground - height;
  const hip = ground - Math.round(height * 0.38);
  const put = (dx, y, w, h, color) => c.rect(facing > 0 ? x + dx : x - dx - w + 1, y, w, h, color);
  // 다리와 신발
  put(-5, hip, 5, ground - hip, mix(legs, "#000000", 0.25));
  put(1, hip, 5, ground - hip, legs);
  put(-5, ground - 2, 6, 2, mix(legs, "#000000", 0.5));
  put(1, ground - 2, 7, 2, mix(legs, "#000000", 0.5));
  // 몸통
  const chest = top + 15;
  put(-6, chest, 13, 1, coat);
  put(-7, chest + 1, 15, hip - chest + 2, coat);
  put(-7, chest + 1, 4, hip - chest + 2, shade);
  if (apron) put(1, chest + 7, 7, hip - chest + 1, apron);
  // 머리
  put(-2, top + 11, 5, 5, mix(skin, shade, 0.4));
  put(-4, top + 1, 10, 11, skin);
  put(-6, top + 1, 6, 11, hair);
  put(-5, top - 1, 10, 2, hair);
  put(-5, top + 1, 11, 3, hair);
  // 팔
  put(-3, chest + 3, 5, 12, shade);
  put(0, chest + 12, 10, 4, coat);
  put(10, chest + 12, 3, 4, skin);
  if (phone) {
    put(12, chest + 8, 3, 6, phone);
    c.glow(x + facing * 9, chest + 2, 20, 20, phone, 0.5);
    put(5, top + 5, 1, 6, mix(skin, phone, 0.7));
  }
  if (rim) {
    put(7, chest + 2, 1, 10, rim);
    put(5, top + 4, 1, 7, rim);
    put(5, hip + 3, 1, ground - hip - 5, rim);
  }
}

// 글자 하나의 너비와 점들. 점은 x, y를 이어 붙인 배열입니다.
export function glyphOf(size, char) {
  const { advance, dots } = glyph(loadFont(size), char);
  return [advance, dots.flat()];
}

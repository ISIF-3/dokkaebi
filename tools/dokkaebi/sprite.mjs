// 투명한 바탕에 도깨비 하나를 그리는 도구입니다. 좌표 (0, 0)은 두 발 사이의 바닥이고, 위로 갈수록 y가 작아집니다.
import { P, mix, rgb } from "../backgrounds/kit.mjs";

const key = (x, y) => `${x},${y}`;
// 먹물은 빛을 받지 않습니다.
export const INK = "#0a0914";

export class Sprite {
  constructor() {
    this.dots = new Map();
    this.glows = [];
  }
  dot(x, y, color) {
    this.dots.set(key(Math.round(x), Math.round(y)), rgb(color));
  }
  erase(x, y, w = 1, h = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dots.delete(key(x + i, y + j));
  }
  rect(x, y, w, h, color) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, color);
  }
  disc(cx, cy, rx, ry, color) {
    for (let y = -ry; y <= ry; y++)
      for (let x = -rx; x <= rx; x++) if ((x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2 <= 1) this.dot(cx + x, cy + y, color);
  }
  // 꼭짓점을 이은 면
  poly(points, color) {
    const ys = points.map(([, y]) => y);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const cuts = [];
      points.forEach(([x0, y0], i) => {
        const [x1, y1] = points[(i + 1) % points.length];
        const at = y + 0.01;
        if (y0 <= at !== y1 <= at) cuts.push(x0 + ((at - y0) * (x1 - x0)) / (y1 - y0));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = Math.round(cuts[i]); x <= Math.round(cuts[i + 1]); x++) this.dot(x, y, color);
    }
  }
  // 점을 부드럽게 이은 굵은 선. 굵기는 시작과 끝을 따로 정합니다.
  stroke(points, from, to, color) {
    const steps = 24 * (points.length - 1);
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * (points.length - 1);
      const k = Math.min(points.length - 2, Math.floor(t));
      const u = t - k;
      const at = (n) => points[P.clamp(n, 0, points.length - 1)];
      const [x, y] = [0, 1].map((a) => {
        const [p0, p1, p2, p3] = [k - 1, k, k + 1, k + 2].map((n) => at(n)[a]);
        return 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u ** 3);
      });
      const size = Math.max(1, Math.round(from + (to - from) * (i / steps)));
      const half = Math.floor(size / 2);
      for (let b = 0; b < size; b++)
        for (let a = 0; a < size; a++) if (size < 4 || Math.hypot(a - (size - 1) / 2, b - (size - 1) / 2) <= size / 2) this.dot(Math.round(x) - half + a, Math.round(y) - half + b, color);
    }
  }
  // 한 덩어리를 그리고 세 단계로 명암을 넣습니다. 빛은 오른쪽 위에서 옵니다.
  part(color, draw, { side = 3, foot = 1, dark = 0.42, light = 0.16, ink = "#0b0a1c" } = {}) {
    const mask = new Sprite();
    draw(mask, color);
    const has = (x, y) => mask.dots.has(key(x, y));
    for (const id of mask.dots.keys()) {
      const [x, y] = id.split(",").map(Number);
      const base = mask.dots.get(id);
      let shaded = base;
      if (Array.from({ length: side }, (_, i) => i + 1).some((i) => !has(x - i, y)) || !has(x, y + foot)) shaded = mix(base, ink, dark);
      else if (!has(x + 1, y) || !has(x, y - 1)) shaded = mix(base, "#ffffff", light);
      this.dots.set(id, shaded);
    }
  }
  glow(x, y, rx, ry, color, strength) {
    this.glows.push([x, y, rx, ry, color, strength]);
  }
  // 바깥 가장자리에 빛을 두릅니다. 오른쪽은 또렷하게, 위쪽은 옅게 넣고 먹물은 건너뜁니다.
  rim(color, amount = 0.85) {
    const lit = [];
    for (const [id, base] of this.dots) {
      if (base === rgb(INK)) continue;
      const [x, y] = id.split(",").map(Number);
      if (!this.dots.has(key(x + 1, y)) && !this.dots.has(key(x + 2, y))) lit.push([id, mix(base, color, amount)]);
      else if (!this.dots.has(key(x, y - 1)) && !this.dots.has(key(x, y - 2))) lit.push([id, mix(base, color, amount * 0.55)]);
    }
    for (const [id, c] of lit) this.dots.set(id, c);
    return this;
  }
  bounds() {
    const points = [...this.dots.keys()].map((id) => id.split(",").map(Number));
    const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
    return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  }
  // 배경 위에 세웁니다. facing이 -1이면 왼쪽을 봅니다.
  stamp(c, x, ground, facing = 1) {
    for (const [id, color] of this.dots) {
      const [i, j] = id.split(",").map(Number);
      c.dot(x + i * facing, ground + j, color);
    }
    for (const [gx, gy, rx, ry, color, strength] of this.glows) c.glow(x + gx * facing, ground + gy, rx, ry, color, strength);
  }
  toBuffer(margin = 4) {
    const { left, right, top, bottom } = this.bounds();
    const buf = new P.Buf(right - left + 1 + margin * 2, bottom - top + 1 + margin * 2);
    for (const [id, color] of this.dots) {
      const [x, y] = id.split(",").map(Number);
      buf.px[(y - top + margin) * buf.w + x - left + margin] = P.col(color.map((v) => Math.round(P.clamp(v, 0, 255))));
    }
    return buf;
  }
}

// 도깨비불. 착한 도깨비는 주황, 나쁜 도깨비는 푸른 불입니다.
export function flame(s, x, y, kind) {
  const [outer, inner, core] = kind === "good" ? ["#ff8a2e", "#ffc65a", "#fff4c8"] : ["#2f7fe0", "#6cc3f5", "#e0f6ff"];
  s.disc(x, y, 2, 2, outer);
  s.rect(x - 1, y - 4, 2, 2, outer);
  s.dot(x, y - 5, outer);
  s.dot(x + 1, y - 7, outer);
  s.disc(x, y, 1, 1, inner);
  s.dot(x, y + 1, core);
  s.glow(x, y, 18, 18, outer, 0.55);
}

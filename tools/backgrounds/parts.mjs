// 여러 장면에서 함께 쓰는 서울의 조각들입니다.
import { HEIGHT, P, WIDTH, mix } from "./kit.mjs";

export const COLD = "#7fb6d8";
export const WARM = "#ffb45c";
export const RIM = "#8fe3dc";

export function apartment(c, { x, top, w, h, body, side, number, lit, cell = 5 }) {
  const depth = Math.max(4, Math.round(w * 0.16));
  c.rect(x, top, w, h, body);
  c.rect(x, top, depth, h, side);
  c.rect(x + w - 12, top - 5, 8, 5, body);
  c.rect(x, top, w, 1, mix(side, "#9fb4dc", 0.35));
  // 복도 계단 기둥
  const stair = x + depth + Math.round((w - depth) / 2) - 1;
  c.rect(stair, top - 3, 3, h + 3, mix(body, "#000000", 0.25));
  const windows = [];
  for (let y = top + 5; y < top + h - 3; y += cell + 1)
    for (let i = x + depth + 3; i < x + w - 4; i += cell) {
      if (Math.abs(i + 1 - stair) < 4) continue;
      const on = c.chance(lit);
      const color = on ? (c.chance(0.3) ? WARM : COLD) : mix(body, "#000010", 0.3);
      c.rect(i, y, 3, 2, color, on ? 0.85 : 1);
      if (on) windows.push([i + 1, y + 1, color]);
    }
  for (const [wx, wy, color] of windows) c.glow(wx, wy, 5, 5, color, 0.22);
  if (number) c.textDown(number, x + Math.floor((depth - 6) / 2), top + 8, 9, mix(side, "#c9d8f0", 0.4), 2);
}

export function villa(c, x, top, w, { tank, warm = 0 }) {
  const brick = c.pick(["#2a2342", "#241f3d", "#2e263f"]);
  const h = HEIGHT - top;
  c.rect(x, top, w, h, brick);
  for (let y = top + 6; y < top + h; y += 3)
    for (let i = x + ((y / 3) % 2) * 3; i < x + w; i += 7) if (c.chance(0.3)) c.rect(i, y, 4, 1, mix(brick, "#5a4a70", 0.22));
  c.rect(x - 1, top, w + 2, 3, "#3a3560");
  c.rect(x - 1, top, w + 2, 1, "#5d6ba0");
  for (let y = top + 13; y < top + 70; y += 24)
    for (let i = x + 8; i < x + w - 14; i += 24) {
      const on = c.chance(warm);
      c.rect(i - 1, y - 1, 14, 12, "#171430");
      c.rect(i, y, 12, 10, on ? WARM : c.chance(0.14) ? "#4d7391" : "#1f2145");
      if (on) c.rect(i, y, 12, 3, "#ffd38a");
      c.rect(i + 6, y, 1, 10, "#171430");
      c.rect(i - 1, y + 10, 14, 1, on ? "#a86a3c" : "#3a3560");
      if (on) c.glow(i + 6, y + 6, 24, 20, "#ff9436", 0.42);
    }
  if (tank) {
    const color = tank === "blue" ? "#2f5a86" : "#8a7136";
    const tx = x + w - 24;
    c.rect(tx + 1, top - 5, 2, 5, "#171430");
    c.rect(tx + 13, top - 5, 2, 5, "#171430");
    c.rect(tx, top - 17, 16, 12, color);
    c.rect(tx, top - 17, 5, 12, mix(color, "#0b0a1c", 0.45));
    c.rect(tx + 2, top - 19, 12, 2, mix(color, "#ffffff", 0.15));
    c.rect(tx, top - 12, 16, 1, mix(color, "#0b0a1c", 0.35));
  }
}

export function pole(c, x, top) {
  c.rect(x, top, 5, HEIGHT - top, "#0f0e22");
  c.rect(x + 4, top, 1, HEIGHT - top, "#3d5876");
  for (const [dy, half] of [[8, 24], [18, 18]]) {
    c.rect(x + 2 - half, top + dy, half * 2, 2, "#0f0e22");
    for (let i = -half; i < half; i += 9) c.rect(x + 3 + i, top + dy - 3, 2, 3, "#26304f");
  }
  c.rect(x - 11, top + 28, 9, 15, "#15142c");
  c.rect(x - 11, top + 28, 9, 1, "#3d5876");
  c.rect(x + 7, top + 32, 8, 13, "#15142c");
  c.rect(x + 14, top + 32, 1, 13, "#3d5876");
}

export function platform(c, x, top, w) {
  c.rect(x, top, w, HEIGHT - top, "#0e0c1d");
  c.rect(x, top, w, 5, "#1b1a35");
  c.rect(x, top, w, 1, RIM);
  c.rect(x, top + 1, w, 1, "#4a7c92");
  c.rect(x + w - 1, top, 1, HEIGHT - top, "#3f6d84");
  for (let y = top + 12; y < HEIGHT; y += 5)
    for (let i = x + (y % 2) * 5; i < x + w - 9; i += 11) if (c.chance(0.22)) c.rect(i, y, 8, 3, "#151329");
  // 번진 물때
  for (let i = x + 6; i < x + w - 4; i += c.int(9, 26)) c.rect(i, top + 5, c.int(1, 3), c.int(3, 16), "#090814");
}

// 달이 거의 사라진 밤의 초승달 모양 달
export function thinMoon(c, cx, cy, r = 9) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (Math.hypot(x, y) <= r && Math.hypot(x - 2.2, y + 1.2) > r) c.dot(cx + x, cy + y, "#dfe8f2");
  c.glow(cx - 4, cy + 2, 40, 34, "#5f7fb8", 0.35);
}

// 하늘에 번진 먹물. (cx, cy)를 중심으로 rx, ry만큼 퍼집니다.
export function ink(c, cx, cy, rx, ry, seed, { bottom = 200, eyes } = {}) {
  for (let y = 0; y < bottom; y++)
    for (let x = 0; x < WIDTH; x++) {
      const bend = P.fbm(x * 0.006, y * 0.012, 3, seed) * 70;
      const streak = P.fbm((x + y * 1.6) * 0.0065, (y + bend) * 0.034, 4, seed + 16);
      const v = streak * 0.75 + (1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * 0.62;
      if (v > 0.66) c.dot(x, y, "#07060f");
      else if (v > 0.58) c.dot(x, y, "#0c0b1b");
      else if (v > 0.51) c.dot(x, y, "#141634", 0.8);
    }
  for (const [x, y, dir] of eyes ?? []) {
    c.glow(x, y, 26, 16, "#3f8fe0", 0.55);
    for (let i = -7; i <= 7; i++)
      for (let j = 0; j <= (Math.abs(i) > 5 ? 0 : 1); j++)
        c.dot(x + i, y + Math.round((i * dir) / 4) + j, Math.abs(i) < 4 ? "#d9f4ff" : "#6cc3f5");
  }
}

// 유리로 된 사무실 건물. lit은 불 켜진 창의 비율입니다.
export function tower(c, x, top, w, body, { lit = 0.2, colors = [COLD, WARM], crown = 0, floor = 4, bottom = HEIGHT, glow = 0, beacon = true } = {}) {
  c.rect(x, top, w, bottom - top, body);
  c.rect(x, top, 2, bottom - top, mix(body, "#a8c0f0", 0.14));
  c.rect(x + w - 3, top, 3, bottom - top, mix(body, "#000010", 0.22));
  c.rect(x, top, w, 1, mix(body, "#c0d4ff", 0.3));
  if (crown) {
    c.rect(x + 4, top - crown, w - 8, crown, body);
    c.rect(x + Math.floor(w / 2), top - crown - 12, 1, 12, body);
    if (beacon) {
      c.dot(x + Math.floor(w / 2), top - crown - 13, "#ff5a5a");
      c.glow(x + Math.floor(w / 2), top - crown - 13, 6, 6, "#ff4040", 0.5);
    }
  }
  for (let y = top + 4; y < bottom - 3; y += floor) {
    const busy = c.chance(lit * 0.7);
    for (let i = x + 4; i < x + w - 5; i += 4) {
      const on = c.chance(busy ? 0.75 : lit * 0.55);
      c.rect(i, y, 3, floor - 2, on ? mix(body, c.pick(colors), busy ? 0.8 : 0.62) : mix(body, "#000010", 0.2));
    }
    if (busy && glow) c.glow(x + w / 2, y, w * 0.7, 9, c.pick(colors), glow);
  }
}

// 언덕 위 서울타워
export function seoulTower(c, x, base, body, light, beacon = true) {
  c.rect(x, base - 50, 1, 24, light);
  c.rect(x - 2, base - 40, 5, 4, body);
  c.rect(x - 3, base - 36, 7, 3, light);
  c.rect(x - 1, base - 33, 3, 34, body);
  if (!beacon) return;
  c.dot(x, base - 51, "#ff5a5a");
  c.glow(x, base - 51, 7, 7, "#ff4040", 0.5);
}

export function ridge(c, bottom, color, height) {
  for (let x = 0; x < WIDTH; x++) for (let y = Math.round(height(x)); y < bottom; y++) c.dot(x, y, color);
}

export function church(c, x, y, body, lit = true) {
  c.rect(x - 7, y + 12, 15, 60, body);
  for (let j = 0; j < 8; j++) c.rect(x - Math.floor(j / 2), y + 6 + j, 1 + 2 * Math.floor(j / 2), 1, body);
  c.rect(x, y - 5, 1, 9, "#ff5468");
  c.rect(x - 2, y - 3, 5, 1, "#ff5468");
  if (lit) c.glow(x, y - 2, 14, 14, "#ff2f4a", 0.45);
}

// 네온 간판
export function sign(c, x, y, text, color, { size = 9, down = false, board = "#120d20", solid = false } = {}) {
  const w = down ? size + 7 : c.textWidth(text, size) + 11;
  const h = down ? [...text].length * (size + 2) + 6 : size + 9;
  c.rect(x, y, w, h, solid ? mix(color, "#1a0f28", 0.18) : board);
  c.frame(x, y, w, h, solid ? mix(color, "#ffffff", 0.45) : color);
  c.glow(x + w / 2, y + h / 2, w * 0.75 + 12, h * 0.75 + 12, color, 0.4);
  const ink = solid ? "#fff8ec" : mix(color, "#ffffff", 0.5);
  if (down) c.textDown(text, x + 4, y + 4, size, ink, 2);
  else if (size >= 11) c.boldText(text, x + 5, y + 4, size, ink);
  else c.text(text, x + 6, y + 4, size, ink);
}

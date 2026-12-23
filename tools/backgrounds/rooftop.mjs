// 1장 〈버려진 밤〉. 그믐밤의 주택가 옥상. 하늘, 산과 탑, 아파트, 빌라촌, 옥상 발판 순서로 다섯 겹입니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, mix } from "./kit.mjs";

const COLD = "#7fb6d8";
const WARM = "#ffb45c";
const RIM = "#8fe3dc";

function inkSky(c) {
  c.sky(0, 262, ["#0b0a1c", "#12132e", "#1f2450", "#33407a", "#4d6496"], 14);
  // 그믐달
  for (let y = -9; y <= 9; y++)
    for (let x = -9; x <= 9; x++) if (Math.hypot(x, y) <= 9 && Math.hypot(x - 2.2, y + 1.2) > 9) c.dot(92 + x, 46 + y, "#dfe8f2");
  c.glow(88, 48, 40, 34, "#5f7fb8", 0.35);
  // 오른쪽 위에서 흘러내리는 먹물 그림자
  for (let y = 0; y < 200; y++)
    for (let x = 0; x < WIDTH; x++) {
      const bend = P.fbm(x * 0.006, y * 0.012, 3, 5) * 70;
      const streak = P.fbm((x + y * 1.6) * 0.0065, (y + bend) * 0.034, 4, 21);
      const mass = 1 - Math.hypot((x - 505) / 330, (y - 34) / 112);
      const v = streak * 0.75 + mass * 0.62;
      if (v > 0.66) c.dot(x, y, "#07060f");
      else if (v > 0.58) c.dot(x, y, "#0c0b1b");
      else if (v > 0.51) c.dot(x, y, "#141634", 0.8);
    }
  // 먹물 속 푸른 눈
  for (const [x, y, dir] of [[478, 62, 1], [530, 58, -1]]) {
    c.glow(x, y, 26, 16, "#3f8fe0", 0.55);
    for (let i = -7; i <= 7; i++) {
      const h = Math.abs(i) > 5 ? 0 : 1;
      for (let j = 0; j <= h; j++) c.dot(x + i, y + Math.round((i * dir) / 4) + j, Math.abs(i) < 4 ? "#d9f4ff" : "#6cc3f5");
    }
  }
}

function mountain(c) {
  for (let x = 0; x < WIDTH; x++) {
    const top = 226 - Math.exp(-(((x - 210) / 105) ** 2)) * 40 - P.fbm(x * 0.03, 1, 3, 9) * 14;
    for (let y = Math.round(top); y < 280; y++) c.dot(x, y, "#2c3868");
  }
  // 산꼭대기 탑
  c.rect(209, 150, 1, 24, "#35437a");
  c.rect(207, 160, 5, 4, "#2c3868");
  c.rect(206, 164, 7, 3, "#35437a");
  c.rect(208, 167, 3, 22, "#2c3868");
  c.dot(209, 149, "#ff5a5a");
  c.glow(209, 149, 7, 7, "#ff4040", 0.5);
}

function apartment(c, { x, top, w, h, body, side, number, lit, cell = 5 }) {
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

function apartments(c) {
  for (let x = -10; x < WIDTH; x += c.int(26, 44))
    apartment(c, { x, top: c.int(188, 222), w: c.int(20, 34), h: 90, body: "#28315f", side: "#2f3a6c", lit: 0.13, cell: 4 });
  c.haze("#3d4f86", (y) => (y > 150 && y < 290 ? P.clamp((y - 150) / 140) * 0.34 : 0));
  for (const [x, top, w, number] of [[-14, 168, 62, "101"], [56, 178, 58, "102"], [330, 172, 60, "105"], [398, 160, 64, "106"], [560, 176, 70, "108"]])
    apartment(c, { x, top, w, h: 130, body: "#1c2249", side: "#252d5a", number, lit: 0.16 });
  // 교회 십자가
  for (const [x, y] of [[292, 214], [520, 208]]) {
    c.rect(x - 7, y + 12, 15, 60, "#1a1e42");
    for (let j = 0; j < 8; j++) c.rect(x - Math.floor(j / 2), y + 6 + j, 1 + 2 * Math.floor(j / 2), 1, "#1a1e42");
    c.rect(x, y - 5, 1, 9, "#ff5468");
    c.rect(x - 2, y - 3, 5, 1, "#ff5468");
    c.glow(x, y - 2, 14, 14, "#ff2f4a", 0.45);
  }
  c.haze("#33427a", (y) => (y > 200 ? P.clamp((y - 200) / 90) * 0.36 : 0));
}

function villa(c, x, top, w, { tank, warm = 0 }) {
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

function village(c) {
  villa(c, -6, 246, 84, { tank: "yellow" });
  villa(c, 84, 258, 70, { warm: 0.1 });
  villa(c, 160, 242, 76, { tank: "blue" });
  villa(c, 242, 256, 80, { warm: 0.12 });
  villa(c, 316, 262, 48, { tank: "yellow" });
  villa(c, 596, 250, 60, { tank: "blue" });
  // 옥상 안테나와 빨랫줄
  for (const [x, y] of [[30, 246], [118, 258], [268, 256]]) {
    c.rect(x, y - 20, 1, 20, "#171430");
    c.rect(x - 5, y - 19, 11, 1, "#171430");
    c.rect(x - 3, y - 15, 7, 1, "#171430");
  }
  c.haze("#34437c", (y) => P.clamp((y - 214) / 26) * 0.34);
  // 누비가 내려다보는 골목. 여기만 불이 켜져 있습니다.
  villa(c, 432, 272, 92, { warm: 0.75 });
  villa(c, 528, 262, 66, { warm: 0.45, tank: "yellow" });
  c.glow(500, 350, 120, 56, "#ff8a2e", 0.42);
}

function pole(c, x, top) {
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

function wires(c) {
  const dark = "#0c0b1c";
  pole(c, 548, 186);
  for (const [y0, y1, sag] of [[196, 150, 12], [200, 156, 15], [206, 170, 11], [212, 176, 17]]) {
    c.cable(-2, y1 + 34, 548, y0, sag, dark);
    c.cable(552, y0, 642, y0 - 16, 5, dark);
  }
}

function platform(c, x, top, w) {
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

function rooftop(c) {
  const ground = 300;
  platform(c, -2, ground, 418);
  // 옥탑방
  c.rect(-2, ground - 76, 104, 76, "#131127");
  c.rect(-2, ground - 80, 112, 5, "#1f1d3b");
  c.rect(-2, ground - 80, 112, 1, "#5f8aa0");
  c.rect(101, ground - 75, 1, 75, "#4a7c92");
  c.rect(64, ground - 46, 24, 46, "#1c2040");
  c.frame(63, ground - 47, 26, 48, "#0a0916");
  c.rect(82, ground - 24, 2, 3, "#8fa6bd");
  c.rect(14, ground - 54, 34, 24, "#0a0916");
  c.rect(16, ground - 52, 30, 20, "#232a52");
  c.rect(30, ground - 52, 2, 20, "#0a0916");
  c.line(18, ground - 36, 28, ground - 50, "#3b4a7c");
  // 장독대
  for (const [x, w, h] of [[122, 10, 13], [110, 15, 19], [131, 13, 14]]) {
    for (let y = 0; y < h; y++) {
      const half = Math.round((w / 2) * Math.sin(0.75 + (y / h) * 1.95));
      const mid = x + Math.floor(w / 2);
      c.rect(mid - half, ground - h + y, half * 2, 1, "#241a30");
      if (y > 1 && y < h - 2) c.dot(mid + half - 1, ground - h + y, "#6f93a6");
    }
    c.rect(x + 1, ground - h - 2, w - 2, 3, "#382a42");
    c.rect(x + 1, ground - h - 2, w - 2, 1, "#6d86a0");
  }
  // 빨랫줄에 걸린 조각보
  c.rect(166, ground - 50, 2, 50, "#15132a");
  c.rect(286, ground - 50, 2, 50, "#15132a");
  c.rect(287, ground - 50, 1, 50, "#4a7c92");
  c.cable(167, ground - 48, 287, ground - 48, 4, "#5c6a90");
  const patch = ["#4a3350", "#30385f", "#604638", "#283254", "#58304a", "#3a4068"];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const sway = Math.round(Math.sin((i + j) * 0.8));
      c.rect(186 + i * 8, ground - 45 + j * 8 + (i > 0 && i < 5 ? 1 : 0), 8, 8, patch[(i * 2 + j * 3) % patch.length]);
      if (j === 3) c.rect(186 + i * 8 + sway, ground - 12, 8, 1, "#1a1830");
    }
  c.rect(233, ground - 44, 1, 31, "#8fc4c8");
  c.rect(250, ground - 45, 16, 20, "#2c3358");
  c.rect(265, ground - 45, 1, 20, "#7fb0bb");
  // 실외기와 버려진 물건 상자
  c.rect(306, ground - 18, 26, 18, "#191832");
  c.rect(306, ground - 18, 26, 1, "#5f8aa0");
  c.disc(318, ground - 9, 6, 6, "#0c0b18");
  c.rect(317, ground - 15, 2, 12, "#22223f");
  c.rect(331, ground - 18, 1, 18, "#5f8aa0");
  // 난간 기둥
  for (let x = 344; x < 380; x += 12) {
    c.rect(x, ground - 11, 2, 11, "#17152c");
    c.rect(x + 1, ground - 11, 1, 11, "#3f6d84");
  }
  c.rect(342, ground - 13, 30, 2, "#1f1d3b");
  c.rect(342, ground - 13, 30, 1, "#5f8aa0");
}

function foreground(c) {
  c.cable(-4, 18, 250, -30, 26, "#05040c");
  c.cable(-4, 26, 330, -30, 30, "#05040c");
  for (let i = 0; i < 9; i++) {
    const x = 604 + i * 5;
    const h = 26 + ((i * 7) % 17);
    for (let j = 0; j < h; j++) c.rect(x + Math.round(Math.sin(j * 0.16 + i) * 3), HEIGHT - j, Math.max(1, 3 - Math.floor(j / 12)), 1, "#05040c");
  }
}

export default {
  name: "bg_01_rooftop",
  draw({ nubi = true } = {}) {
    const c = new Canvas(17);
    inkSky(c);
    mountain(c);
    apartments(c);
    village(c);
    wires(c);
    rooftop(c);
    if (nubi) drawNubi(c, "정면", 384, 300);
    foreground(c);
    return c.toBuffer();
  },
};

// 1장 〈버려진 밤〉. 주택가 옥상. 하늘, 산과 탑, 아파트, 빌라촌, 옥상 발판 순서로 다섯 겹입니다.
// 같은 자리를 그믐밤과 해 뜨는 새벽, 두 시간대로 그립니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, gradeWith } from "./kit.mjs";
import { apartment, church, ink, platform, pole, thinMoon, villa } from "./parts.mjs";

export function inkSky(c) {
  c.sky(0, 262, ["#0b0a1c", "#12132e", "#1f2450", "#33407a", "#4d6496"], 14);
  thinMoon(c, 92, 46);
  // 오른쪽 위에서 흘러내리는 먹물 그림자
  ink(c, 505, 34, 330, 112, 5, { eyes: [[478, 62, 1], [530, 58, -1]] });
}

const SUN = { x: 511, y: 178 };

export function dawnSky(c) {
  c.rect(0, 280, WIDTH, HEIGHT - 280, "#7a5078");
  c.sky(0, 290, ["#2b3566", "#5d5590", "#a96a94", "#ec8f80", "#ffc484", "#ffe6b0"], 23);
  c.glow(SUN.x, SUN.y, 270, 170, "#ff9a58", 0.5);
  for (let y = 0; y < 240; y++)
    for (let x = 0; x < WIDTH; x++) {
      const v = P.fbm(x * 0.007 + 4, y * 0.05, 4, 71) - Math.max(0, y - 170) / 260;
      if (v > 0.61) c.dot(x, y, y > 120 ? "#ffd6a2" : "#ec9494", 0.5);
      else if (v > 0.55) c.dot(x, y, "#cc7a98", 0.34);
      // 해에 밀려 왼쪽 위로 찢겨 나가는 먹물
      const torn = P.fbm((x + y * 1.7) * 0.011, y * 0.05, 4, 33) + (1 - Math.hypot((x + 20) / 250, (y + 10) / 92)) * 0.36;
      if (torn > 0.72) c.dot(x, y, "#221c40", 0.92);
      else if (torn > 0.64) c.dot(x, y, "#3a2f5e", 0.7);
    }
  c.glow(SUN.x, SUN.y, 74, 74, "#ffe08a", 0.6);
  c.disc(SUN.x, SUN.y, 21, 21, "#fff6d2");
}

function mountain(c, night) {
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
  if (night) c.glow(209, 149, 7, 7, "#ff4040", 0.5);
}

function farApartments(c, night) {
  for (let x = -10; x < WIDTH; x += c.int(26, 44))
    apartment(c, { x, top: c.int(188, 222), w: c.int(20, 34), h: 90, body: "#28315f", side: "#2f3a6c", lit: night ? 0.13 : 0.02, cell: 4 });
  if (night) c.haze("#3d4f86", (y) => (y > 150 && y < 290 ? P.clamp((y - 150) / 140) * 0.34 : 0));
}

function nearApartments(c, night) {
  for (const [x, top, w, number] of [[-14, 168, 62, "101"], [56, 178, 58, "102"], [330, 172, 60, "105"], [398, 160, 64, "106"], [560, 176, 70, "108"]])
    apartment(c, { x, top, w, h: 130, body: "#1c2249", side: "#252d5a", number, lit: night ? 0.16 : 0.03 });
  // 교회 십자가
  for (const [x, y] of [[292, 214], [520, 208]]) church(c, x, y, "#1a1e42", night);
  if (night) c.haze("#33427a", (y) => (y > 200 ? P.clamp((y - 200) / 90) * 0.36 : 0));
}

function village(c, night) {
  const warm = (part) => ({ warm: night ? part : 0 });
  villa(c, -6, 246, 84, { tank: "yellow" });
  villa(c, 84, 258, 70, warm(0.1));
  villa(c, 160, 242, 76, { tank: "blue" });
  villa(c, 242, 256, 80, warm(0.12));
  villa(c, 316, 262, 48, { tank: "yellow" });
  villa(c, 596, 250, 60, { tank: "blue" });
  // 옥상 안테나와 빨랫줄
  for (const [x, y] of [[30, 246], [118, 258], [268, 256]]) {
    c.rect(x, y - 20, 1, 20, "#171430");
    c.rect(x - 5, y - 19, 11, 1, "#171430");
    c.rect(x - 3, y - 15, 7, 1, "#171430");
  }
  if (night) c.haze("#34437c", (y) => P.clamp((y - 214) / 26) * 0.34);
  // 누비가 내려다보는 골목. 여기만 불이 켜져 있습니다.
  villa(c, 432, 272, 92, warm(0.75));
  villa(c, 528, 262, 66, { ...warm(0.45), tank: "yellow" });
  if (night) c.glow(500, 350, 120, 56, "#ff8a2e", 0.42);
}

function wires(c) {
  const dark = "#0c0b1c";
  pole(c, 548, 186);
  for (const [y0, y1, sag] of [[196, 150, 12], [200, 156, 15], [206, 170, 11], [212, 176, 17]]) {
    c.cable(-2, y1 + 34, 548, y0, sag, dark);
    c.cable(552, y0, 642, y0 - 16, 5, dark);
  }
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

function drawRooftop(night, { nubi = true } = {}) {
  const c = new Canvas(17);
  // 새벽에는 겹마다 밝기를 아침 빛깔로 바꿔 칠합니다. 멀수록 하늘색에 가깝습니다.
  const paint = (part, colors, gain, keep = 0.12) => c.layer(() => part(c, night), night ? null : gradeWith(colors, keep, gain));
  const mist = (color, from, to, amount) => {
    if (!night) c.haze(color, (y) => P.clamp((y - from) / (to - from)) * amount);
  };
  if (night) inkSky(c);
  else dawnSky(c);
  paint(mountain, ["#8a5f8e", "#c98088", "#f0a882"], 2);
  paint(farApartments, ["#7d5788", "#c47f8a", "#ffd0a0"], 2);
  mist("#ffc890", 190, 290, 0.4);
  paint(nearApartments, ["#4f3d70", "#96628a", "#ffd2a2"], 1.7);
  mist("#ffb488", 210, 300, 0.3);
  paint(village, ["#3b2d58", "#8f5b78", "#e89a80", "#ffe0b0"], 1.6, 0.3);
  mist("#f0a088", 250, 360, 0.2);
  paint(wires, ["#2a2142", "#6f4c70", "#ffd0a0"], 1.6);
  paint(rooftop, ["#271f3e", "#5d4266", "#d08a80", "#ffe2b0"], 1.5, 0.25);
  if (nubi) drawNubi(c, night ? "정면" : "옆모습", 384, 300, { night });
  paint(foreground, ["#1d1734", "#1d1734"], 1, 0);
  return c.toBuffer();
}

export const rooftopNight = { name: "bg_01_rooftop", draw: (options) => drawRooftop(true, options) };
export const rooftopDawn = { name: "bg_seoul_06_rooftop_dawn", draw: (options) => drawRooftop(false, options) };

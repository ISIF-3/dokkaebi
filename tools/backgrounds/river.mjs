// 서울의 밤 3과 새벽 2. 한강 다리. 같은 자리를 그믐밤과 해 뜨는 새벽, 두 시간대로 그립니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, gradeWith, mix } from "./kit.mjs";
import { RIM, apartment, ink, ridge, seoulTower, thinMoon, tower } from "./parts.mjs";

const WATER = 236;
const GROUND = 312;
const SUN = 392;

function nightSky(c) {
  c.sky(0, WATER, ["#080817", "#101430", "#1d2855", "#334a80", "#5478a6"], 13);
  thinMoon(c, 218, 48);
  ink(c, 560, 20, 300, 96, 91, { bottom: 170, eyes: [[556, 40, 1], [600, 36, -1]] });
}

function dawnSky(c) {
  c.sky(0, WATER, ["#27305e", "#5a4f86", "#a8648c", "#ee8c78", "#ffc27a", "#ffe9ae"], 17);
  c.glow(SUN, 160, 260, 170, "#ff9a50", 0.5);
  for (let y = 8; y < 200; y++)
    for (let x = 0; x < WIDTH; x++) {
      const fade = Math.max(0, 40 - y, y - 140) / 260;
      const v = P.fbm(x * 0.008, y * 0.055, 4, 15) - fade;
      if (v > 0.6) c.dot(x, y, y > 110 ? "#ffd8a0" : "#e88a90", 0.55);
      else if (v > 0.55) c.dot(x, y, "#c87492", 0.35);
    }
  c.glow(SUN, 156, 66, 66, "#ffe08a", 0.6);
  c.disc(SUN, 156, 19, 19, "#fff6d2");
}

function farBank(c, lit, beacon) {
  ridge(c, WATER, "#2c3a6c", (x) => 208 - Math.exp(-(((x - 456) / 90) ** 2)) * 40 - P.fbm(x * 0.03, 3, 3, 31) * 12);
  seoulTower(c, 458, 170, "#2c3a6c", "#3b4b80", beacon);
  if (beacon) c.haze("#4663a0", (y) => (y < WATER ? P.clamp((y - 150) / 90) * 0.26 : 0));
  // 강변 아파트 단지
  for (let x = -8; x < 170; x += 31) apartment(c, { x, top: 176 + ((x * 7) % 11), w: 27, h: 70, body: "#212a58", side: "#2b3668", lit, cell: 4 });
  for (let x = 354; x < 476; x += 26) apartment(c, { x, top: 194 + ((x * 3) % 9), w: 22, h: 50, body: "#26305f", side: "#303c6e", lit, cell: 4 });
  for (let x = 480; x < WIDTH; x += 34) apartment(c, { x, top: 170 + ((x * 5) % 13), w: 29, h: 70, body: "#212a58", side: "#2b3668", lit, cell: 4 });
  // 금빛 고층 건물과 여의도풍 업무 지구
  tower(c, 196, 116, 27, "#2f3054", { lit: lit * 1.6, colors: ["#ffc46a", "#e8a05a"], bottom: WATER, glow: beacon ? 0.14 : 0 });
  for (let j = 0; j < 90; j++) c.rect(196 + 27, 236 - j, Math.round((1 - j / 90) * 5), 1, "#2a2b4e");
  for (const [x, top, w, crown] of [[236, 138, 25, 6], [266, 112, 22, 10], [292, 150, 30, 0], [172, 160, 22, 0], [326, 168, 26, 0]])
    tower(c, x, top, w, "#1e2752", { lit: lit * 1.5, crown, bottom: WATER, glow: beacon ? 0.12 : 0, beacon });
  c.rect(0, WATER - 6, WIDTH, 6, "#151b3a");
  for (let x = 4; x < WIDTH; x += 17) {
    c.dot(x, WATER - 7, lit > 0.05 ? "#ffd08a" : "#5a5f86");
    if (lit > 0.05) c.glow(x, WATER - 7, 6, 6, "#ffb050", 0.4);
  }
}

function bridge(c, night) {
  const deck = 186;
  const steel = "#0f1228";
  // 상판과 아치
  for (let k = 0; k < 4; k++) {
    const x0 = -40 + k * 188;
    for (let i = 0; i <= 176; i++) {
      const y = deck - Math.round(44 * 4 * (i / 176) * (1 - i / 176));
      c.rect(x0 + i, y, 1, 4, steel);
      c.dot(x0 + i, y, "#5f86a8");
    }
    c.rect(x0 + 175, deck + 10, 16, WATER - deck + 8, "#12152e");
    c.rect(x0 + 190, deck + 10, 1, WATER - deck + 8, "#3d5876");
    c.rect(x0 + 171, WATER + 4, 24, 7, "#0d0f22");
  }
  c.rect(0, deck, WIDTH, 11, "#141733");
  c.rect(0, deck, WIDTH, 1, "#7da2c4");
  c.rect(0, deck + 10, WIDTH, 1, "#090a18");
  // 다리를 건너는 전철
  const x = 168;
  for (let car = 0; car < 5; car++) {
    const cx = x + car * 62;
    c.rect(cx, deck - 17, 60, 15, "#2a3258");
    c.rect(cx, deck - 17, 60, 1, "#8fb0cc");
    c.rect(cx, deck - 6, 60, 2, "#3f9a6a");
    for (let w = 0; w < 5; w++) {
      c.rect(cx + 4 + w * 11, deck - 14, 8, 6, night ? "#ffe6b0" : "#ffd9a0");
      if (c.chance(0.55)) c.rect(cx + 6 + w * 11, deck - 11, 3, 3, "#4a3a50");
    }
    if (night) c.glow(cx + 30, deck - 10, 42, 16, "#ffd080", 0.34);
    c.rect(cx + 60, deck - 12, 2, 8, "#0b0c1c");
  }
  if (night) c.glow(x - 6, deck - 9, 30, 12, "#fff0c0", 0.6);
}

// 아치에서 내려오는 줄. 물에 비치면 지저분해서 수면을 그린 다음에 겁니다.
function hangers(c) {
  for (let k = 0; k < 4; k++)
    for (let i = 16; i < 176; i += 16) {
      const x = -40 + k * 188 + i;
      const y = 186 - Math.round(44 * 4 * (i / 176) * (1 - i / 176));
      const end = x >= 166 && x < 478 ? 169 : 186;
      if (end > y + 4) c.rect(x, y + 4, 1, end - y - 4, "#0f1228");
    }
}

function water(c, night) {
  const [near, far] = night ? ["#080a18", "#1a2650"] : ["#3a3560", "#c87c84"];
  for (let y = WATER; y < HEIGHT; y++) {
    const t = (y - WATER) / (HEIGHT - WATER);
    for (let x = 0; x < WIDTH; x++) {
      const wave = Math.round((P.noise(x * 0.06, y * 0.55, 6) - 0.5) * (4 + t * 16));
      const above = c.get(x + wave, WATER - 2 - (y - WATER) * 1.9);
      const calm = P.noise(x * 0.03, y * 0.8, 19) > 0.42 ? 0.72 : 0.34;
      c.dot(x, y, mix(mix(far, near, t), above, calm * (1 - t * 0.45)));
    }
  }
  if (!night)
    for (let y = WATER; y < HEIGHT; y++)
      for (let x = -40; x <= 40; x++) {
        const half = 9 + (y - WATER) * 0.26;
        if (Math.abs(x) < half * P.noise(y * 0.9, 1, 3) * 1.8) c.dot(SUN + x, y, "#fff0b4", 0.75);
      }
}

// 물 위를 떠도는 나쁜 도깨비의 푸른 불
function wisps(c) {
  for (const [x, y] of [[60, 254], [112, 262], [520, 250], [566, 268]]) {
    c.glow(x, y, 22, 20, "#2f8fe8", 0.5);
    c.disc(x, y, 2, 3, "#3aa0f0");
    c.rect(x, y - 6, 1, 4, "#3aa0f0");
    c.dot(x, y + 1, "#d8f4ff");
    for (let j = 0; j < 14; j += 2) c.rect(x - 2 + ((j / 2) % 2), y + 9 + j, 4, 1, "#3a90d8", 0.5 - j * 0.03);
  }
}

function bank(c, night) {
  const rim = night ? RIM : "#ffdca0";
  const body = night ? "#0c0c1c" : "#2a2242";
  c.rect(0, GROUND, WIDTH, HEIGHT - GROUND, body);
  for (let y = GROUND + 9; y < HEIGHT; y += 9)
    for (let x = ((y / 9) % 2) * 16 - 16; x < WIDTH; x += 33) c.frame(x, y, 33, 10, night ? "#14142a" : "#372c50");
  c.rect(0, GROUND, WIDTH, 5, night ? "#1b1c38" : "#4a3a5e");
  c.rect(0, GROUND, WIDTH, 1, rim);
  c.rect(0, GROUND + 1, WIDTH, 1, mix(rim, body, 0.55));
  // 난간. 가운데는 끊어져 있습니다.
  for (const [x0, x1] of [[0, 214], [430, WIDTH]]) {
    for (let x = x0 + 8; x < x1; x += 22) {
      c.rect(x, GROUND - 27, 2, 27, night ? "#11122a" : "#33284c");
      c.rect(x + 1, GROUND - 27, 1, 27, mix(rim, body, 0.5));
    }
    for (const y of [27, 18, 9]) {
      c.rect(x0, GROUND - y, x1 - x0, 2, night ? "#15162f" : "#3c3054");
      c.rect(x0, GROUND - y, x1 - x0, 1, mix(rim, body, y === 27 ? 0.15 : 0.6));
    }
  }
  // 가로등과 긴 의자
  for (const x of [92, 566]) {
    c.rect(x, GROUND - 92, 3, 92, night ? "#0d0e20" : "#2e2446");
    c.rect(x + 2, GROUND - 92, 1, 92, mix(rim, body, 0.5));
    c.rect(x - 9, GROUND - 94, 21, 3, night ? "#0d0e20" : "#2e2446");
    if (night) {
      c.rect(x - 8, GROUND - 91, 6, 2, "#dff2ff");
      c.glow(x - 5, GROUND - 88, 46, 50, "#8fc4f0", 0.36);
    }
  }
  c.rect(470, GROUND - 13, 54, 3, night ? "#23264a" : "#5a4260");
  c.rect(470, GROUND - 13, 54, 1, rim);
  c.rect(470, GROUND - 24, 54, 6, night ? "#191b38" : "#4a3858");
  for (const x of [474, 517]) c.rect(x, GROUND - 24, 3, 24, night ? "#11122a" : "#33284c");
  // 앞쪽 갈대
  for (let i = 0; i < 46; i++) {
    const x = i < 24 ? c.int(-4, 70) : c.int(584, 644);
    const h = c.int(28, 70);
    const lean = c.random() * 0.2 + 0.08;
    for (let j = 0; j < h; j++) c.dot(x + j * j * lean * 0.05, HEIGHT - j, night ? "#05050d" : "#1c1632");
    const tip = x + h * h * lean * 0.05;
    for (let j = 0; j < 9; j++) c.rect(tip + j * 0.5 - 1, HEIGHT - h - 5 + j, 3, 1, night ? "#0a0a18" : "#4a3050");
  }
}

function drawRiver(night, { nubi = true } = {}) {
  const c = new Canvas(57);
  const dawnFar = gradeWith(["#5e4a80", "#a86a8c", "#f0a07e", "#ffdca0"], 0.12, 2.1);
  const dawnMid = gradeWith(["#33294e", "#7a5078", "#e09078", "#ffe0a8"], 0.15, 1.5);
  if (night) nightSky(c);
  else dawnSky(c);
  c.layer(() => farBank(c, night ? 0.22 : 0.03, night), night ? null : dawnFar);
  if (!night) c.glow(SUN, 170, 90, 70, "#ffc070", 0.42);
  c.layer(() => bridge(c, night), night ? null : dawnMid);
  water(c, night);
  c.layer(() => hangers(c), night ? null : dawnMid);
  if (night) wisps(c);
  bank(c, night);
  if (nubi) drawNubi(c, night ? "정면" : "옆모습", 300, GROUND, { night });
  return c.toBuffer();
}

export const riverNight = { name: "bg_seoul_03_river", draw: (options) => drawRiver(true, options) };
export const riverDawn = { name: "bg_seoul_07_river_dawn", draw: (options) => drawRiver(false, options) };

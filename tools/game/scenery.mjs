// 겹겹이 움직이는 배경과 장마다의 지형 그림. 같은 그림을 그믐밤과 새벽, 두 가지 색으로 만듭니다.
import { Canvas, HEIGHT, P, WIDTH, drawPerson, gradeWith, mix } from "../backgrounds/kit.mjs";
import { apartment, church, platform, pole, seoulTower, sign, tower, villa } from "../backgrounds/parts.mjs";
import { dawnSky, inkSky } from "../backgrounds/rooftop.mjs";
import "../../game/js/level.js";

const { LEVELS } = globalThis;

// 칠한 곳만 남기고 나머지는 투명하게 저장하는 캔버스. loop가 참이면 좌우가 이어집니다.
// top이 음수이면 그만큼 위까지 그릴 수 있습니다.
class Layer extends Canvas {
  constructor(seed, width, loop, top = 0) {
    super(seed, width, HEIGHT - top);
    Object.assign(this, { loop, top });
    this.mask = new Uint8Array(width * this.height);
  }
  dot(x, y, color, alpha = 1) {
    x = Math.round(x);
    y = Math.round(y) - this.top;
    if (this.loop) x = ((x % this.width) + this.width) % this.width;
    super.dot(x, y, color, alpha);
    if (alpha > 0.5 && x >= 0 && y >= 0 && x < this.width && y < this.height) this.mask[y * this.width + x] = 1;
  }
  get(x, y) {
    return super.get(x, y - this.top);
  }
  glow(cx, cy, ...rest) {
    super.glow(cx, cy - this.top, ...rest);
  }
  // 창문처럼 뒤가 비치는 구멍
  hole(x, y, w, h) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && i < this.width && j >= this.top && j < HEIGHT) this.mask[(j - this.top) * this.width + i] = 0;
  }
  each(change) {
    for (let i = 0; i < this.mask.length; i++) {
      if (!this.mask[i]) continue;
      const color = change([...this.data.subarray(i * 3, i * 3 + 3)], Math.floor(i / this.width) + this.top);
      this.data.set(color, i * 3);
    }
  }
  mist(color, from, to, amount) {
    this.each((c, y) => mix(c, color, P.clamp((y - from) / (to - from)) * amount));
  }
  image() {
    const buf = new P.Buf(this.width, this.height);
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

// 바로 뒤 건물들. 장마다 다릅니다.
function wires(c, y) {
  for (const x of [120, 560, 980]) pole(c, x, y);
  for (const [a, b] of [[120, 560], [560, 980], [980, 1400]])
    for (const [dy, sag] of [[9, 15], [15, 19], [22, 14]]) c.cable(a + 2, y + dy, b + 2, y + dy, sag, "#0c0b1c");
}
const nears = {
  near(c, night) {
    const tanks = ["yellow", undefined, "blue", undefined, undefined, "yellow", undefined, "blue"];
    for (let x = 0, i = 0; x < 1270; i++) {
      const w = Math.min(c.int(62, 96), 1280 - x);
      villa(c, x, c.int(254, 280), w, { tank: w > 60 ? tanks[i % tanks.length] : undefined, warm: night ? 0.1 : 0 });
      x += w + c.int(2, 14);
    }
    wires(c, 196);
  },
  // 언덕을 따라 층층이 쌓인 집
  near_alley(c, night) {
    for (const [base, step] of [[176, 0], [216, 40]])
      for (let x = -step, i = 0; x < 1280 - step - 40; i++) {
        const w = Math.min(c.int(58, 92), 1280 - step - x);
        const top = base + Math.round(Math.sin(((x + step) / 1280) * Math.PI * 4) * 14) + c.int(-6, 6);
        villa(c, x, top, w, { tank: i % 3 === 1 && w > 60 ? ["yellow", "blue"][i % 2] : undefined, warm: night ? 0.14 : 0 });
        for (let k = 0; k < 7; k++) c.rect(x - 2 + k, top - 1 - k, w + 4 - k * 2, 1, k % 3 === 2 ? "#1a1a34" : "#33305a");
        x += w + c.int(0, 8);
      }
    wires(c, 160);
  },
  // 셔터를 반쯤 내린 가게들
  near_market(c, night) {
    const names = ["정육점", "떡집", "건어물", "이불", "과일", "참기름", "그릇", "수선"];
    c.rect(0, 118, 1280, 242, "#17172e");
    for (let i = 0; i < 8; i++) {
      const x = i * 160;
      const color = ["#d8505a", "#7ab88a", "#5a9cc8", "#c878b8", "#f0a03c", "#e0b850", "#6ab0b0", "#b088d8"][i];
      c.rect(x + 4, 126, 152, 234, "#1f1f3c");
      c.rect(x, 118, 4, 242, "#0f0f22");
      sign(c, x + 16, 130, names[i], night ? mix(color, "#26284a", 0.5) : color, { size: 14, solid: true });
      const shut = night ? [70, 120, 96, 130][i % 4] : 24;
      c.rect(x + 12, 164, 136, 160, night ? "#12122a" : "#e0a060");
      if (!night) for (let k = 0; k < 6; k++) c.rect(x + 18 + k * 22, 250, 16, 10, mix(color, "#ffffff", 0.2 + (k % 3) * 0.12));
      for (let y = 164; y < 164 + shut; y++) c.rect(x + 12, y, 136, 1, y % 5 === 0 ? "#4a5478" : y % 5 === 1 ? "#1c2040" : "#2c3258");
      c.rect(x + 12, 164 + shut, 136, 2, "#6a86a8");
      for (let k = 0; k < 14; k++) c.rect(x + 8 + k * 10, 158, 10, 10, k % 2 ? "#3a4068" : mix(color, "#26284a", 0.55));
    }
  },
  near_apart(c, night) {
    [[0, 96, 190], [214, 128, 176], [424, 84, 200], [650, 118, 184], [862, 100, 190], [1080, 132, 176]].forEach(([x, top, w], i) =>
      apartment(c, { x, top, w, h: 280, body: "#1a1e40", side: "#262b54", number: `${i + 1}0${(i % 3) + 1}`, lit: night ? 0.2 : 0.05, cell: 8 }));
  },
};
function near(name, night) {
  const c = new Layer(55, 1280, true);
  nears[name](c, night);
  if (!night) c.each(gradeWith(["#3b2d58", "#8f5b78", "#e89a80", "#ffe0b0"], 0.3, 1.6));
  c.mist(night ? "#34437c" : "#f0a088", 180, 330, night ? 0.44 : 0.3);
  return c.image();
}

const RIM = "#8fe3dc";
const EDGE = "#5f8aa0";
const solid = (c, x, y, w, h, body, { rim = RIM, edge = EDGE } = {}) => {
  c.rect(x, y, w, h, body);
  c.rect(x, y, w, 1, rim);
  c.rect(x + w - 1, y + 1, 1, h - 1, edge);
  c.rect(x, y + 1, 3, h - 1, mix(body, "#05050e", 0.35));
};
const board = (c, x, y, w, h) => solid(c, x, y, w, h, "#2a2648", { edge: "#17152f" });

const props = {
  ac(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#1d1c38");
    c.disc(x + Math.floor(w / 2) - 6, y + 12, 9, 9, "#0c0b18");
    c.rect(x + Math.floor(w / 2) - 7, y + 4, 2, 17, "#2a2a4c");
    c.rect(x + Math.floor(w / 2) - 14, y + 11, 17, 2, "#2a2a4c");
    for (let i = 0; i < 5; i++) c.rect(x + w - 12, y + 5 + i * 3, 8, 1, "#33335a");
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
  schoolsign(c, { x, y }) {
    solid(c, x, y - 54, 14, 54, "#2a2446");
    solid(c, x + 14, y - 46, 70, 22, "#1f2444");
    c.text("달빛초등학교", x + 18, y - 40, 9, "#c4d4ec");
    c.rect(x + 78, y - 24, 3, 24, "#171430");
  },

  // 새봄의 방
  roomwall(c, { y }) {
    c.rect(0, 0, 1000, y, "#201c3c");
    for (let i = 14; i < 1000; i += 28) for (let j = 20 + ((i / 28) % 2) * 14; j < 214; j += 28) c.rect(i, j, 2, 2, "#2f2a54");
    c.rect(0, 0, 1000, 18, "#15122a");
    c.rect(0, 18, 1000, 1, "#3a4a70");
    c.rect(0, 226, 1000, 74, "#1a1732");
    c.rect(0, 226, 1000, 2, "#3c466e");
    // 천장에 붙인 야광별
    for (const [a, b] of [[120, 40], [160, 62], [210, 36], [248, 70], [96, 78]]) {
      c.rect(a - 2, b, 5, 1, "#a8d8a0");
      c.rect(a, b - 2, 1, 5, "#a8d8a0");
    }
    c.rect(752, 46, 150, 104, "#120f26");
    c.hole(758, 52, 66, 92);
    c.hole(830, 52, 66, 92);
  },
  curtain(c, { x, y }) {
    c.rect(x - 14, y - 110, 178, 3, "#6a5a80");
    for (const side of [0, 1])
      for (let i = 0; i < 24; i++) c.rect(side ? x + 163 - i : x - 13 + i, y - 107, 1, 104 - Math.round((i / 24) ** 2 * 50), i % 6 < 3 ? "#5a3a5e" : "#744a6c");
  },
  bed(c, { x, y, w, h }) {
    solid(c, x, y + 8, w, h - 8, "#3a2a44");
    solid(c, x - 8, y - 32, 9, h + 32, "#4a3450");
    solid(c, x + w - 2, y - 4, 7, h + 4, "#4a3450");
    const patch = ["#7a4a58", "#465a88", "#94704a", "#4a7068", "#6a4a7c", "#8a5248"];
    for (let i = 0; i < Math.floor(w / 10); i++) for (let j = 0; j < 3; j++) c.rect(x + i * 10, y + j * 9, 10, 9, patch[(i * 2 + j * 3) % 6]);
    c.rect(x, y, w, 1, RIM);
  },
  saebom(c, { x, y }) {
    // 베개를 베고 옆으로 누운 아이
    c.rect(x - 14, y - 8, 34, 8, "#a8b0cc");
    c.rect(x - 12, y - 10, 28, 3, "#c4cce0");
    c.disc(x + 4, y - 13, 9, 8, "#30222f");
    c.disc(x + 7, y - 12, 7, 6, "#d8a488");
    c.rect(x - 3, y - 21, 14, 5, "#30222f");
    c.rect(x + 9, y - 12, 4, 1, "#5a3438");
    for (let i = 0; i < 46; i++) c.rect(x + 14 + i, y - Math.round(11 * Math.sin(Math.min(1, (i + 6) / 22) * 1.5) * (1 - i / 90)), 1, 12, i % 10 < 5 ? "#7a4a58" : "#465a88");
  },
  photo(c, { x, y }) {
    solid(c, x, y - 40, 46, 34, "#6a4a3c", { rim: "#a8805c", edge: "#4a3430" });
    c.rect(x + 4, y - 36, 38, 26, "#8aa0b8");
    for (const [dx, h, coat, hair] of [[10, 17, "#4a5a8a", "#2a2030"], [30, 16, "#a85a5a", "#3a2430"], [20, 11, "#e0b050", "#30222f"]]) {
      c.rect(x + dx - 3, y - 10 - h + 6, 8, h - 6, coat);
      c.rect(x + dx - 2, y - 10 - h, 6, 6, "#e8b890");
      c.rect(x + dx - 3, y - 11 - h, 8, 3, hair);
    }
    solid(c, x + 58, y - 30, 24, 22, "#d8d0c0", { rim: "#fff4dc", edge: "#a89a90" });
    c.disc(x + 70, y - 19, 5, 4, "#c8b8a8");
    c.rect(x + 66, y - 29, 2, 7, "#c8b8a8");
    c.rect(x + 72, y - 29, 2, 7, "#c8b8a8");
  },
  desk(c, { x, y, w, h }) {
    solid(c, x, y, w, 7, "#5a3f48");
    c.rect(x + 5, y + 7, 5, h - 7, "#3a2a38");
    solid(c, x + w - 40, y + 7, 36, h - 7, "#442f3e");
    for (const dy of [12, 30]) {
      c.rect(x + w - 36, y + dy, 28, 14, "#523a48");
      c.rect(x + w - 25, y + dy + 6, 6, 2, "#c49a5c");
    }
    c.rect(x + 14, y - 9, 22, 9, "#4a5c8c");
    c.rect(x + 14, y - 12, 18, 3, "#a85a5a");
    c.rect(x + 62, y - 26, 2, 26, "#8a8098");
    c.rect(x + 56, y - 30, 16, 6, "#e0a050");
    c.rect(x + 58, y - 24, 12, 1, "#ffe0a0");
  },
  toybox(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#4a4a7a");
    c.rect(x + 4, y + 8, w - 8, h - 14, "#5a5a90");
    c.disc(x + 22, y + 20, 6, 6, "#d8a04c");
  },
  bookcase(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#3c2b3c");
    for (let j = y + 6; j < y + h - 16; j += 30) {
      c.rect(x + 5, j, w - 10, 25, "#1a1428");
      for (let i = x + 7; i < x + w - 9; ) {
        const [bw, bh] = [c.int(3, 6), c.int(14, 22)];
        c.rect(i, j + 25 - bh, bw, bh, c.pick(["#8a4a52", "#4a6a8c", "#a8884c", "#4f7a68", "#6c5488", "#b8b0a8"]));
        i += bw + (c.chance(0.2) ? 5 : 1);
      }
    }
  },
  sill(c, { x, y, w }) {
    solid(c, x - 4, y, w + 8, 6, "#6a5a80");
    c.rect(x + 126, y - 14, 14, 14, "#a8604c");
    for (const [dx, dy] of [[128, 22], [134, 27], [138, 20]]) c.rect(x + dx, y - dy, 4, 10, "#5a8c5c");
  },

  // 골목
  lamp(c, { x, y }) {
    c.rect(x, y - 92, 3, 92, "#0f0e22");
    c.rect(x + 2, y - 92, 1, 92, "#3d5876");
    c.rect(x, y - 93, 18, 2, "#1d1c38");
    c.rect(x + 11, y - 91, 9, 4, "#ffe2a8");
  },
  junk(c, { x, y, kind = 0 }) {
    // 끈으로 묶이거나 쌓인 채 버려진 살림
    if (kind === 0) {
      solid(c, x, y - 26, 30, 26, "#4a3a44");
      c.rect(x + 4, y - 20, 22, 3, "#2a2030");
      c.rect(x + 14, y - 26, 2, 26, "#a89a80");
      solid(c, x + 26, y - 14, 24, 14, "#3a4460");
      c.disc(x + 36, y - 20, 7, 6, "#6a5a48");
    } else if (kind === 1) {
      for (const dx of [0, 18]) c.rect(x + dx, y - 22, 3, 22, "#5a4038");
      c.rect(x, y - 24, 22, 4, "#7a5848");
      c.rect(x + 18, y - 44, 3, 22, "#5a4038");
      c.rect(x + 1, y - 40, 18, 2, "#5a4038");
      solid(c, x + 28, y - 18, 22, 18, "#3c3458");
      c.rect(x + 32, y - 14, 10, 8, "#1a1a30");
    } else {
      c.disc(x + 14, y - 11, 14, 11, "#262440");
      c.disc(x + 34, y - 8, 11, 8, "#2f2c4c");
      c.rect(x + 12, y - 24, 4, 4, "#262440");
      solid(c, x + 46, y - 30, 16, 30, "#5a4a50");
      c.disc(x + 54, y - 20, 5, 5, "#c4bca8");
    }
  },
  sofa(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#5a3a48");
    solid(c, x, y - 10, 12, h + 10, "#6a4656");
    solid(c, x + w - 12, y - 10, 12, h + 10, "#6a4656");
    c.rect(x + 12, y + 8, w - 24, 2, "#3a2434");
    c.rect(x + 30, y + 12, 6, 5, "#c8bcae");
  },
  fridge(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#5a6484");
    c.rect(x + 3, y + 22, w - 4, 2, "#2f3654");
    c.rect(x + w - 9, y + 8, 2, 10, "#c4d4e4");
    c.rect(x + w - 9, y + 30, 2, 16, "#c4d4e4");
    c.rect(x + 9, y + 30, 8, 10, "#c8b070");
  },
  closet(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#4a3038");
    c.rect(x + w / 2, y + 4, 1, h - 8, "#2a1a24");
    for (const dx of [7, w / 2 + 4]) c.frame(x + dx, y + 8, w / 2 - 11, h - 18, "#6a4848");
    c.rect(x + w / 2 - 4, y + 36, 2, 6, "#d8b060");
    c.rect(x + w / 2 + 3, y + 36, 2, 6, "#d8b060");
  },
  crate(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#4c3a3c");
    for (let j = y + 7; j < y + h; j += 9) c.rect(x + 1, j, w - 2, 2, "#2a1f2a");
    c.rect(x + 5, y + 1, 3, h - 1, "#5e484a");
    c.rect(x + w - 9, y + 1, 3, h - 1, "#5e484a");
  },
  crates(c, { x, y, w, h }) {
    props.crate(c, { x, y, w, h: h / 2 });
    props.crate(c, { x, y: y + h / 2, w, h: h / 2 });
  },
  awning(c, { x, y, w, color }) {
    for (let i = 0; i < w; i++) c.rect(x + i, y, 1, 11 - (Math.floor(i / 9) % 2 ? 0 : 1), Math.floor(i / 9) % 2 ? color : "#a8a4b8");
    c.rect(x, y, w, 1, RIM);
    for (const i of [x + 4, x + w - 6]) c.rect(i, y + 11, 2, 9, "#1d1a38");
  },
  balcony(c, { x, y, w }) {
    solid(c, x, y, w, 8, "#2a2648");
    for (let i = x + 3; i < x + w; i += 8) c.rect(i, y - 15, 1, 15, "#4a5a80");
    c.rect(x, y - 16, w, 1, "#6f8cb0");
    c.rect(x + 12, y - 9, 12, 9, "#7a4a40");
    c.rect(x + 14, y - 15, 3, 6, "#4a7a58");
    c.rect(x + 19, y - 13, 3, 4, "#4a7a58");
  },

  // 학교
  hall(c, { y }) {
    const { width, top } = c;
    c.rect(0, top, width, y - top, "#1b2140");
    for (const base of [150, 300]) {
      c.rect(0, base - 40, width, 40, "#15292f");
      c.rect(0, base - 41, width, 2, "#3c6470");
    }
    const doors = c.level.props.filter((p) => p.look === "classdoor" || p.look === "stage");
    for (const [base, h] of [[300, 62], [150, 62], [-6, 62]])
      for (let x = 24; x < width - 80; x += 92) {
        if (doors.some((d) => d.y > base - 40 && d.y <= base + 24 && x + 70 > d.x && x < d.x + (d.look === "stage" ? 620 : 56))) continue;
        const windowTop = base - 112;
        c.rect(x - 3, windowTop - 3, 76, h + 6, "#0f1428");
        c.hole(x, windowTop, 34, h);
        c.hole(x + 37, windowTop, 34, h);
        c.rect(x - 5, windowTop + h + 2, 80, 3, "#46587c");
        c.rect(x, windowTop + 20, 71, 1, "#0f1428");
      }
    for (let x = 60; x < width; x += 260) {
      c.rect(x, 170, 50, 4, "#5a6c8c");
      c.rect(x + 2, 174, 46, 1, "#c8e0f0");
    }
  },
  classdoor(c, { x, y, text }) {
    solid(c, x, y - 78, 48, 78, "#3c4a64");
    c.rect(x + 7, y - 68, 34, 26, "#0f1428");
    c.rect(x + 9, y - 66, 30, 22, "#26345c");
    c.rect(x + 38, y - 36, 4, 7, "#c4d4e4");
    c.rect(x + 54, y - 84, c.textWidth(text, 9) + 9, 14, "#d8e0e8");
    c.text(text, x + 59, y - 82, 9, "#26304c");
  },
  board(c, { x, y }) {
    solid(c, x, y - 112, 126, 56, "#5a4a3c", { rim: "#a08860" });
    c.rect(x + 4, y - 108, 118, 48, "#1f4038");
    c.text("오늘의 청소 당번", x + 12, y - 103, 9, "#c8dcd0");
    c.text("새봄, 하람", x + 12, y - 90, 11, "#f0e8c8");
    c.line(x + 12, y - 78, x + 64, y - 80, "#d8a0a0");
  },
  clock(c, { x, y }) {
    c.disc(x, y, 12, 12, "#0f1428");
    c.disc(x, y, 10, 10, "#d8dce4");
    c.rect(x, y - 7, 1, 8, "#26304c");
    c.rect(x, y, 6, 1, "#26304c");
  },
  locker(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#3f5570");
    for (let i = x + 4; i < x + w - 6; i += 19) {
      c.frame(i, y + 5, 17, h - 9, "#26364c");
      for (const dy of [12, 15, 18]) c.rect(i + 4, y + dy, 9, 1, "#26364c");
      c.rect(i + 12, y + h / 2, 2, 5, "#c4d4e4");
    }
  },
  schooldesk(c, { x, y, w }) {
    solid(c, x, y, w, 5, "#8a6848");
    for (const i of [x + 4, x + w - 7]) c.rect(i, y + 5, 2, 33, "#4a5a74");
    c.rect(x + 6, y + 12, w - 12, 2, "#3a4860");
    c.rect(x + 8, y - 4, 13, 4, "#a85a5a");
  },
  hallwall(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#121a30");
    c.rect(x, y + h - 6, w, 6, "#3c5a6c");
    c.rect(x, y + h - 1, w, 1, RIM);
    c.text("개구멍", x + 9, 250, 9, "#6a8ca6");
  },
  stage(c, { x, y }) {
    // 강당 무대와 익명 게시판 화면
    c.rect(x, y - 190, 640, 190, "#141430");
    for (let i = 0; i < 640; i += 10) if (i < 70 || i > 560) c.rect(x + i, y - 190, 6, 190, i % 20 ? "#5a2038" : "#702a44");
    c.rect(x + 200, y - 176, 240, 110, "#0a0a18");
    c.rect(x + 206, y - 170, 228, 98, "#17305a");
    c.text("달빛초 익명 게시판", x + 216, y - 164, 11, "#a8d8f4");
    for (let i = 0; i < 5; i++) {
      c.rect(x + 216, y - 144 + i * 14, 9, 9, "#2f6090");
      c.rect(x + 230, y - 142 + i * 14, 70 + ((i * 53) % 110), 5, "#4a84b0");
    }
    c.rect(x, y - 194, 640, 6, "#46587c");
  },

  // 시장
  arcade(c) {
    const { width } = c;
    c.rect(0, 0, width, 16, "#0d0d20");
    for (let x = 0; x < width; x += 160) {
      for (let i = 0; i < 160; i++) {
        const y = Math.round(46 - Math.sin((i / 160) * Math.PI) * 28);
        c.rect(x + i, y, 1, 4, "#26284a");
        c.rect(x + i, y, 1, 1, "#5f8aa0");
        if (i % 20 === 0) c.rect(x + i, 14, 2, y - 14, "#1a1b38");
      }
      c.rect(x - 3, 40, 7, 260, "#181934");
      c.rect(x + 3, 40, 1, 260, "#3f5a74");
      for (const dx of [44, 80, 116]) {
        c.rect(x + dx, 20, 1, 40, "#26284a");
        c.disc(x + dx, 66, 6, 7, dx === 80 ? "#a84a4c" : "#c08a48");
        c.rect(x + dx - 3, 58, 7, 2, "#26284a");
      }
    }
  },
  stall(c, { x, y, w, color, goods }) {
    for (let i = 0; i < w; i++) c.rect(x + i, y, 1, 13 + (i % 12 < 6 ? 2 : 0), Math.floor(i / 12) % 2 ? color : "#b8b4c4");
    c.rect(x, y, w, 1, RIM);
    for (const i of [x + 6, x + w - 9]) c.rect(i, y + 13, 3, 61, "#1d1a38");
    solid(c, x + 10, y + 48, w - 20, 26, "#33304e", { rim: "#6f8cb0" });
    const colors = [["#d8503c", "#f0a03c"], ["#8fb04a", "#e8d060"], ["#6a98c0", "#a8c8d8"], ["#d8a0b0", "#f0e0d0"]][goods];
    for (let i = 0; i < Math.floor((w - 28) / 8); i++) c.disc(x + 16 + i * 8, y + 45, 3, 3, mix(colors[i % 2], "#26284a", 0.25));
  },
  beam(c, { x, y, w }) {
    solid(c, x, y, w, 7, "#34365c");
    for (let i = x + 8; i < x + w; i += 16) c.rect(i, y + 2, 3, 3, "#1a1b38");
    for (const i of [x + 6, x + w - 8]) c.rect(i, 44, 2, y - 44, "#1a1b38");
  },
  truck(c, { x, y, w, h }) {
    solid(c, x, y, w - 40, h - 14, "#3a5a78");
    solid(c, x + w - 40, y, 40, h - 14, "#4a6c8c");
    c.rect(x + w - 30, y + 8, 24, 18, "#a8c8dc");
    for (let i = x + 8; i < x + w - 48; i += 14) c.rect(i, y + 4, 2, h - 22, "#2a4460");
    c.text("달빛청과", x + 28, y + 22, 11, "#e0ecf4");
    for (const i of [x + 24, x + w - 26]) {
      c.disc(i, y + h - 11, 11, 11, "#0c0c1a");
      c.disc(i, y + h - 11, 4, 4, "#5a6a80");
    }
  },
  soupshop(c, { x, y }) {
    c.rect(x, y - 132, 170, 132, "#3a2230");
    solid(c, x - 4, y - 136, 178, 30, "#8a3a34", { rim: "#ffb45c" });
    c.boldText("달빛국밥", x + 58, y - 128, 14, "#fff0d0");
    c.rect(x + 12, y - 98, 60, 60, "#1a1020");
    c.rect(x + 14, y - 96, 56, 56, "#e09048");
    c.rect(x + 14, y - 96, 56, 14, "#ffc878");
    c.rect(x + 41, y - 96, 2, 56, "#1a1020");
    c.rect(x + 100, y - 98, 50, 98, "#d08040");
    for (let i = 0; i < 5; i++) c.rect(x + 100 + i * 10, y - 98, 9, 30, i % 2 ? "#a84038" : "#c85a44");
  },

  // 아파트
  corridors(c, { x, y, w, floors }, night) {
    const roof = -360;
    c.rect(x, roof, w, y - roof, "#191c38");
    floors.forEach((base, level) => {
      const top = base - 98;
      c.rect(x, top, w, base - top, level % 2 ? "#1d2242" : "#20264a");
      c.rect(x, base - 26, w, 26, "#161a34");
      for (let i = 0; i < 8; i++) {
        const at = x + 24 + i * 102;
        const number = `${level + 1}0${i + 1}`;
        solid(c, at, base - 66, 30, 66, ["#3a4c5e", "#4a4058", "#3e5250"][(i + level) % 3], { rim: "#6f8cb0" });
        c.rect(at + 24, base - 34, 3, 5, "#c8b070");
        c.text(number, at + 6, base - 60, 9, "#a8bcd4");
        const on = night ? (i * 5 + level * 3) % 7 === 0 : true;
        c.rect(at + 42, base - 62, 38, 26, "#0f1228");
        c.rect(at + 44, base - 60, 34, 22, on ? "#e0a050" : "#2a3460");
        if (on) c.rect(at + 44, base - 60, 34, 6, "#ffd890");
        c.rect(at + 60, base - 60, 2, 22, "#0f1228");
        if ((i + level) % 3 === 0) {
          c.rect(at + 84, base - 14, 10, 14, "#6a4a40");
          c.rect(at + 86, base - 24, 3, 10, "#4a7a58");
        }
      }
    });
    c.rect(x, roof + 14, w, 3, "#0c0e20");
  },
  slab(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#2c3258");
    c.rect(x, y + h - 3, w, 3, "#12142a");
  },
  rooftop(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#26284a");
    c.rect(x, y + h - 4, w, 4, "#12142a");
  },
  outer(c, { x, y, w, h }) {
    solid(c, x, y, w, h, "#2a2f54");
    for (let j = y + 20; j < y + h; j += 40) c.rect(x + 2, j, w - 4, 1, "#171a34");
  },
  swing(c, { x, y }) {
    c.line(x, y, x + 10, y - 60, "#a85a4c");
    c.line(x + 70, y, x + 60, y - 60, "#a85a4c");
    c.rect(x + 8, y - 62, 54, 3, "#c87a5c");
    for (const dx of [24, 44]) {
      c.rect(x + dx - 5, y - 59, 1, 41, "#8a94b0");
      c.rect(x + dx + 5, y - 59, 1, 41, "#8a94b0");
      c.rect(x + dx - 6, y - 18, 13, 3, "#5a7ca0");
    }
  },
  slide(c, { x, y, w }) {
    solid(c, x, y, w, 6, "#a85a4c");
    for (const i of [x + 4, x + w - 6]) c.rect(i, y + 6, 2, 48, "#6a7a9c");
    for (let j = y + 12; j < 300; j += 9) c.rect(x + 4, j, 14, 1, "#6a7a9c");
    for (let i = 0; i < 44; i++) c.rect(x + w + i, y + 2 + i, 1, 5, "#d8a04c");
  },

  // 사람들. 밤에는 등을 돌리고, 정화한 뒤에는 마주 봅니다.
  people(c, { x, y, kind }) {
    const cold = { coat: "#1d213a", shade: "#13162a", legs: "#10121f", hair: "#0d0d1a", skin: "#465674", rim: "#6fa8b8" };
    const pairs = [
      [{ coat: "#c85a50", shade: "#8e3c4a", legs: "#4a2a48", hair: "#dcd0c8", height: 54 }, { coat: "#5a74a8", shade: "#3c4c80", legs: "#33304e", hair: "#33222c" }],
      [{ coat: "#ece2d0", shade: "#c0a49c", legs: "#5a3a4c", hair: "#dcd0c8", height: 52 }, { coat: "#f0b850", shade: "#c07a40", legs: "#5a3a5a", hair: "#5a3226", height: 40 }],
      [{ coat: "#f0b850", shade: "#c07a40", legs: "#4a3a5a", hair: "#30222f", height: 44 }, { coat: "#7aa886", shade: "#4f7a70", legs: "#3a3a50", hair: "#5a3226", height: 46 }],
      [cold, { ...cold, height: 56 }],
      [{ coat: "#7aa886", shade: "#4f7a70", legs: "#3a3a50", hair: "#3a2430", apron: "#f0e6d0" }, { coat: "#b86a88", shade: "#844a68", legs: "#4a3048", hair: "#4a2a30", height: 58 }],
    ][kind];
    const away = kind === 3 ? -1 : 1;
    drawPerson(c, x, y, { ...pairs[0], facing: away });
    drawPerson(c, x + 32, y, { ...pairs[1], facing: -away });
  },
};

const skins = {
  roof(c, x, y, w, night) {
    platform(c, x, y, w);
    c.rect(x, y, 1, HEIGHT - y, "#2c4a62");
    for (let j = y + 26; j < HEIGHT; j += 30)
      for (let i = x + 16; i < x + w - 24; i += 34) {
        const on = night && c.chance(0.09);
        c.rect(i - 1, j - 1, 18, 14, "#07060f");
        c.rect(i, j, 16, 12, on ? "#5f86a8" : "#171732");
        c.rect(i + 7, j, 2, 12, "#07060f");
      }
  },
  stone(c, x, y, w) {
    platform(c, x, y, w);
    c.rect(x, y, 1, HEIGHT - y, "#2c4a62");
    for (let i = x + 10; i < x + w - 20; i += c.int(40, 90)) c.rect(i, y + 1, c.int(8, 20), 1, "#26304f");
  },
  wood(c, x, y, w) {
    c.rect(x, y, w, HEIGHT - y, "#2a1d2c");
    c.rect(x, y, w, 1, RIM);
    c.rect(x, y + 1, w, 9, "#4c3440");
    for (let i = 20; i < w; i += 46) c.rect(x + i, y + 1, 1, 9, "#2a1d2c");
    c.rect(x, y + 10, w, 2, "#171020");
  },
  hall(c, x, y, w) {
    c.rect(x, y, w, HEIGHT - y, "#10142a");
    c.rect(x, y, w, 1, RIM);
    for (let i = 0; i < w; i += 24) c.rect(x + i, y + 1, 24, 7, (i / 24) % 2 ? "#26364c" : "#2f4258");
    c.rect(x, y + 8, w, 2, "#0a0c1c");
    c.rect(x, y, 1, HEIGHT - y, "#2c4a62");
    c.rect(x + w - 1, y, 1, HEIGHT - y, "#3f6d84");
    for (let i = x + 12; i < x + w - 20; i += c.int(24, 60)) c.rect(i, y + c.int(16, 50), c.int(6, 14), 3, "#1a2038");
  },
  tile(c, x, y, w) {
    c.rect(x, y, w, HEIGHT - y, "#121128");
    c.rect(x, y, w, 1, RIM);
    for (let j = 0; j < 3; j++) for (let i = 0; i < w; i += 20) c.rect(x + i + (j % 2) * 10, y + 1 + j * 6, 19, 5, (i / 20 + j) % 3 ? "#26274a" : "#2e3056");
    c.rect(x, y, 1, HEIGHT - y, "#2c4a62");
    c.rect(x + w - 1, y, 1, HEIGHT - y, "#3f6d84");
  },
  yard(c, x, y, w) {
    platform(c, x, y, w);
    for (let i = x + 8; i < x + w; i += c.int(12, 40)) c.rect(i, y - 3, 1, 3, "#3f6a5c");
  },
};

function ground(level, night) {
  const c = new Layer(72, level.width, false, level.top);
  c.level = level;
  for (const p of level.props) if (!p.only) props[p.look](c, p, night);
  for (const { x, y, w } of level.roofs) skins[level.skin](c, x, y, w, night);
  for (const b of level.blocks) props[b.look](c, b, night);
  for (const p of level.planks) {
    if (p.look) {
      props[p.look](c, p, night);
      continue;
    }
    const { x, y, w } = p;
    board(c, x, y, w, 5);
    for (let i = x + 11; i < x + w; i += 12) c.rect(i, y + 1, 1, 3, "#17152f");
    for (const i of [x + 6, x + w - 8]) {
      c.line(i, y + 5, i + (i < x + w / 2 ? 8 : -8), y + 15, "#1d1a38");
      c.rect(i, y + 5, 2, 12, "#1d1a38");
    }
  }
  if (!night) c.each(gradeWith(["#271f3e", "#5d4266", "#d08a80", "#ffe2b0"], 0.32, 1.5));
  // 사람은 새벽 색으로 물들이지 않고 제 색으로 둡니다.
  for (const p of level.props) if (p.only && (p.only === "night") === night) props[p.look](c, p, night);
  return c.image();
}

export function* scenery() {
  for (const [theme, night] of [["night", true], ["dawn", false]]) {
    yield [`sky_${theme}`, sky(night)];
    yield [`far_${theme}`, far(night)];
    yield [`middle_${theme}`, middle(night)];
    for (const name in nears) yield [`${name}_${theme}`, near(name, night)];
    // 보스가 없는 장은 새벽을 맞지 않습니다.
    for (const level of LEVELS) if (night || level.arenas.length) yield [`ground_${level.id}_${theme}`, ground(level, night)];
  }
}

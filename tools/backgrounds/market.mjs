// 3장 〈속이는 시장〉. 같은 구조를 눈금이 차지한 밤과 정화된 저녁, 두 가지 색과 상태로 그립니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, drawPerson, mix } from "./kit.mjs";

const GROUND = 304;

const moods = {
  before: {
    sky: ["#0d0e22", "#151b3a", "#223259", "#33527c"],
    far: ["#1a2546", "#22305a"],
    haze: "#2b4a70",
    row: "#18203c",
    wall: "#1a1b34",
    wallLight: "#282c4e",
    frame: "#0f0f22",
    edge: "#8fe3dc",
    floor: ["#11111f", "#1c2136", "#2c3a55"],
    roof: "#0b0b19",
    glass: "#1b2c4a",
  },
  after: {
    sky: ["#54406f", "#a5587a", "#ee8d6a", "#ffcf8a"],
    far: ["#8a5a7c", "#a76c80"],
    haze: "#ffb37a",
    row: "#7a4a5e",
    wall: "#5a3546",
    wallLight: "#7c4c52",
    frame: "#3a2233",
    edge: "#ffd9a0",
    floor: ["#4a2f40", "#6b4550", "#a06a58"],
    roof: "#3a2438",
    glass: "#d08468",
  },
};

const shops = [
  { x: 14, w: 128, sign: "정육점", awning: ["#a83a4a", "#e8d8cc"], goods: "meat", before: "외상 사절", after: "덤 드려요" },
  { x: 152, w: 124, sign: "국밥", awning: ["#c06a34", "#ecd9b4"], goods: "soup", before: "혼자 온 손님 안 받음", after: "한 그릇 더!" },
  { x: 372, w: 124, sign: "떡집", awning: ["#4f7f6a", "#e6e2cc"], goods: "cake", before: "교환 환불 불가", after: "맛보고 가세요" },
  { x: 506, w: 121, sign: "과일", awning: ["#4c6aa0", "#e2e4dc"], goods: "fruit", before: "저울 의심 금지", after: "못난이도 달아요" },
];

function backdrop(c, m, clean) {
  c.sky(0, 262, m.sky, 12);
  if (clean) {
    c.glow(322, 196, 150, 110, "#ffb060", 0.5);
    c.disc(322, 196, 17, 17, "#fff0c4");
  }
  for (const [x, top, w, color] of [[232, 132, 44, 0], [270, 112, 40, 1], [314, 142, 34, 0], [346, 120, 50, 1], [132, 118, 60, 0], [480, 126, 60, 0]]) {
    c.rect(x, top, w, 200, m.far[color]);
    c.rect(x, top, 6, 200, mix(m.far[color], "#ffffff", 0.07));
    for (let y = top + 6; y < 260; y += 6)
      for (let i = x + 10; i < x + w - 4; i += 6) {
        const on = c.chance(clean ? 0.45 : 0.08);
        c.rect(i, y, 3, 2, on ? (clean ? "#ffe3a0" : "#86b9d8") : mix(m.far[color], "#000000", 0.18));
      }
  }
  c.haze(m.haze, (y) => (y > 90 && y < 300 ? P.clamp((y - 90) / 200) * 0.42 : 0));
}

// 골목 안쪽으로 멀어지는 가게들
function alley(c, m, clean) {
  const steps = [[268, 380, 150, 0.55], [280, 368, 162, 0.35]];
  for (const [left, right, top, fade] of steps) {
    const body = mix(m.haze, m.row, fade);
    for (const [x, w] of [[left - 24, 40], [right - 16, 40]]) {
      c.rect(x, top, w, GROUND - top, body);
      c.rect(x, top + 24, w, 8, mix(body, clean ? "#ffd9a0" : "#5f86a8", 0.28));
      for (let i = 0; i < 3; i++) {
        const y = top + 44 + i * 26;
        c.rect(x + 6, y, w - 12, 15, clean ? "#ffce7a" : mix(body, "#000010", 0.35));
        if (clean) c.glow(x + w / 2, y + 7, 26, 18, "#ff9c40", 0.28);
      }
    }
  }
  for (let y = 262; y < GROUND; y++) c.rect(292 - (y - 262), y, 64 + (y - 262) * 2, 1, mix(m.haze, m.floor[2], (y - 262) / 42));
}

function lantern(c, x, y, clean) {
  c.rect(x, y - 6, 1, 6, "#1a1222");
  if (clean) {
    c.glow(x, y + 4, 34, 30, "#ffa040", 0.42);
    c.disc(x, y + 4, 4, 4, "#ffd27a");
    c.disc(x, y + 3, 2, 2, "#fff4cc");
  } else {
    c.disc(x, y + 4, 4, 4, "#26304c");
    c.dot(x + 3, y + 2, "#7fa6bd");
  }
}

function roof(c, m, clean) {
  c.rect(0, 0, WIDTH, 26, m.roof);
  for (let x = -20; x < WIDTH; x += 66) {
    for (let y = 0; y < 17; y++) c.rect(x + 7 + Math.round(y / 3), y, 52, 1, mix(m.glass, m.roof, y / 26));
    c.rect(x, 0, 5, 30, m.roof);
    for (let i = 0; i < 20; i++) {
      c.dot(x + 5 + i, 26 + Math.round(((20 - i) / 20) ** 2 * 18), m.roof);
      c.dot(x - i, 26 + Math.round(((20 - i) / 20) ** 2 * 18), m.roof);
      c.dot(x + 5 + i, 27 + Math.round(((20 - i) / 20) ** 2 * 18), m.roof);
      c.dot(x - i, 27 + Math.round(((20 - i) / 20) ** 2 * 18), m.roof);
    }
  }
  c.rect(0, 26, WIDTH, 2, m.edge, 0.3);
  // 시장 이름 간판
  c.rect(262, 30, 118, 30, m.frame);
  c.frame(262, 30, 118, 30, mix(m.edge, m.frame, 0.45));
  const name = "두레시장";
  c.boldText(name, 321 - Math.floor(c.textWidth(name, 14) / 2), 36, 14, clean ? "#fff0c0" : "#4b6488");
  if (clean) c.glow(321, 45, 80, 30, "#ff9a40", 0.3);
  c.rect(278, 20, 2, 10, m.frame);
  c.rect(362, 20, 2, 10, m.frame);
}

function goods(c, shop, clean) {
  const { x, w } = shop;
  const top = GROUND - 24;
  const wood = clean ? "#8a5a3c" : "#23223c";
  const woodLight = clean ? "#c88a54" : "#3c4666";
  if (shop.goods === "soup") {
    // 국밥 솥
    c.rect(x + 12, GROUND - 20, 40, 20, clean ? "#6a4238" : "#1c1b32");
    c.disc(x + 32, GROUND - 22, 17, 6, clean ? "#2c2028" : "#121224");
    c.rect(x + 15, GROUND - 25, 34, 2, clean ? "#e8d0a8" : "#4a6680");
    if (clean) {
      c.glow(x + 32, GROUND - 10, 26, 16, "#ff7a30", 0.5);
      for (let i = 0; i < 46; i++)
        for (let j = 0; j < 90; j++) {
          const px = x + 10 + i;
          const v = P.fbm(px * 0.09 + Math.sin(j * 0.07), j * 0.045, 3, 40) - Math.abs(i - 23) / (30 + j * 0.25) - j / 190;
          if (v > 0.2) c.dot(px + Math.sin(j * 0.06) * 6, GROUND - 28 - j, "#fff2dc", v > 0.36 ? 0.5 : 0.26);
        }
    }
    for (const i of [70, 92]) {
      c.rect(x + i, GROUND - 12, 14, 3, woodLight);
      c.rect(x + i + 2, GROUND - 9, 2, 9, wood);
      c.rect(x + i + 10, GROUND - 9, 2, 9, wood);
    }
    return;
  }
  c.rect(x + 10, top, w - 22, 4, woodLight);
  c.rect(x + 10, top + 4, w - 22, 20, wood);
  for (let i = x + 10; i < x + w - 14; i += 13) c.rect(i, top + 5, 1, 19, mix(wood, "#000000", 0.3));
  if (!clean) {
    c.rect(x + 10, top - 5, w - 22, 6, "#2b3352");
    c.rect(x + 10, top - 5, w - 22, 1, "#6a8ca6");
    for (let i = x + 14; i < x + w - 16; i += 9) c.rect(i, top - 4, 1, c.int(4, 9), "#1d2440");
    return;
  }
  const colors = { meat: ["#d8505a", "#f0a0a0"], cake: ["#f4ead8", "#9fc48a", "#f0a8b4"], fruit: ["#e8463c", "#f6a032", "#f2d048", "#8fbf4a"] }[shop.goods];
  for (let i = 0; i < Math.floor((w - 28) / 9); i++) {
    const color = colors[Math.floor(i / 3) % colors.length];
    const gx = x + 17 + i * 9;
    for (const [dx, dy] of shop.goods === "fruit" ? [[-3, 0], [3, 0], [0, -5]] : [[0, 0]]) {
      c.disc(gx + dx, top - 3 + dy, 3, shop.goods === "fruit" ? 3 : 2, mix(color, "#5a2038", 0.3));
      c.disc(gx + dx, top - 4 + dy, 2, shop.goods === "fruit" ? 2 : 1, color);
      c.dot(gx + dx - 1, top - 5 + dy, "#fff4dc");
    }
  }
}

function inkDrips(c, x, y, w) {
  for (let i = 0; i < w; i += c.int(2, 7)) {
    const len = c.int(4, 30);
    const thick = c.int(1, 3);
    for (let j = 0; j < len; j++) c.rect(x + i, y + j, j > len - 5 ? Math.max(1, thick - 1) : thick, 1, "#06060f");
    c.dot(x + i, y + 1, "#3c5c7a");
  }
}

function shopFront(c, m, shop, clean) {
  const { x, w } = shop;
  const top = 92;
  c.rect(x - 5, top, w + 10, GROUND - top, m.wall);
  c.rect(x - 5, top, w + 10, 2, mix(m.wallLight, m.edge, 0.3));
  c.rect(x + w + 4, top, 1, GROUND - top, mix(m.edge, m.wall, 0.55));
  // 2층 창문
  for (let i = x + 12; i < x + w - 22; i += 38) {
    c.rect(i - 1, top + 9, 24, 17, m.frame);
    c.rect(i, top + 10, 22, 15, clean ? "#ffd58c" : "#1b2745");
    c.rect(i + 10, top + 10, 2, 15, m.frame);
    if (clean) c.glow(i + 11, top + 17, 24, 18, "#ffa850", 0.3);
    else if (c.chance(0.3)) c.line(i + 2, top + 22, i + 8, top + 12, "#41608a");
  }
  // 간판
  c.rect(x, top + 34, w, 24, m.frame);
  c.rect(x + 1, top + 35, w - 2, 22, clean ? mix(shop.awning[0], "#ffe8c0", 0.12) : "#20253f");
  const sx = x + Math.floor((w - c.textWidth(shop.sign, 14)) / 2);
  c.boldText(shop.sign, sx + 1, top + 38, 14, clean ? mix(shop.awning[0], "#000000", 0.5) : "#121529");
  c.boldText(shop.sign, sx, top + 37, 14, clean ? "#fff6dc" : "#56698c");
  if (clean) c.glow(x + w / 2, top + 46, w * 0.62, 26, "#ffc070", 0.22);
  // 가게 안 또는 내려간 셔터
  const doorTop = top + 72;
  const doorHeight = GROUND - doorTop;
  c.rect(x + 2, doorTop - 6, w - 4, doorHeight + 6, m.frame);
  if (clean) {
    c.rect(x + 5, doorTop, w - 10, doorHeight, "#c87a48");
    for (let y = doorTop; y < GROUND; y++) c.rect(x + 5, y, w - 10, 1, mix("#ffcf80", "#a85a40", (y - doorTop) / doorHeight));
    for (const shelf of [16, 38]) {
      c.rect(x + 10, doorTop + shelf + 14, w - 20, 2, "#8a4f3a");
      for (let i = x + 12; i < x + w - 16; i += c.int(7, 12)) {
        const h = c.int(5, 11);
        c.rect(i, doorTop + shelf + 14 - h, 5, h, c.pick(["#d88a50", "#a85c48", "#e8b06a", "#b8704c"]));
      }
    }
    c.glow(x + w / 2, doorTop + 34, w * 0.72, 72, "#ffa040", 0.34);
  } else {
    const open = shop.goods === "soup" ? 34 : 0;
    c.rect(x + 5, doorTop, w - 10, doorHeight, "#0a0a18");
    for (let y = doorTop; y < GROUND - open; y += 5) {
      c.rect(x + 5, y, w - 10, 4, "#262c48");
      c.rect(x + 5, y, w - 10, 1, "#3a4666");
    }
    if (open) {
      // 반쯤 닫힌 국밥집. 국자 아지매가 숨어 있는 곳이라 희미한 불이 남아 있습니다.
      c.rect(x + 5, GROUND - open, w - 10, open, "#3a2430");
      c.rect(x + 5, GROUND - open, w - 10, 2, "#c0743c");
      c.glow(x + w / 2, GROUND - 12, 70, 34, "#ff8c36", 0.5);
    }
  }
  goods(c, shop, clean);
  // 차양
  const awningTop = top + 60;
  for (let i = 0; i < w + 12; i++) {
    const stripe = shop.awning[Math.floor(i / 9) % 2];
    const color = clean ? stripe : mix(stripe, "#141c38", 0.76);
    const drop = 13 + (i % 9 > 1 && i % 9 < 7 ? 3 : 1);
    for (let j = 0; j < drop; j++) c.dot(x - 6 + i, awningTop + j, mix(color, m.frame, j > 11 ? 0.35 : (j / 13) * 0.22));
  }
  c.rect(x - 6, awningTop, w + 12, 1, mix(m.edge, m.frame, 0.25));
  // 안내문
  const note = clean ? shop.after : shop.before;
  const noteWidth = c.textWidth(note, 7) + 8;
  const nx = x + w - noteWidth - 10;
  const ny = doorTop + (clean ? 16 : 34);
  c.rect(nx, ny, noteWidth, 13, clean ? "#fff2d4" : "#8b9bb0");
  c.rect(nx, ny + 12, noteWidth, 1, clean ? "#d8a878" : "#50607c");
  c.text(note, nx + 4, ny + 3, 7, clean ? "#8a3a3a" : "#1a1c30");
  if (!clean) inkDrips(c, x - 5, top, w + 10);
}

function people(c, clean) {
  if (clean) {
    drawPerson(c, 112, GROUND, { coat: "#ece2d0", shade: "#c0a49c", legs: "#5a3a4c", hair: "#4a2a30", facing: 1, apron: "#b84450" });
    drawPerson(c, 141, GROUND, { coat: "#c85a50", shade: "#8e3c4a", legs: "#4a2a48", hair: "#dcd0c8", facing: -1, height: 54 });
    drawPerson(c, 392, GROUND, { coat: "#7aa886", shade: "#4f7a70", legs: "#3a3a50", hair: "#3a2430", facing: 1, apron: "#f0e6d0" });
    drawPerson(c, 422, GROUND, { coat: "#f0b850", shade: "#c07a40", legs: "#5a3a5a", hair: "#5a3226", facing: -1, height: 40 });
    drawPerson(c, 588, GROUND, { coat: "#5a74a8", shade: "#3c4c80", legs: "#33304e", hair: "#33222c", facing: -1, apron: "#d8dce8" });
    return;
  }
  const cold = { coat: "#1d213a", shade: "#13162a", legs: "#10121f", hair: "#0d0d1a", skin: "#465674", rim: "#6fa8b8" };
  drawPerson(c, 122, GROUND, { ...cold, facing: -1 });
  drawPerson(c, 152, GROUND, { ...cold, facing: 1, height: 54 });
  drawPerson(c, 482, GROUND, { ...cold, facing: -1 });
  drawPerson(c, 514, GROUND, { ...cold, facing: 1, height: 58 });
}

function floor(c, m, clean) {
  for (let y = GROUND; y < HEIGHT; y++) {
    const t = (y - GROUND) / (HEIGHT - GROUND);
    for (let x = 0; x < WIDTH; x++) {
      const above = c.get(x + Math.round(Math.sin(y * 1.1 + x * 0.05) * (1 + t * 3)), GROUND - 2 - (y - GROUND) * 1.7);
      c.dot(x, y, mix(mix(m.floor[1], m.floor[0], t), above, (clean ? 0.3 : 0.36) * (1 - t)));
    }
  }
  for (const y of [GROUND + 8, GROUND + 20, GROUND + 38]) c.rect(0, y, WIDTH, 1, m.floor[0], 0.6);
  for (let i = -14; i < 15; i++) c.line(320 + i * 26, GROUND + 1, 320 + i * 50, HEIGHT, m.floor[0], 0.42);
  c.rect(0, GROUND, WIDTH, 1, m.edge);
  c.rect(0, GROUND + 1, WIDTH, 1, m.floor[2]);
}

function blueFlame(c, x, y) {
  c.glow(x, y, 28, 26, "#2f8fe8", 0.55);
  c.disc(x, y, 3, 4, "#3aa0f0");
  c.rect(x - 1, y - 8, 2, 5, "#3aa0f0");
  c.disc(x, y + 1, 1, 2, "#d8f4ff");
}

// 기울어진 저울. 이 시장을 차지한 눈금의 표식입니다.
function scale(c, x, clean) {
  const metal = clean ? "#d89a58" : "#4a5a7c";
  const top = GROUND - 82;
  c.rect(x - 12, GROUND - 5, 26, 5, metal);
  c.rect(x - 7, GROUND - 8, 16, 3, metal);
  c.rect(x, top, 3, 78, metal);
  c.rect(x + 2, top, 1, 78, clean ? "#ffd89a" : "#8fb4c8");
  c.disc(x + 1, top - 2, 3, 3, metal);
  const tilt = clean ? 0 : 11;
  for (const dy of [0, 1]) c.line(x - 26, top + 4 + tilt + dy, x + 28, top + 4 - tilt + dy, metal);
  for (const [px, py] of [[x - 26, top + 5 + tilt], [x + 28, top + 5 - tilt]]) {
    c.line(px, py, px - 9, py + 22, metal);
    c.line(px, py, px + 9, py + 22, metal);
    c.rect(px - 11, py + 22, 23, 2, clean ? "#ffd89a" : "#8fb4c8");
    c.rect(px - 8, py + 24, 17, 2, metal);
  }
}

function drawMarket(clean, { nubi = true } = {}) {
  const c = new Canvas(5);
  const m = clean ? moods.after : moods.before;
  backdrop(c, m, clean);
  alley(c, m, clean);
  for (const shop of shops) shopFront(c, m, shop, clean);
  roof(c, m, clean);
  for (const x of [62, 208, 434, 578]) c.cable(x - 66, 58, x + 66, 58, 8, m.roof);
  for (const x of [28, 62, 96, 174, 208, 242, 400, 434, 468, 544, 578, 612]) lantern(c, x, 74, clean);
  scale(c, 330, clean);
  people(c, clean);
  if (!clean) {
    blueFlame(c, 300, 196);
    blueFlame(c, 352, 168);
    blueFlame(c, 326, 128);
  } else {
    c.glow(320, 300, 340, 120, "#ff9a50", 0.12);
  }
  floor(c, m, clean);
  if (nubi) drawNubi(c, "옆모습", clean ? 240 : 283, GROUND, { night: !clean });
  // 가까운 기둥과 짐
  c.rect(-1, 28, 9, HEIGHT, m.roof);
  c.rect(633, 28, 9, HEIGHT, m.roof);
  c.rect(7, 28, 1, GROUND - 28, mix(m.edge, m.roof, 0.6));
  return c.toBuffer();
}

export const marketBefore = { name: "bg_03a_market_before", draw: (options) => drawMarket(false, options) };
export const marketAfter = { name: "bg_03b_market_after", draw: (options) => drawMarket(true, options) };

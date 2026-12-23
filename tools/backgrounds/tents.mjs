// 꺼지지 않는 밤 1. 포장마차 골목. 어두운 하늘 아래 주황 천막과 간판이 새벽까지 켜져 있습니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, drawPerson, mix } from "./kit.mjs";
import { pole, sign, tower } from "./parts.mjs";

const GROUND = 302;
const EDGE = "#ffcf8a";

function backdrop(c) {
  c.sky(0, 240, ["#0b0a1a", "#17142f", "#2c2148", "#4e3058", "#7a4660"], 13);
  for (const [x, top, w, crown] of [[20, 60, 38, 6], [66, 92, 44, 0], [250, 74, 40, 0], [296, 44, 34, 9], [336, 88, 42, 0], [540, 66, 40, 6], [588, 96, 50, 0]])
    tower(c, x, top, w, "#2c2348", { lit: 0.36, crown, bottom: 250, colors: ["#ffb45c", "#ffd9a0", "#d87a8a"], glow: 0.12 });
  c.haze("#6a3c5c", (y) => P.clamp((y - 50) / 200) * 0.46);
}

// 오래된 상가. 층마다 간판이 붙어 있습니다.
function shops(c) {
  for (const [x, top, w, body] of [[-8, 92, 118, "#231a34"], [114, 112, 108, "#2a1e38"], [226, 100, 124, "#241b36"], [354, 118, 112, "#2b1f39"], [470, 86, 182, "#231a34"]]) {
    c.rect(x, top, w, GROUND - top, body);
    c.rect(x - 2, top, w + 4, 4, mix(body, "#ffffff", 0.12));
    c.rect(x - 2, top, w + 4, 1, "#a06a6a");
    c.rect(x + w - 1, top + 4, 1, 200, mix(body, "#ff9a60", 0.3));
    for (let y = top + 14; y < GROUND - 60; y += 30)
      for (let i = x + 8; i < x + w - 16; i += 22) {
        const on = c.chance(0.55);
        const color = c.pick(["#ffb866", "#ffd08a", "#e8806a", "#c86a90"]);
        c.rect(i - 1, y - 1, 18, 13, "#120d1e");
        c.rect(i, y, 16, 11, on ? mix(color, body, 0.2) : "#1c1a34");
        c.rect(i + 7, y, 2, 11, "#120d1e");
        if (on && c.chance(0.4)) c.rect(i + c.int(2, 10), y + 4, 4, 7, mix(color, "#2a1530", 0.7));
        if (on) c.glow(i + 8, y + 6, 22, 18, color, 0.2);
      }
  }
  sign(c, 6, 124, "노래방", "#ff4f9a", { size: 14, solid: true });
  sign(c, 92, 104, "호프집", "#ffc94a", { size: 11, down: true });
  sign(c, 60, 132, "24시", "#4fe6e0", { size: 9 });
  sign(c, 116, 128, "곱창", "#ff5a4a", { size: 14, solid: true });
  sign(c, 161, 132, "노가리", "#ffc94a", { size: 11 });
  sign(c, 190, 158, "당구장", "#4fe6e0", { size: 9, down: true });
  sign(c, 236, 116, "달빛호프", "#ffc94a", { size: 14, solid: true });
  sign(c, 322, 128, "골뱅이", "#ff4f9a", { size: 11, down: true });
  sign(c, 364, 134, "족발", "#ff5a4a", { size: 14 });
  sign(c, 414, 134, "보쌈", "#ffc94a", { size: 14, solid: true });
  sign(c, 480, 102, "심야식당", "#ff5a4a", { size: 14, solid: true });
  sign(c, 562, 106, "비디오방", "#a878ff", { size: 11 });
  sign(c, 480, 138, "밤새 영업", "#4fe6e0", { size: 11 });
  sign(c, 618, 112, "만화카페", "#ff4f9a", { size: 11, down: true });
}

function steam(c, x, y, height, seed) {
  for (let j = 0; j < height; j++)
    for (let i = -20; i <= 20; i++) {
      const v = P.fbm((x + i) * 0.09 + Math.sin(j * 0.07 + seed), j * 0.045, 3, 40 + seed) - Math.abs(i) / (26 + j * 0.25) - j / (height * 2.1);
      if (v > 0.18) c.dot(x + i + Math.sin(j * 0.06) * 6, y - j, "#fff0d8", v > 0.34 ? 0.42 : 0.2);
    }
}

function sitting(c, x, coat, facing) {
  const put = (dx, y, w, h, color) => c.rect(facing > 0 ? x + dx : x - dx - w + 1, y, w, h, color);
  const seat = GROUND - 15;
  put(-6, seat, 13, 3, "#c8403c");
  put(-5, seat + 3, 2, 12, "#8a2c34");
  put(4, seat + 3, 2, 12, "#8a2c34");
  put(-5, seat - 22, 12, 23, coat);
  put(-5, seat - 22, 4, 23, mix(coat, "#1a0f22", 0.35));
  put(3, seat - 3, 11, 5, "#2a2036");
  put(10, seat, 4, 15, "#2a2036");
  put(3, seat - 15, 11, 4, mix(coat, "#ffffff", 0.08));
  put(-3, seat - 34, 9, 11, "#e8ac84");
  put(-5, seat - 35, 6, 11, "#2a1a26");
  put(-4, seat - 36, 10, 3, "#2a1a26");
}

function tent(c, x, w, { name, menu, coats }) {
  const top = GROUND - 104;
  const inside = GROUND - 78;
  // 천막 안
  for (let y = inside; y < GROUND; y++) c.rect(x + 4, y, w - 8, 1, mix("#ffc470", "#b85a38", (y - inside) / 78));
  c.glow(x + w / 2, inside + 24, w * 0.8, 84, "#ff9a3c", 0.5);
  for (let i = 0; i < menu.length; i++) {
    const mx = x + menu[i][1];
    const mw = c.textWidth(menu[i][0], 9) + 8;
    c.rect(mx, inside + 6, mw, 15, "#fff2d0");
    c.rect(mx, inside + 20, mw, 1, "#c88a58");
    c.text(menu[i][0], mx + 4, inside + 9, 9, "#a83428");
  }
  // 주인과 조리대
  drawPerson(c, x + Math.round(w * 0.52), GROUND - 8, { coat: "#d85a48", shade: "#8e3438", legs: "#3a2434", hair: "#33202a", facing: 1, height: 58, apron: "#fff0d8" });
  const counter = GROUND - 27;
  c.rect(x + 24, counter, w - 50, 27, "#a8683c");
  c.rect(x + 24, counter, w - 50, 3, "#ffd89a");
  for (let i = x + 34; i < x + w - 30; i += 12) c.rect(i, counter + 4, 1, 23, "#7a4430");
  c.rect(x + 34, counter - 8, 34, 8, "#8a8c9c");
  c.rect(x + 34, counter - 8, 34, 1, "#f0f4f8");
  for (let i = 0; i < 6; i++) {
    c.rect(x + 37 + i * 5, counter - 14, 1, 7, "#e8c890");
    c.rect(x + 36 + i * 5, counter - 11, 3, 4, "#d89a50");
  }
  steam(c, x + 50, counter - 12, 84, x % 7);
  for (let i = 0; i < 4; i++) {
    const bx = x + w - 58 + i * 7;
    c.rect(bx, counter - 9, 4, 9, "#3f9a5c");
    c.rect(bx + 1, counter - 12, 2, 3, "#3f9a5c");
    c.dot(bx, counter - 7, "#c0f0c0");
  }
  // 지붕과 양옆 비닐
  for (let y = top; y < inside + 3; y++) {
    const t = (y - top) / (inside + 3 - top);
    const half = Math.round(w / 2 - 14 + t * 20);
    for (let i = -half; i <= half; i++) {
      const fold = Math.sin((i / half) * 16) * 0.12;
      c.dot(x + w / 2 + i, y, mix("#ff8a34", "#a83c28", P.clamp(1 - t * 0.9 + fold)));
    }
  }
  c.rect(x + 8, top - 1, w - 16, 2, "#ffb868");
  for (let i = -6; i < w + 6; i++) c.rect(x + i, inside + 3, 1, 4 + (Math.floor((i + 6) / 7) % 2) * 3, i % 14 < 7 ? "#ffd48a" : "#e8622c");
  for (const [sx, dir] of [[x - 3, 1], [x + w - 13, -1]])
    for (let y = inside + 8; y < GROUND; y++)
      for (let i = 0; i < 16; i++) c.dot(sx + i, y, mix("#ff9a40", "#b84a2c", P.clamp((y - inside) / 90 + Math.sin(i * 1.1 * dir) * 0.16)), 0.9);
  c.rect(x + w / 2 - 34, top + 6, 68, 17, "#7a2420");
  c.boldText(name, x + Math.round(w / 2) - Math.floor(c.textWidth(name, 11) / 2), top + 8, 11, "#fff2cc");
  sitting(c, x + 30, coats[0], 1);
  sitting(c, x + w - 34, coats[1], -1);
}

function lights(c) {
  for (const [x0, x1, y0, y1] of [[0, 214, 170, 176], [214, 426, 176, 172], [426, 640, 172, 168]]) {
    c.cable(x0, y0, x1, y1, 10, "#120c1c");
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t + 40 * t * (1 - t)) + 3;
      c.rect(x - 1, y - 1, 3, 3, "#ffe2a0");
      c.dot(x, y, "#fffbe8");
      c.glow(x, y, 14, 14, "#ffb050", 0.4);
    }
  }
}

function street(c) {
  for (let y = GROUND; y < HEIGHT; y++) {
    const t = (y - GROUND) / (HEIGHT - GROUND);
    for (let x = 0; x < WIDTH; x++) {
      const wave = Math.round(Math.sin(y * 1.2 + P.noise(x * 0.05, y * 0.5, 9) * 5) * (1 + t * 3));
      const above = c.get(x + wave, GROUND - 2 - (y - GROUND) * 2);
      const wet = P.fbm(x * 0.014, y * 0.07, 3, 50) > 0.5 ? 0.6 : 0.3;
      c.dot(x, y, mix(mix("#2a1a30", "#0e0a18", t), above, wet * (1 - t * 0.6)));
    }
  }
  c.rect(0, GROUND, WIDTH, 1, EDGE);
  c.rect(0, GROUND + 1, WIDTH, 2, "#4a2c3c");
}

export default {
  name: "bg_seoul_04_tents",
  draw({ nubi = true } = {}) {
    const c = new Canvas(83);
    backdrop(c);
    shops(c);
    pole(c, 210, 78);
    for (const [y, sag] of [[88, 14], [94, 18], [100, 12]]) {
      c.cable(-2, y + 12, 210, y, sag, "#100b1a");
      c.cable(214, y, 642, y - 8, sag + 8, "#100b1a");
    }
    lights(c);
    tent(c, 22, 176, { name: "포장마차", menu: [["우동", 20], ["오뎅", 50], ["꼼장어", 116]], coats: ["#4a5a8a", "#8a4a6a"] });
    tent(c, 268, 158, { name: "한잔더", menu: [["닭발", 36], ["우동", 104]], coats: ["#5a7a6a", "#6a5088"] });
    tent(c, 480, 150, { name: "밤도깨비", menu: [["떡볶이", 24], ["순대", 100]], coats: ["#8a5a48", "#48608a"] });
    drawPerson(c, 448, GROUND, { coat: "#2c2238", shade: "#1c1528", legs: "#171122", hair: "#120d1c", facing: -1, skin: "#a06a60", rim: "#ffb870" });
    street(c);
    // 천막 사이 그늘에 숨은 누비
    if (nubi) drawNubi(c, "옆모습", 226, GROUND);
    return c.toBuffer();
  },
};

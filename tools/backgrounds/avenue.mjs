// 꺼지지 않는 밤 2. 대로 위 육교. 야근하는 창문과 전광판, 끝없는 차량 불빛이 밤을 대낮처럼 밝힙니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, mix } from "./kit.mjs";
import { RIM, sign, tower } from "./parts.mjs";

const HORIZON = 206;
const CENTER = 320;
const GROUND = 300;

function sky(c) {
  c.sky(0, HORIZON + 6, ["#0c0b20", "#1b1840", "#3a2a68", "#74488a", "#d07a8a"], 14);
  c.rect(0, HORIZON, WIDTH, HEIGHT - HORIZON, "#4a3064");
  c.glow(CENTER, HORIZON, 250, 120, "#ff9a60", 0.5);
}

const cool = ["#bfe4ff", "#8fd0f0", "#fff0c8", "#ffd48a"];

function skyline(c) {
  for (const [x, top, w, crown] of [[262, 118, 22, 6], [286, 140, 20, 0], [336, 132, 20, 0], [358, 104, 24, 10], [308, 158, 24, 0]])
    tower(c, x, top, w, "#4a3a70", { lit: 0.6, crown, colors: cool, bottom: HORIZON + 8 });
  // 도시에서 가장 높은 탑
  for (let j = 0; j < 150; j++) {
    const half = Math.round(4 + (j / 150) ** 0.8 * 11);
    c.rect(404 - half, 56 + j, half * 2, 1, "#54447c");
    if (j % 4 === 2) for (let i = -half + 2; i < half - 2; i += 3) if (c.chance(0.55)) c.rect(404 + i, 56 + j, 2, 1, c.pick(cool), 0.8);
    c.dot(404 + half - 1, 56 + j, "#e0c0e8");
  }
  c.rect(402, 46, 1, 12, "#54447c");
  c.rect(406, 46, 1, 12, "#54447c");
  c.glow(404, 54, 24, 24, "#d0e8ff", 0.4);
  c.haze("#a85c80", (y) => (y < HORIZON + 6 ? P.clamp((y - 90) / 120) * 0.32 : 0));
}

function screen(c, x, y, w, h, draw) {
  c.rect(x - 2, y - 2, w + 4, h + 4, "#0c0a1c");
  draw(x, y, w, h);
  for (let j = 1; j < h; j += 3) c.rect(x, y + j, w, 1, "#0c0a1c", 0.18);
}

function blocks(c) {
  tower(c, 196, 84, 58, "#2c2858", { lit: 0.75, colors: cool, crown: 0, glow: 0.16 });
  tower(c, 432, 92, 56, "#2c2858", { lit: 0.75, colors: cool, glow: 0.16 });
  tower(c, 112, 46, 82, "#211e48", { lit: 0.8, colors: cool, floor: 5, glow: 0.18 });
  tower(c, 490, 34, 78, "#211e48", { lit: 0.8, colors: cool, floor: 5, glow: 0.18, crown: 8 });
  tower(c, -10, 18, 120, "#17143a", { lit: 0.6, colors: cool, floor: 6, glow: 0.16 });
  tower(c, 570, 10, 90, "#17143a", { lit: 0.6, colors: cool, floor: 6, glow: 0.16 });
  screen(c, 124, 70, 60, 74, (x, y, w, h) => {
    for (let j = 0; j < h; j++) c.rect(x, y + j, w, 1, mix("#ff4f9a", "#6a3ae0", j / h));
    c.disc(x + 40, y + 24, 13, 13, "#ffd0e4");
    c.disc(x + 46, y + 20, 11, 11, "#e84a98");
    c.boldText("오늘", x + 6, y + 38, 14, "#ffffff");
    c.boldText("밤새자!", x + 6, y + 54, 14, "#fff2a0");
    c.glow(x + w / 2, y + h / 2, 78, 84, "#ff4f9a", 0.3);
  });
  screen(c, 498, 60, 62, 52, (x, y, w, h) => {
    for (let j = 0; j < h; j++) c.rect(x, y + j, w, 1, mix("#1c6ae0", "#30d8d0", j / h));
    for (let i = 0; i < w; i++) {
      const v = Math.round(12 + Math.sin(i * 0.2) * 5 + i * 0.32);
      c.rect(x + i, y + h - v, 1, v, "#e8fff8", 0.4);
      c.dot(x + i, y + h - v, "#ffffff");
    }
    c.boldText("24시간", x + 7, y + 7, 14, "#ffffff");
    c.glow(x + w / 2, y + h / 2, 76, 66, "#30b8e8", 0.3);
  });
  sign(c, 4, 60, "클럽 자정", "#ff4f9a", { size: 14, solid: true });
  sign(c, 88, 92, "성형외과", "#4fe6e0", { size: 11, down: true });
  sign(c, 6, 98, "찜질방", "#ffc94a", { size: 14 });
  sign(c, 4, 134, "야식 배달", "#ff5a4a", { size: 11, solid: true });
  sign(c, 574, 44, "PC방", "#4fe6e0", { size: 14, solid: true });
  sign(c, 578, 82, "코인노래방", "#a878ff", { size: 9 });
  sign(c, 566, 110, "새벽 5시까지", "#ffc94a", { size: 9 });
  sign(c, 568, 140, "포차거리", "#ff4f9a", { size: 11, down: true });
  sign(c, 200, 126, "학원", "#8fd0f0", { size: 11, down: true });
  sign(c, 466, 122, "약국", "#5ae08a", { size: 11, down: true });
}

function road(c) {
  for (let y = HORIZON; y < HEIGHT; y++) {
    const t = (y - HORIZON) / (HEIGHT - HORIZON);
    const half = 10 + t * 470;
    for (let x = 0; x < WIDTH; x++) {
      const u = (x - CENTER) / half;
      if (Math.abs(u) > 1) {
        // 길가 보도. 그 바깥은 건물 아랫부분을 그대로 둡니다.
        if (Math.abs(u) < 1.13) c.dot(x, y, Math.abs(u) < 1.02 ? "#c88aa0" : mix("#6a4470", "#2a2248", P.clamp(t * 1.7)));
        else c.dot(x, y, mix(c.get(x, y), "#8a4a78", 0.3 * Math.sin(Math.min(1, t * 1.6) * Math.PI)));
        continue;
      }
      c.dot(x, y, mix("#5c3c66", "#1a1734", P.clamp(t * 1.7)));
      if (Math.abs(u) < 0.012 && y < 268) c.dot(x, y, "#ffd070", 0.8);
    }
  }
  // 차량 불빛의 궤적. 왼쪽은 다가오는 전조등, 오른쪽은 멀어지는 미등입니다.
  for (const [lane, color, core] of [[-0.86, "#ffdca0", "#ffffff"], [-0.62, "#fff0d0", "#ffffff"], [-0.38, "#ffdca0", "#ffffff"], [-0.17, "#fff0d0", "#ffffff"], [0.17, "#ff3a48", "#ffb0a0"], [0.38, "#ff5a40", "#ffc8a0"], [0.62, "#ff3a48", "#ffb0a0"], [0.86, "#ff5a40", "#ffc8a0"]])
    for (const offset of [-0.028, 0.028])
      for (let y = HORIZON + 1; y < GROUND + 4; y++) {
        const t = (y - HORIZON) / (HEIGHT - HORIZON);
        const x = CENTER + (lane + offset) * (10 + t * 470);
        const size = Math.max(1, Math.round(t * 5));
        const gap = P.noise(y * 0.05, lane * 40, 3) > 0.3;
        if (!gap) continue;
        c.rect(x - size, y, size * 2 + 1, 1, color, 0.3);
        c.rect(x - Math.floor(size / 2), y, size, 1, core, 0.85);
      }
  // 버스와 택시
  for (const [x, y, w, h, body, light] of [[232, 244, 40, 34, "#2f6ae0", "#fff6d8"], [378, 236, 24, 14, "#f0a030", "#ff4a40"], [424, 262, 34, 19, "#d8d8e8", "#ff4a40"], [166, 266, 36, 19, "#33305a", "#fff6d8"]]) {
    c.rect(x, y - h, w, h, body);
    c.rect(x, y - h, w, 1, mix(body, "#ffffff", 0.5));
    c.rect(x + 3, y - h + 4, w - 6, Math.round(h * 0.42), "#1a2244");
    c.rect(x + 3, y - h + 4, w - 6, 1, "#8fc0e8");
    c.rect(x + 2, y, 5, 2, "#0c0a1c");
    c.rect(x + w - 7, y, 5, 2, "#0c0a1c");
    for (const lx of [x + 3, x + w - 7]) {
      c.rect(lx, y - 6, 4, 3, light);
      c.glow(lx + 2, y - 4, 20, 14, light, 0.55);
    }
  }
  c.text("막차", 243, 211, 9, "#ffd070");
  c.glow(CENTER, HORIZON + 4, 120, 30, "#ffd0a0", 0.5);
}

function overpass(c) {
  c.rect(0, GROUND, WIDTH, HEIGHT - GROUND, "#0f0d22");
  c.rect(0, GROUND, WIDTH, 6, "#23204a");
  c.rect(0, GROUND, WIDTH, 1, RIM);
  c.rect(0, GROUND + 1, WIDTH, 1, "#5a7ca0");
  c.rect(0, GROUND + 20, WIDTH, 2, "#1b1838");
  for (let x = 12; x < WIDTH; x += 58) {
    c.rect(x, GROUND + 6, 3, 54, "#1b1838");
    c.rect(x + 2, GROUND + 6, 1, 54, "#4a4a78");
  }
  // 도로 표지판
  c.rect(228, GROUND + 14, 184, 34, "#14604a");
  c.frame(230, GROUND + 16, 180, 30, "#d8f0e4");
  c.rect(319, GROUND + 18, 1, 26, "#d8f0e4");
  c.boldText("밤", 274, GROUND + 21, 14, "#f4fff8");
  c.boldText("새벽", 338, GROUND + 21, 14, "#f4fff8");
  for (const [x, dir] of [[244, 1], [396, -1]]) {
    for (let i = 0; i < 7; i++) c.rect(x + i * dir, GROUND + 30 - i, 1, 1 + i * 2, "#f4fff8");
    c.rect(dir > 0 ? x + 7 : x - 16, GROUND + 29, 10, 3, "#f4fff8");
  }
  // 난간. 누비가 선 자리는 비워 둡니다.
  for (const [x0, x1] of [[0, 268], [372, WIDTH]]) {
    for (let x = x0 + 6; x < x1; x += 9) c.rect(x, GROUND - 22, 1, 22, "#1d1a3c");
    c.rect(x0, GROUND - 24, x1 - x0, 3, "#1d1a3c");
    c.rect(x0, GROUND - 24, x1 - x0, 1, "#c08ab8");
  }
}

export default {
  name: "bg_seoul_05_avenue",
  draw({ nubi = true } = {}) {
    const c = new Canvas(97);
    sky(c);
    skyline(c);
    blocks(c);
    road(c);
    overpass(c);
    c.glow(CENTER, 286, 46, 34, "#8a6aa8", 0.5);
    if (nubi) drawNubi(c, "정면", 304, GROUND);
    return c.toBuffer();
  },
};

// 서울의 밤 2. 성곽길 언덕 동네. 왼쪽 아래로 도시의 불빛이 깔리고, 누비는 성벽 위에 서 있습니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, mix } from "./kit.mjs";
import { RIM, WARM, ink, pole, ridge, seoulTower, thinMoon, tower } from "./parts.mjs";

const wallTop = (x) => (x < 330 ? 252 : x < 470 ? 226 : 200);

function sky(c) {
  c.sky(0, 260, ["#080816", "#10122b", "#1c2350", "#2f3d74", "#4c6598"], 14);
  for (let i = 0; i < 70; i++) c.dot(c.int(0, 420), c.int(0, 110), "#8fa8d8", c.pick([0.25, 0.4, 0.7]));
  thinMoon(c, 150, 52);
  ink(c, 560, 60, 300, 120, 61, { bottom: 210 });
}

function valley(c) {
  ridge(c, 280, "#2b3768", (x) => 214 - Math.exp(-(((x - 230) / 90) ** 2)) * 38 - P.fbm(x * 0.035, 1, 3, 12) * 14);
  seoulTower(c, 232, 170, "#2b3768", "#394880");
  c.haze("#40588e", (y) => P.clamp((y - 160) / 110) * 0.3);
  for (const [x, top, w, crown] of [[6, 176, 26, 0], [40, 158, 22, 6], [70, 186, 30, 0], [116, 172, 24, 0], [300, 188, 26, 0], [330, 170, 24, 5]])
    tower(c, x, top, w, "#222c5a", { lit: 0.3, crown, glow: 0.12 });
  // 골짜기를 메운 작은 불빛
  for (let i = 0; i < 620; i++) {
    const y = 214 + c.random() ** 1.4 * 110;
    const x = c.int(0, 420);
    c.rect(x, y, c.int(2, 5), 2, mix("#1b2248", "#31406c", c.random()));
    if (c.chance(0.42)) {
      const color = c.pick([WARM, WARM, "#ffd9a0", "#7fb6d8", "#ff7a6a"]);
      c.dot(x + 1, y, color, 0.9);
      if (c.chance(0.2)) c.glow(x + 1, y, 5, 5, color, 0.4);
    }
  }
  c.haze("#36487e", (y) => P.clamp((y - 190) / 60) * 0.28);
}

function house(c, x, y, w, h, { lit, roof, tank }) {
  const body = c.pick(["#221f3c", "#28223f", "#1f2142"]);
  c.rect(x, y, w, h, body);
  c.rect(x + w - 1, y, 1, h, "#3d5876");
  if (roof === "gable") {
    for (let j = 0; j < 8; j++) c.rect(x - 3 + j, y - j, w + 6 - j * 2, 1, j % 3 === 2 ? "#1a1a34" : "#33305a");
    c.rect(x + 5, y - 8, w - 10, 1, "#6a86ac");
  } else {
    c.rect(x - 1, y - 2, w + 2, 3, "#34325c");
    c.rect(x - 1, y - 2, w + 2, 1, "#5f7ba4");
    if (tank) {
      c.rect(x + w - 15, y - 12, 11, 9, tank);
      c.rect(x + w - 15, y - 12, 3, 9, mix(tank, "#05050e", 0.45));
      c.rect(x + w - 14, y - 13, 9, 1, mix(tank, "#ffffff", 0.2));
    }
  }
  for (let i = x + 5; i < x + w - 9; i += 15) {
    const on = c.chance(lit);
    c.rect(i - 1, y + 6, 11, 9, "#111026");
    c.rect(i, y + 7, 9, 7, on ? WARM : "#262c54");
    if (on) c.rect(i, y + 7, 9, 2, "#ffd998");
    c.rect(i + 4, y + 7, 1, 7, "#111026");
    if (on) c.glow(i + 4, y + 11, 20, 17, "#ff9436", 0.42);
  }
}

function streetLamp(c, x, base, h) {
  c.rect(x, base - h, 2, h, "#0c0c1c");
  c.rect(x, base - h, 9, 1, "#0c0c1c");
  c.rect(x + 6, base - h + 1, 4, 2, "#ffe2a8");
  c.glow(x + 8, base - h + 3, 30, 28, "#ffa648", 0.5);
  for (let j = 0; j < h; j++) c.rect(x + 8 - j * 0.28, base - h + 3 + j, 1 + j * 0.56, 1, "#ffb45c", 0.09 * (1 - j / h));
}

function slope(c) {
  // 계단식으로 쌓인 집들
  for (const [y, x0, x1, lit] of [[236, 236, 330, 0.2], [258, 176, 330, 0.3], [282, 96, 330, 0.34], [308, 20, 330, 0.3], [334, -10, 330, 0.24]]) {
    for (let x = x0; x < x1; ) {
      const w = c.int(24, 44);
      house(c, x, y + c.int(-3, 3), w, 60, { lit, roof: c.chance(0.45) ? "gable" : "flat", tank: c.chance(0.4) ? c.pick(["#2f5a86", "#8a7136"]) : null });
      x += w + c.int(-2, 4);
    }
    c.haze("#1d2448", (yy) => (yy > y + 22 ? 0.16 : 0));
  }
  // 골목 계단
  for (let i = 0; i < 17; i++) {
    const x = 226 + i * 4;
    const y = 356 - i * 6;
    c.rect(x, y, 26 - i * 0.5, 7, "#0f0f22");
    c.rect(x, y, 26 - i * 0.5, 1, "#5a7090");
  }
  streetLamp(c, 214, 346, 42);
  streetLamp(c, 300, 262, 30);
}

function wall(c) {
  for (let x = 286; x < WIDTH; x++) {
    const top = wallTop(x);
    c.rect(x, top, 1, HEIGHT - top, "#11112a");
  }
  // 위로 갈수록 작아지는 성돌
  for (let y = 208; y < HEIGHT; y += 11) {
    let x = 286 + ((y * 7) % 13) - 10;
    while (x < WIDTH) {
      const w = c.int(13, 25);
      const top = Math.max(wallTop(Math.max(286, x)), wallTop(Math.min(WIDTH - 1, x + w)));
      if (y > top + 5) {
        const stone = mix("#1b1c3a", c.pick(["#262a50", "#20234a", "#2b2a4c"]), c.random());
        const depth = P.clamp((y - top) / 150);
        c.rect(Math.max(286, x), y, Math.min(w - 1, x + w - 287), 10, mix(stone, "#090916", depth * 0.7));
        c.rect(Math.max(286, x), y, Math.min(w - 1, x + w - 287), 1, mix("#3f4c78", "#11112a", depth));
      }
      x += w;
    }
  }
  // 여장과 총안
  for (let x = 290; x < WIDTH; x += 36) {
    const top = wallTop(x);
    if (wallTop(Math.min(WIDTH - 1, x + 32)) !== top) continue;
    if (x >= 470) {
      c.rect(x, top - 18, 32, 18, "#171834");
      c.rect(x - 1, top - 21, 34, 3, "#2a2f58");
      c.rect(x - 1, top - 21, 34, 1, "#6f9ab4");
      c.rect(x + 31, top - 18, 1, 18, "#4a7c92");
      c.rect(x + 14, top - 11, 4, 6, "#07070f");
    }
  }
  for (const [x0, x1] of [[286, 330], [330, 470], [470, WIDTH]]) {
    const top = wallTop(x0 + 1);
    c.rect(x0 - 2, top, x1 - x0 + 2, 5, "#23264a");
    c.rect(x0 - 2, top, x1 - x0 + 2, 1, RIM);
    c.rect(x0 - 2, top + 1, x1 - x0 + 2, 1, "#4a7c92");
  }
  c.rect(286, 252, 1, 108, "#4a7c92");
  // 성벽을 비추는 낮은 조명
  for (const x of [360, 440, 520, 600]) {
    c.rect(x - 2, 352, 5, 3, "#ffdf9c");
    c.glow(x, 350, 34, 62, "#ff9c3c", 0.4);
  }
}

function bareTree(c, x, base) {
  const branch = (x0, y0, angle, length, width) => {
    if (length < 5) return;
    const x1 = x0 + Math.cos(angle) * length;
    const y1 = y0 - Math.sin(angle) * length;
    for (let k = 0; k < width; k++) c.line(x0 + k, y0, x1 + k, y1, "#232a4e");
    branch(x1, y1, angle + 0.28 + c.random() * 0.3, length * 0.72, Math.max(1, width - 1));
    branch(x1, y1, angle - 0.24 - c.random() * 0.34, length * 0.76, Math.max(1, width - 1));
  };
  branch(x, base, 1.75, 30, 4);
}

export default {
  name: "bg_seoul_02_hillside",
  draw({ nubi = true } = {}) {
    const c = new Canvas(73);
    sky(c);
    valley(c);
    slope(c);
    c.glow(404, 206, 70, 44, "#5f86c0", 0.34);
    wall(c);
    pole(c, 268, 176);
    for (const [y, sag] of [[186, 14], [190, 17], [196, 12]]) {
      c.cable(-2, y + 40, 268, y, sag, "#0a0a18");
      c.cable(272, y, 642, y - 74, 12, "#0a0a18");
    }
    bareTree(c, 606, 201);
    if (nubi) drawNubi(c, "정면", 384, 226);
    return c.toBuffer();
  },
};

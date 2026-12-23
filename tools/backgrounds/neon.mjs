// 5장 〈뚝딱 거리〉. 한탕을 약속하는 간판이 가득한 도심. 비 온 뒤 젖은 바닥에 네온이 비칩니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, drawPerson, mix } from "./kit.mjs";

const GROUND = 300;
const PINK = "#ff4f9a";
const CYAN = "#4fe6e0";
const GOLD = "#ffc94a";
const RED = "#ff4a4f";
const VIOLET = "#a878ff";
const RIM = "#8fe3dc";

function skyline(c) {
  c.sky(0, 300, ["#0b0a1a", "#1a1236", "#38205a", "#65307a", "#8f4488"], 14);
  for (let x = -8; x < WIDTH; ) {
    const w = c.int(20, 46);
    const top = c.int(48, 150);
    const body = c.pick(["#3a2560", "#432a68", "#33225a"]);
    c.rect(x, top, w, 260, body);
    c.rect(x, top, 3, 260, mix(body, "#ffffff", 0.08));
    if (c.chance(0.4)) {
      c.rect(x + w / 2, top - 16, 1, 16, body);
      c.dot(x + w / 2, top - 17, RED);
    }
    for (let y = top + 5; y < 280; y += 5)
      for (let i = x + 5; i < x + w - 4; i += 5) if (c.chance(0.24)) c.rect(i, y, 3, 1, c.pick(["#d47ab8", "#8f7ae0", "#ffb884", "#6fb8d8"]), 0.65);
    x += w + c.int(-3, 7);
  }
  c.haze("#8a4690", (y) => (y > 40 ? P.clamp((y - 40) / 260) * 0.5 : 0));
}

function sign(c, x, y, text, color, { size = 9, down = false, board = "#120d20", solid = false } = {}) {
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

function building(c, x, top, w, body, { lit = 0.4 } = {}) {
  c.rect(x, top, w, GROUND - top, body);
  c.rect(x - 2, top, w + 4, 3, mix(body, "#ffffff", 0.12));
  c.rect(x + w - 1, top + 3, 1, GROUND - top, mix(body, PINK, 0.35));
  for (let y = top + 12; y < GROUND - 50; y += 17) {
    c.rect(x, y + 12, w, 1, mix(body, "#000000", 0.35));
    for (let i = x + 6; i < x + w - 12; i += 15) {
      const on = c.chance(lit);
      const color = c.pick(["#e88a70", "#c06ab0", "#7a78d0", "#5aa0b8"]);
      c.rect(i, y, 11, 9, on ? mix(color, body, 0.35) : mix(body, "#000000", 0.45));
      if (on && c.chance(0.5)) c.rect(i, y + c.int(2, 5), 11, 1, mix(color, body, 0.7));
      c.rect(i + 5, y, 1, 9, mix(body, "#000000", 0.4));
      if (c.chance(0.14)) {
        c.rect(i + 1, y + 9, 9, 6, mix(body, "#ffffff", 0.12));
        c.rect(i + 3, y + 11, 4, 3, mix(body, "#000000", 0.4));
      }
    }
  }
}

function middle(c) {
  building(c, 96, 70, 92, "#2a1c48", { lit: 0.35 });
  building(c, 196, 118, 76, "#301f4e", { lit: 0.4 });
  building(c, 372, 104, 84, "#2c1d4a", { lit: 0.4 });
  building(c, 462, 58, 92, "#291b46", { lit: 0.35 });
  sign(c, 104, 88, "무조건 당첨", RED, { size: 11 });
  sign(c, 171, 112, "대박부동산", CYAN, { down: true });
  sign(c, 102, 122, "수익 300%", GOLD);
  sign(c, 102, 180, "하루 만에 부자", PINK);
  sign(c, 197, 134, "즉시 입금", VIOLET);
  sign(c, 255, 134, "코인학원", CYAN, { down: true });
  sign(c, 197, 166, "원금 보장", RED);
  sign(c, 390, 112, "비밀 투자방", CYAN);
  sign(c, 376, 140, "인생역전", GOLD, { down: true });
  sign(c, 400, 152, "당일 승인", PINK);
  sign(c, 470, 74, "이번이 마지막", GOLD);
  sign(c, 530, 100, "무담보대출", PINK, { down: true });
  sign(c, 472, 108, "선착순!", RED, { size: 11 });
  sign(c, 472, 146, "로또 명당", CYAN);
  c.haze("#6a3580", (y) => (y > 60 ? 0.13 : 0));
}

// 하늘에 뜬 전화기 광고. 이 거리의 주인 뚝딱의 표식입니다.
function hologram(c) {
  const cx = 322;
  c.glow(cx, 84, 130, 92, GOLD, 0.34);
  for (let y = 100; y < 236; y++) {
    const half = 46 - (y - 100) * 0.3;
    for (let x = -half; x <= half; x++) if ((y + Math.round(x)) % 2 === 0) c.dot(cx + x, y, GOLD, 0.1);
  }
  const gold = "#ffe08a";
  // 수화기
  for (let i = -36; i <= 36; i++) {
    const y = 62 + Math.round((i / 36) ** 2 * 13);
    c.rect(cx + i, y, 1, 3, gold);
    c.rect(cx + i, y + 8, 1, 2, "#c98a3a");
  }
  for (const s of [-1, 1]) {
    c.frame(cx + s * 34 - 9, 72, 19, 17, gold);
    c.rect(cx + s * 34 - 7, 85, 15, 2, "#c98a3a");
    c.rect(cx + s * 34 - 5, 77, 11, 1, "#c98a3a");
  }
  // 동전과 꼬인 전화선
  c.disc(cx, 88, 11, 11, "#c98a3a");
  c.disc(cx, 88, 9, 9, gold);
  c.disc(cx, 88, 7, 7, "#f0b040");
  c.text("금", cx - 4, 83, 9, "#6a3818");
  for (let i = 0; i < 60; i++) c.dot(cx - 40 - Math.sin(i * 0.7) * 3 - i * 0.25, 90 + i * 0.8, gold, 0.8);
  const line = "금 나와라 뚝딱!";
  const x = cx - Math.floor(c.textWidth(line, 14) / 2);
  c.rect(x - 8, 106, c.textWidth(line, 14) + 16, 22, "#1c0f24", 0.72);
  c.boldText(line, x, 109, 14, "#fff0b0");
  for (let y = 58; y < 128; y += 3) c.rect(cx - 62, y, 124, 1, "#2a1238", 0.2);
}

function near(c) {
  building(c, -10, 34, 100, "#1a1230", { lit: 0.3 });
  building(c, 560, 22, 92, "#1a1230", { lit: 0.3 });
  sign(c, 6, 54, "급전", RED, { size: 14, solid: true });
  sign(c, 71, 40, "황금전당포", GOLD, { size: 11, down: true });
  sign(c, 4, 116, "전화 한 통이면 끝", CYAN, { size: 7 });
  sign(c, 6, 142, "뚝딱캐피탈", PINK, { size: 11, solid: true });
  sign(c, 550, 44, "일확천금", PINK, { size: 14, down: true });
  sign(c, 582, 60, "묻지 마!", GOLD, { size: 11 });
  sign(c, 582, 98, "무료 상담", CYAN);
  sign(c, 582, 134, "믿으세요", VIOLET, { size: 11, solid: true });
  // 1층 가게
  const store = (x, w, color, name) => {
    c.rect(x, GROUND - 92, w, 92, "#0e0a1c");
    c.rect(x, GROUND - 92, w, 18, mix(color, "#120a20", 0.35));
    c.rect(x, GROUND - 74, w, 1, mix(color, "#ffffff", 0.4));
    c.boldText(name, x + Math.floor((w - c.textWidth(name, 11)) / 2), GROUND - 89, 11, "#fff4e4");
    c.rect(x + 5, GROUND - 68, w - 10, 68, mix(color, "#1a1028", 0.62));
    for (let y = GROUND - 68; y < GROUND; y++) c.rect(x + 5, y, w - 10, 1, color, 0.24 * (1 - (y - GROUND + 68) / 68));
    for (let i = x + 5; i < x + w - 6; i += Math.floor((w - 10) / 3)) c.rect(i, GROUND - 68, 2, 68, "#0e0a1c");
    c.rect(x + 5, GROUND - 26, w - 10, 1, "#0e0a1c");
    c.glow(x + w / 2, GROUND - 40, w * 0.8, 70, color, 0.34);
  };
  store(-6, 98, GOLD, "휴대폰 공짜");
  store(100, 84, PINK, "뽑기천국");
  store(196, 74, CYAN, "상담소");
  store(374, 80, VIOLET, "부자클럽");
  store(464, 86, RED, "오늘마감");
  store(562, 84, CYAN, "금 삽니다");
}

function cables(c) {
  for (const [y0, y1, sag] of [[60, 48, 16], [72, 66, 22]]) c.cable(92, y0, 560, y1, sag, "#0d0818");
}

function wetStreet(c) {
  for (let y = GROUND; y < HEIGHT; y++) {
    const t = (y - GROUND) / (HEIGHT - GROUND);
    for (let x = 0; x < WIDTH; x++) {
      const puddle = P.fbm(x * 0.013, y * 0.07, 3, 77);
      const wave = Math.round(Math.sin(y * 1.3 + P.noise(x * 0.04, y * 0.5, 3) * 5) * (1 + t * 3));
      const above = c.get(x + wave, GROUND - 2 - (y - GROUND) * 2.6);
      const wet = puddle > 0.5 ? 0.72 : puddle > 0.44 ? 0.5 : 0.28;
      c.dot(x, y, mix(mix("#1d1530", "#0c0916", t), above, wet * (1 - t * 0.55)));
    }
  }
  // 횡단보도
  for (let i = 0; i < 7; i++) {
    const x = 226 + i * 30;
    for (let y = GROUND + 14; y < GROUND + 34; y++) {
      const spread = 1 + (y - GROUND) / 90;
      for (let k = 0; k < 15 * spread; k++) c.dot(320 + (x - 320) * spread + k, y, "#a890c0", 0.2);
    }
  }
  c.rect(0, GROUND, WIDTH, 1, RIM);
  c.rect(0, GROUND + 1, WIDTH, 2, "#3a2850");
}

function crowd(c) {
  const dark = { coat: "#1a1430", shade: "#110d20", legs: "#0f0b1c", hair: "#0c0916", skin: "#5a4468", rim: "#d86aa8" };
  for (const [x, facing, height, phone] of [[128, 1, 60, CYAN], [164, -1, 64, CYAN], [236, -1, 58, "#ffe0a0"], [404, 1, 63, CYAN], [440, 1, 57, "#ffe0a0"], [514, -1, 62, CYAN]])
    drawPerson(c, x, GROUND, { ...dark, facing, height, phone });
}

function rain(c) {
  for (let i = 0; i < 150; i++) {
    const x = c.int(0, WIDTH);
    const y = c.int(0, HEIGHT);
    c.line(x, y, x - 2, y + c.int(5, 10), "#c8b8f0", 0.16);
  }
}

export default {
  name: "bg_05_neon",
  draw({ nubi = true } = {}) {
    const c = new Canvas(29);
    skyline(c);
    middle(c);
    hologram(c);
    near(c);
    cables(c);
    crowd(c);
    // 누비의 윤곽이 드러나도록 골목 안쪽을 밝힙니다.
    c.glow(321, 288, 58, 54, "#d08ad0", 0.42);
    wetStreet(c);
    if (nubi) drawNubi(c, "옆모습", 312, GROUND);
    rain(c);
    return c.toBuffer();
  },
};

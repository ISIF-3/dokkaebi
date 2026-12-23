// 서울의 밤 1. 궁궐 지붕 위. 조선의 기와와 현대의 고층 건물이 한 화면에서 맞닿습니다.
import { Canvas, HEIGHT, P, WIDTH, drawNubi, mix } from "./kit.mjs";
import { RIM, ink, ridge, seoulTower, thinMoon, tower } from "./parts.mjs";

// 앞에서 본 팔작지붕. 처마 끝이 살짝 들립니다.
function tiledRoof(c, { cx, ridgeY, ridgeHalf, eaveY, eaveHalf, lift, tile, line, edge }) {
  const curve = 1.7;
  for (let y = ridgeY; y <= eaveY; y++) {
    const t = (y - ridgeY) / (eaveY - ridgeY);
    const half = ridgeHalf + (eaveHalf - ridgeHalf) * t ** curve;
    for (let x = -Math.round(half); x <= half; x++) {
      const u = x / half;
      const shift = Math.round(lift * Math.abs(u) ** 4 * t);
      const row = Math.round(u * eaveHalf * 0.5 + 1000);
      const color = row % 3 === 0 ? line : mix(tile, "#000010", 0.12 * (row % 3) + 0.18 * t);
      c.dot(cx + x, y - shift, color);
    }
  }
  // 내림마루와 용마루
  for (const s of [-1, 1])
    for (let y = ridgeY; y <= eaveY; y++) {
      const t = (y - ridgeY) / (eaveY - ridgeY);
      const x = s * Math.round(ridgeHalf + (eaveHalf - ridgeHalf) * t ** curve);
      const top = y - Math.round(lift * t);
      c.rect(cx + x - 1, top - 2, 3, 3, mix(tile, "#ffffff", 0.08));
      if (s > 0) c.dot(cx + x + 1, top - 3, edge);
    }
  const thick = Math.max(3, Math.round((eaveY - ridgeY) * 0.13));
  c.rect(cx - ridgeHalf - 2, ridgeY - thick, ridgeHalf * 2 + 5, thick, mix(tile, "#ffffff", 0.1));
  c.rect(cx - ridgeHalf - 2, ridgeY - thick, ridgeHalf * 2 + 5, 1, edge);
  for (const s of [-1, 1]) {
    const x = cx + s * (ridgeHalf + 1);
    for (let j = 0; j < thick * 2; j++) c.rect(x - (s > 0 ? 1 : Math.floor(thick / 2)), ridgeY - thick - j, Math.max(1, Math.round(thick * 0.8 - j / 3)), 1, mix(tile, "#ffffff", 0.08));
    c.dot(x + s, ridgeY - thick * 3 + 1, edge);
  }
  return (x) => {
    const u = Math.min(1, Math.abs(x - cx) / eaveHalf);
    return eaveY - Math.round(lift * u ** 4);
  };
}

function hall(c, { cx, ridgeY, ridgeHalf, eaveY, eaveHalf, floorY, lit }) {
  // 단청과 기둥
  const inner = Math.round(eaveHalf * 0.78);
  c.rect(cx - inner, eaveY - 4, inner * 2, floorY - eaveY + 4, "#1c1830");
  for (let i = -inner; i < inner; i += 3) {
    c.rect(cx + i, eaveY - 1, 2, 3, i % 2 ? "#2f5a5c" : "#6a3448");
    c.rect(cx + i + 1, eaveY + 2, 1, 2, "#8a6a48");
  }
  c.rect(cx - inner, eaveY + 4, inner * 2, 2, "#234448");
  const bays = Math.max(3, Math.round(inner / 13));
  for (let b = 0; b <= bays; b++) c.rect(cx - inner + Math.round((b / bays) * (inner * 2 - 3)), eaveY + 4, 3, floorY - eaveY - 4, "#4a2436");
  for (let b = 0; b < bays; b++) {
    const x = cx - inner + 5 + Math.round((b / bays) * (inner * 2 - 3));
    const w = Math.round((inner * 2) / bays) - 7;
    const on = lit?.includes(b);
    c.rect(x, eaveY + 9, w, floorY - eaveY - 10, on ? "#c9803c" : "#171428");
    for (let k = 0; k < w; k += 3) c.rect(x + k, eaveY + 9, 1, floorY - eaveY - 10, on ? "#7a4428" : "#26223c");
    for (let k = eaveY + 12; k < floorY - 2; k += 4) c.rect(x, k, w, 1, on ? "#7a4428" : "#26223c");
    if (on) c.glow(x + w / 2, floorY - 8, 34, 24, "#ff9a40", 0.5);
  }
  tiledRoof(c, { cx, ridgeY, ridgeHalf, eaveY, eaveHalf, lift: Math.round(eaveHalf * 0.07), tile: "#20264a", line: "#2e3863", edge: "#7da2c4" });
}

function sky(c) {
  c.sky(0, 250, ["#090918", "#11142e", "#1f2852", "#35477e", "#5673a0"], 14);
  thinMoon(c, 548, 44, 11);
  ink(c, 96, 26, 310, 104, 33, { bottom: 170 });
}

function city(c) {
  ridge(c, 250, "#2d3b6c", (x) => 178 - Math.exp(-(((x - 150) / 90) ** 2)) * 58 - Math.exp(-(((x - 30) / 60) ** 2)) * 34 - P.fbm(x * 0.04, 2, 3, 4) * 12);
  seoulTower(c, 402, 176, "#2d3b6c", "#3b4b80");
  ridge(c, 250, "#2a3766", (x) => 200 - Math.exp(-(((x - 402) / 84) ** 2)) * 27 - P.fbm(x * 0.05, 5, 3, 8) * 8);
  c.haze("#40588e", (y) => P.clamp((y - 130) / 120) * 0.3);
  for (const [x, top, w, crown] of [[232, 142, 30, 0], [266, 118, 26, 6], [452, 128, 34, 0], [490, 96, 28, 9], [522, 140, 40, 0], [606, 110, 40, 5]])
    tower(c, x, top, w, "#25305e", { lit: 0.2, crown, bottom: 270 });
  c.haze("#3a5088", (y) => P.clamp((y - 150) / 100) * 0.3);
  for (const [x, top, w, crown] of [[208, 172, 44, 0], [296, 158, 40, 0], [340, 180, 46, 0], [470, 164, 46, 4], [556, 150, 44, 0]])
    tower(c, x, top, w, "#1b2450", { lit: 0.26, crown, bottom: 280, glow: 0.14 });
  c.haze("#3b5490", (y) => P.clamp((y - 190) / 70) * 0.42);
}

function pine(c, x, base, h, dir) {
  const bark = "#0d0d1e";
  let lean = 0;
  for (let j = 0; j < h; j++) {
    lean = Math.sin((j / h) * 2.6) * h * 0.16 * dir;
    c.rect(x + lean, base - j, Math.max(1, Math.round(4 - (j / h) * 3)), 1, bark);
  }
  for (const [t, side, r] of [[0.62, -1, 15], [0.74, 1, 17], [0.9, -0.4, 16], [1.02, 0.5, 12]]) {
    const px = x + Math.sin(t * 2.6) * h * 0.16 * dir + side * r * 0.8;
    const py = base - h * t;
    for (let i = -r; i <= r; i++) {
      const thick = Math.round(4.5 * Math.sqrt(1 - (i / r) ** 2) + P.noise((px + i) * 0.5, t * 9, 2) * 2);
      c.rect(px + i, py - thick, 1, thick + 2, "#10132a");
      if (i % 3 !== 0) c.dot(px + i, py - thick, "#34507a");
    }
  }
}

function palace(c) {
  c.rect(0, 262, WIDTH, 98, "#121226");
  hall(c, { cx: 130, ridgeY: 208, ridgeHalf: 34, eaveY: 236, eaveHalf: 86, floorY: 276 });
  hall(c, { cx: 520, ridgeY: 214, ridgeHalf: 30, eaveY: 238, eaveHalf: 74, floorY: 276, lit: [2] });
  c.haze("#31456f", (y) => P.clamp((y - 196) / 90) * 0.24);
  pine(c, 262, 300, 78, 1);
  pine(c, 604, 304, 92, -1);
  // 돌담
  for (let y = 280; y < HEIGHT; y++) c.rect(0, y, WIDTH, 1, mix("#26335e", "#10122a", (y - 280) / 80));
  for (let x = 0; x < WIDTH; x += 5) c.rect(x, 277, 4, 3, "#232a4e");
  c.rect(0, 276, WIDTH, 1, "#4f6f94");
}

// 누비가 선 지붕. 화면 아래를 가득 채웁니다.
function frontRoof(c) {
  const cx = 300;
  const top = 296;
  const half = (y) => 176 + ((y - top) / 64) ** 1.5 * 120;
  for (let y = top; y < HEIGHT; y++) {
    const h = half(y);
    for (let x = -Math.round(h); x <= h; x++) {
      const column = Math.floor((x / h) * 46 + 100.5);
      const inside = (x / h) * 46 + 100.5 - column;
      const row = (y - top + (column % 2) * 2) % 7;
      let color = inside < 0.34 ? "#232a4c" : inside < 0.72 ? "#161a34" : "#0e1022";
      if (row === 0) color = mix(color, "#000008", 0.5);
      if (inside < 0.2 && row > 1) color = "#34406c";
      c.dot(cx + x, y, mix(color, "#05050e", ((y - top) / 64) * 0.55));
    }
  }
  // 용마루
  c.rect(cx - 182, 282, 364, 15, "#181a34");
  for (let y = 285; y < 296; y += 4) c.rect(cx - 182, y, 364, 1, "#0f1024");
  for (let x = cx - 180; x < cx + 180; x += 13) c.rect(x, 283, 1, 13, "#11122a");
  c.rect(cx - 184, 280, 368, 3, "#262b50");
  c.rect(cx - 184, 280, 368, 1, RIM);
  // 용머리 장식
  for (const s of [-1, 1]) {
    const x = cx + s * 184;
    const art = ["  ###  ", " ##### ", "#######", "## ####", "   ####", "  #####", " ######", " ######", "#######", "#######", "#######", "#######"];
    art.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch !== "#") return;
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) c.dot(x - s * (i * 2 + a - 7), 262 + j * 2 + b, "#0f1024");
      }),
    );
    for (let j = 6; j < 24; j++) c.dot(x + 7, 262 + j, s > 0 ? RIM : "#4a6484");
  }
  // 내림마루 위의 잡상
  for (const s of [-1, 1]) {
    for (let y = top; y < HEIGHT; y++) {
      const x = cx + s * Math.round(half(y));
      c.rect(x - 4, y - 5, 9, 9, "#141530");
      if (s > 0) c.dot(x + 5, y - 4, RIM);
    }
    [306, 316, 327, 339].forEach((y, k) => {
      const x = cx + s * Math.round(half(y));
      c.rect(x - 3, y - 14, 6, 10, "#0b0b1a");
      c.rect(x - 2 + s, y - 19, 5, 6, "#0b0b1a");
      if (k === 0) c.rect(x - 4 + s, y - 20, 9, 2, "#0b0b1a");
      if (s > 0) c.rect(x + 3, y - 18, 1, 13, RIM);
      else c.rect(x + 3, y - 18, 1, 13, "#4a6484");
    });
  }
}

export default {
  name: "bg_seoul_01_palace",
  draw({ nubi = true } = {}) {
    const c = new Canvas(41);
    sky(c);
    city(c);
    palace(c);
    c.glow(336, 258, 90, 50, "#6f9ad4", 0.46);
    frontRoof(c);
    if (nubi) drawNubi(c, "옆모습", 320, 280);
    return c.toBuffer();
  },
};

// 그믐패. 사람을 해치는 데 쓰인 도구가 짐승처럼 뒤틀려 살아났습니다.
// 얼굴은 없고, 도구의 틈과 금 사이로 푸른 불이 새어 나옵니다.
import { mix } from "../backgrounds/kit.mjs";
import { FIRE, INK, Sprite, curve } from "./sprite.mjs";

export const RIM = "#7fb8e8";
const { outer, inner, core } = FIRE.bad;

// 몸에서 흘러내리는 먹물
function drip(s, x, y, length) {
  for (let i = 0; i < length; i++) s.rect(x, y + i, i > length - 3 ? 2 : 1, 1, INK);
}
function puddle(s, x0, x1) {
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / (x1 - x0);
    if (t * (1 - t) > 0.03) s.dot(x, 0, INK);
    if (t * (1 - t) > 0.15) s.dot(x, 1, INK);
  }
}
// 갈라진 틈으로 새는 불
function crack(s, points) {
  for (let i = 0; i + 1 < points.length; i++) s.stroke([points[i], points[i + 1]], 2, 2, outer);
  for (let i = 0; i + 1 < points.length; i++) s.stroke([points[i], points[i + 1]], 1, 1, i === 1 ? core : inner);
}
// 곡선 위 한 점에 기울여 세우는 네모. out은 몸 바깥쪽 거리입니다.
function block(s, { x, y, dx, dy }, from, to, half, color) {
  const [nx, ny] = [dy, -dx];
  s.poly([[-half, from], [half, from], [half, to], [-half, to]].map(([a, out]) => [x + dx * a + nx * out, y + dy * a + ny * out]), color);
}

// 감투. 몸을 치켜든 지네 같은 키보드. 자판이 비늘처럼 덮였고, 빠진 자리마다 푸른 불이 비칩니다.
// head는 치켜든 머리를 옮긴 거리, loose는 흩어지는 자판을 함께 그릴지입니다.
export function gamtu({ head: [hx, hy] = [0, 0], loose = true } = {}) {
  const s = new Sprite();
  puddle(s, -40, 24);
  s.stroke([[-38, -12], [-46, -14], [-47, -26], [-40, -32], [-43, -40]], 2, 2, "#2b2f52");
  s.part("#6a7698", (m, c) => m.rect(-46, -46, 6, 6, c), { side: 1, light: 0.5 });
  s.rect(-45, -49, 4, 3, "#c4d0e0");
  const body = curve([[-38, -14], [-22, -14], [-3, -16], [9 + hx * 0.2, -29 + hy * 0.2], [9 + hx * 0.6, -48 + hy * 0.6], [18 + hx, -62 + hy], [32 + hx, -63 + hy]], 300);
  // 배에 돋은 자판 다리
  for (let x = -36; x < 14; x += 8) {
    s.rect(x, -6, 5, 6, "#3b4064");
    s.rect(x + 3, -6, 2, 6, "#565d84");
  }
  s.part("#23264a", (m, c) => body.forEach((p) => block(m, p, -10, 10, 1, c)), { side: 1, light: 0.3 });
  // 세 줄로 덮인 자판. 줄마다 어긋나 있고 군데군데 튀어나오거나 빠졌습니다.
  [6, 0, -6].forEach((out, row) => {
    for (let i = 7 + row * 4, n = row * 2; i < 292; i += 13, n++) {
      const p = body[i];
      const kind = (n * 7 + row * 3) % 9;
      if (kind === 4) {
        block(s, p, out - 2.4, out + 2.4, 2.4, outer);
        block(s, p, out - 1, out + 1, 1.2, core);
        s.glow(p.x + p.dy * out, p.y - p.dx * out, 12, 12, outer, 0.45);
        continue;
      }
      const lift = row === 0 ? (kind % 3) * 2 : 0;
      const face = ["#5d6690", "#4d5480", "#6f78a4"][(n + row) % 3];
      block(s, p, out - 2.4 + lift, out + 2.4 + lift, 2.4, mix(face, INK, 0.5));
      block(s, p, out - 1 + lift, out + 2.4 + lift, 2.4, face);
      block(s, p, out + 1.6 + lift, out + 2.4 + lift, 2, mix(face, "#ffffff", 0.35));
    }
  });
  // 앞머리에 얹혀 정체를 가리는 감투와 빨간 헝겊
  const hat = new Sprite();
  hat.rect(20, -76, 17, 3, inner);
  hat.rect(23, -75, 11, 1, core);
  hat.part("#17162a", (m, c) => {
    m.poly([[18, -77], [17, -97], [28, -98], [29, -90], [39, -89], [40, -77]], c);
    m.rect(14, -79, 30, 3, c);
  }, { side: 3, light: 0.22 });
  for (let y = -95; y < -80; y += 3) for (let x = 20 + ((y + 95) % 2); x < 38; x += 3) if (y > -88 || x < 28) hat.dot(x, y, "#2e2d4a");
  hat.rect(31, -87, 6, 6, "#c8383c");
  hat.rect(31, -87, 6, 1, "#f07060");
  for (const [x, y] of [[30, -85], [37, -83], [33, -80]]) hat.dot(x, y, "#f0d0b0");
  s.add(hat, hx, hy);
  s.rim(RIM, 0.75);
  // 뱉어 내는 자판
  for (const [x, y, n] of loose ? [[40, -62, 5], [48, -56, 5], [52, -65, 4], [57, -52, 4]] : []) {
    s.rect(x, y, n, n, "#4d5480");
    s.rect(x, y, n, 1, "#a8b4d4");
  }
  s.glow(29 + hx, -73 + hy, 26, 16, outer, 0.6);
  return s;
}

// 눈금. 거미처럼 선 저울. 접시 하나로 동전을 움켜쥐고, 다른 접시는 먹물 추로 짓누릅니다.
export function nungeum({ tilt = 1, sink = 0, step = 0, loose = true } = {}) {
  const s = new Sprite();
  if (loose) puddle(s, -26, 28);
  // 무쇠 다리
  for (const [knee, foot, c] of [[[-10, -22], [-14, -1], "#2c3048"], [[11, -22], [15, -1], "#2c3048"], [[-19, -26], [-27, -1], "#424a66"], [[20, -26], [28, -1], "#4e5876"]]) {
    // 걸을 때는 안쪽 다리와 바깥쪽 다리가 엇갈립니다.
    const stride = step * (c === "#2c3048" ? 1 : -1);
    foot[0] += stride * 5;
    foot[1] -= Math.max(0, stride * Math.sign(foot[0])) * 4;
    knee[1] += sink * 0.6;
    s.stroke([[0, -17 + sink], knee, [(knee[0] + foot[0]) / 2 + Math.sign(foot[0]) * 3, -13], foot], 4, 2, c);
    s.rect(foot[0] - 1, foot[1] - 1, 4, 2, c);
  }
  const legs = s.dots;
  s.dots = new Map();
  const [left, right] = [16 * (1 - tilt), 16 * (tilt - 1)];
  // 기둥과 저울대
  s.part("#8a6a3c", (m, c) => {
    m.poly([[-3, -70], [3, -70], [5, -40], [8, -15], [-8, -15], [-5, -40]], c);
    m.disc(0, -76, 3, 3, c);
  }, { side: 2, light: 0.45 });
  s.part("#c0903f", (m, c) => m.stroke([[-34, -68 - 16 * tilt], [-18, -68 - 7 * tilt], [0, -68], [18, -68 + 5 * tilt], [34, -68 + 16 * tilt]], 4, 4, c), { side: 0, light: 0.4 });
  s.disc(0, -68, 3, 3, "#4a3420");
  s.disc(0, -68, 1, 1, inner);
  // 눈금판. 바늘은 언제나 끝까지 넘어가 있습니다.
  s.part("#8a6a3c", (m, c) => m.disc(0, -38, 14, 14, c), { side: 4, light: 0.5 });
  s.disc(0, -38, 11, 11, "#0e1830");
  s.disc(0, -38, 10, 10, "#17305a");
  s.disc(0, -36, 6, 6, "#225a9c");
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    for (const r of i % 5 ? [9] : [9, 8, 7]) s.dot(Math.cos(a) * r, -38 + Math.sin(a) * r, i % 5 ? "#7fb0d8" : "#e0f0ff");
  }
  s.stroke([[-2, -39], [8, -34]], 2, 1, "#f04848");
  s.disc(0, -38, 1, 1, core);
  crack(s, [[-7, -46], [-3, -42], [-6, -37], [-3, -32]]);
  // 접시와 쇠사슬
  for (const [x, y, sway, len] of [[-34, -82 + left, -3, 24], [34, -50 + right, 3, 25]]) {
    for (const side of [-1, 0, 1])
      curve([[x, y], [x + side * 5 + sway, y + len / 2], [x + side * 10 + sway, y + len]], 20).forEach((p, i) => i % 3 && s.dot(p.x, p.y, side ? "#a8b4c8" : "#66708c"));
    s.part("#b8893c", (m, c) => m.poly([[x + sway - 14, y + len], [x + sway + 14, y + len], [x + sway + 8, y + len + 6], [x + sway - 8, y + len + 6]], c), { side: 3, light: 0.4 });
    s.rect(x + sway - 14, y + len, 29, 1, "#ffe0a0");
  }
  for (const [x, y] of [[-47, -60], [-41, -60], [-35, -60], [-29, -60], [-44, -62], [-38, -62], [-32, -62], [-41, -64], [-35, -64], [-38, -66]]) {
    s.rect(x, y + left, 5, 2, "#f0b83c");
    s.rect(x + 1, y + left, 3, 1, "#fff0b0");
  }
  s.part("#15142a", (m, c) => {
    m.poly([[28, -26 + right], [31, -39 + right], [43, -39 + right], [46, -26 + right]], c);
    m.rect(34, -42 + right, 6, 3, c);
  }, { side: 2, light: 0.35 });
  // 몸통을 다리 위에 얹습니다.
  const body = s.dots;
  s.dots = legs;
  s.add({ dots: body }, 0, sink);
  s.rim(RIM, 0.7);
  for (const [x, y, n] of loose ? [[30, -19, 8], [38, -19, 14], [43, -20, 6], [-5, -15, 7]] : []) drip(s, x, y, n);
  for (const [x, y] of !loose ? [] : [[-52, -52], [-46, -46], [-50, -39]]) s.rect(x, y, 3, 2, "#f0b83c");
  s.glow(0, -38 + sink, 24, 24, outer, 0.55);
  return s;
}

// 쿵쿵. 자루를 용수철처럼 구부려 뛰는 망치. 부러진 자루 끝이 바닥을 움켜쥡니다.
// shaft는 자루의 휘어짐, head는 쇠머리의 자리, turn은 쇠머리의 기울기입니다.
export const SHAFT = [[-7, -8], [-19, -26], [-17, -48], [0, -72]];
export function kungkung({ shaft = SHAFT, head: [hx, hy] = [6, -84], turn: [cos, sin] = [0.96, 0.27], loose = true } = {}) {
  const s = new Sprite();
  if (loose) puddle(s, -34, 26);
  const [middle, usual] = [shaft, SHAFT].map((points) => curve(points, 10)[5]);
  const [mx, my] = [middle.x - usual.x, middle.y - usual.y].map(Math.round);
  // 갈라져 발이 된 자루 끝
  for (const [x, w] of [[-29, 4], [-20, 5], [-8, 5], [4, 5], [14, 4]]) s.stroke([[-8, -14], [(x - 8) / 2 - 1, -9], [x, -1]], w + 2, 2, x < -10 ? "#6a4630" : "#8f6038");
  s.part("#9a683c", (m, c) => m.stroke(shaft, 14, 12, c), { side: 4, light: 0.25 });
  for (const k of [-2, 2]) s.stroke(shaft.map(([x, y]) => [x + k, y]), 1, 1, "#6a4630");
  // 벽을 친 만큼 감아 놓은 때 묻은 천
  for (const [x, y] of [[-24 + mx, -40 + my], [-23 + mx, -34 + my], [-22 + mx, -28 + my]]) {
    s.part("#8a8494", (m, c) => m.poly([[x, y], [x + 15, y - 2], [x + 15, y + 3], [x, y + 5]], c), { side: 3 });
  }
  s.stroke([[-22, -36], [-31, -33], [-35, -25], [-42, -24]].map(([x, y]) => [x + mx, y + my]), 3, 1, "#6a6478");
  // 앞으로 쏠린 쇠머리
  const tilt = (x, y) => [hx + x * cos - y * sin, hy + x * sin + y * cos];
  const face = (points) => points.map(([x, y]) => tilt(x, y));
  s.part("#58637e", (m, c) => {
    m.poly(face([[-24, -13], [24, -13], [24, 13], [-24, 13]]), c);
  }, { side: 6, light: 0.4 });
  s.part("#6c7a96", (m, c) => m.poly(face([[-34, -18], [-22, -18], [-22, 18], [-34, 18]]), c), { side: 3, light: 0.4 });
  s.part("#8492ac", (m, c) => m.poly(face([[22, -18], [33, -18], [33, 18], [22, 18]]), c), { side: 2, light: 0.55 });
  s.poly(face([[-9, -15], [7, -15], [7, -12], [-9, -12]]), "#b8804a");
  crack(s, face([[-17, -8], [-9, -3], [-13, 3], [-3, 8], [-6, 13]]));
  crack(s, face([[17, -9], [9, -4], [14, 2], [6, 9]]));
  crack(s, face([[-9, -3], [0, -7], [9, -4]]));
  // 떨어지지 않은 벽돌 조각
  if (loose) s.part("#a05848", (m, c) => m.poly(face([[33, -9], [40, -7], [39, 5], [33, 7]]), c), { side: 1 });
  s.rim(RIM, 0.8);
  for (const [x, y, w, h] of loose ? [[48, -66, 5, 4], [53, -78, 4, 3], [45, -52, 4, 4], [56, -58, 3, 3], [51, -42, 3, 2]] : []) {
    s.rect(x, y, w, h, "#8a5048");
    s.rect(x, y, w, 1, "#d8907c");
  }
  s.glow(hx - 2, hy, 40, 30, outer, 0.5);
  return s;
}

// 뚝딱. 꼬인 전화선을 코브라처럼 세운 전화기. 수화기에서 달콤한 거짓말이 흘러나옵니다.
function ttukttak() {
  const s = new Sprite();
  puddle(s, -26, 28);
  // 뒤로 돌아 올라가는 꼬인 선
  const cord = curve([[-18, -8], [-33, -10], [-37, -30], [-24, -45], [-12, -56], [-9, -70]], 34);
  cord.forEach((p, i) => block(s, p, -3, 3, 1.3, i % 2 ? "#4a3474" : "#a078d8"));
  // 몸체
  for (const x of [-19, 14]) s.part("#c8923c", (m, c) => m.poly([[x, -5], [x + 6, -5], [x + 8, 0], [x - 2, 0]], c), { side: 1, light: 0.4 });
  s.part("#5a3488", (m, c) => m.poly([[-13, -31], [13, -31], [18, -20], [25, -4], [-25, -4], [-18, -20]], c), { side: 6, light: 0.35 });
  s.rect(-25, -5, 51, 2, "#e0a83c");
  s.rect(-12, -31, 25, 1, "#e0a83c");
  // 비어 있는 받침
  for (const x of [-14, 9]) s.part("#c8923c", (m, c) => m.poly([[x, -31], [x + 5, -31], [x + 6, -38], [x + 4, -38], [x + 3, -34], [x + 1, -34], [x, -38], [x - 1, -38]], c), { side: 1, light: 0.4 });
  // 다이얼. 구멍마다 푸른 불이 비칩니다.
  s.part("#e0a83c", (m, c) => m.disc(1, -17, 11, 11, c), { side: 3, light: 0.5 });
  s.disc(1, -17, 8, 8, "#2a1848");
  for (let i = 0; i < 9; i++) {
    const a = 0.5 + (i / 10) * Math.PI * 2;
    s.rect(Math.round(1 + Math.cos(a) * 6), Math.round(-17 + Math.sin(a) * 6), 2, 2, i % 3 ? inner : core);
  }
  s.disc(1, -17, 2, 2, "#e0a83c");
  // 먹이를 노리듯 고개를 숙인 수화기
  const back = [[-14, -76], [-2, -90], [16, -88], [28, -72]];
  s.part("#6a3f9e", (m, c) => m.stroke(back, 8, 8, c), { side: 2, light: 0.4 });
  s.part("#5a3488", (m, c) => {
    m.poly([[-20, -80], [-8, -76], [-5, -66], [-9, -62], [-21, -66], [-23, -72]], c);
    m.poly([[22, -80], [34, -77], [38, -66], [35, -61], [20, -64], [19, -72]], c);
  }, { side: 2, light: 0.4 });
  s.stroke([[-21, -65], [-9, -61]], 2, 2, "#e0a83c");
  s.stroke([[20, -63], [35, -60]], 2, 2, "#e0a83c");
  s.rect(22, -61, 12, 2, inner);
  s.rect(25, -61, 6, 1, core);
  s.rim(RIM, 0.75);
  // 쏟아지는 불빛과 금화
  for (const [x, len] of [[23, 9], [27, 15], [31, 11]]) for (let i = 2; i < len; i += 2) s.dot(x + (i % 4 ? 0 : 1), -59 + i, i < 7 ? core : inner);
  for (const [x, y, r] of [[37, -45, 3], [30, -34, 3], [40, -26, 3]]) {
    s.disc(x, y, r, r, "#f0b83c");
    s.disc(x, y, 1, 2, "#fff0b0");
  }
  for (const [x, y] of [[29, -2], [35, -2], [41, -2], [32, -4], [38, -4], [35, -6]]) {
    s.rect(x, y, 6, 2, "#f0b83c");
    s.rect(x + 1, y, 3, 1, "#fff0b0");
  }
  for (const [x, y] of [[45, -38], [24, -44], [46, -14]]) {
    s.rect(x - 1, y, 3, 1, "#fff0b0");
    s.rect(x, y - 1, 1, 3, "#fff0b0");
  }
  s.glow(28, -58, 22, 24, outer, 0.6);
  s.glow(1, -17, 18, 18, outer, 0.4);
  s.glow(36, -8, 18, 18, "#ffc040", 0.4);
  return s;
}

// 그믐대감. 스스로 선 거대한 붓. 붓털은 바닥으로 번지고, 먹물 줄기가 거짓 고발장을 써 내려갑니다.
function daegam() {
  const s = new Sprite();
  const body = "#15142c";
  for (let x = -70; x <= 74; x++) {
    const wave = Math.sin(x * 0.31) * 1.2 + Math.sin(x * 0.13 + 1) * 1.6;
    const h = Math.max(0, 5 - Math.abs(x) / 16 + wave * 0.6);
    for (let y = 0; y < h; y++) s.dot(x, y - Math.floor(h / 2) + 1, INK);
  }
  // 먹물 줄기. 끝은 작은 붓처럼 뾰족합니다.
  for (const [points, from] of [
    [[[-16, -34], [-42, -30], [-56, -50], [-46, -72], [-58, -88]], 8],
    [[[18, -38], [44, -36], [58, -58], [47, -80], [62, -100]], 9],
  ]) s.part(body, (m, c) => m.stroke(points, from, 1, c), { side: 2, light: 0.14 });
  // 붓털
  const outline = [[-10, -90], [-20, -76], [-27, -58], [-26, -40], [-20, -24], [-26, -10], [-44, 0], [48, 0], [30, -10], [22, -24], [28, -40], [30, -58], [23, -76], [12, -90]];
  s.part(body, (m, c) => m.poly(outline, c), { side: 7, light: 0.12 });
  for (let i = -8; i <= 8; i++) {
    const spread = i * 3.1 + 1;
    s.stroke([[1 + i * 1.1, -88], [spread, -58], [i * 2.4 + 1, -28], [i * 4.4 + 2, -2]], 1, 1, i % 3 === 0 ? "#3c4068" : i % 2 ? "#0b0a18" : "#24264a");
  }
  // 붓털 사이로 새는 불
  for (const [x, y0, y1] of [[-9, -66, -36], [1, -74, -26], [11, -64, -38]]) {
    s.stroke([[x, y0], [x + 1, (y0 + y1) / 2], [x - 1, y1]], 3, 2, outer);
    s.stroke([[x, y0 + 5], [x + 1, (y0 + y1) / 2], [x, y1 + 5]], 2, 1, inner);
    s.stroke([[x, (y0 + y1) / 2 - 5], [x + 1, (y0 + y1) / 2 + 5]], 1, 1, core);
  }
  // 옻칠한 붓대
  const shaft = [[1, -102], [4, -122], [2, -142], [-6, -160]];
  s.part("#1c1a36", (m, c) => m.stroke(shaft, 13, 10, c), { side: 3, light: 0.4 });
  const along = curve(shaft, 90);
  for (const at of [10, 13, 46, 74, 77]) block(s, along[at], -5, 5, 1, "#4a80c8");
  crack(s, [[5, -132], [1, -127], [5, -121], [2, -115]]);
  // 붓대를 물고 있는 물부리
  s.part("#4a5478", (m, c) => m.poly([[-7, -104], [9, -104], [15, -90], [13, -87], [-11, -87], [-13, -90]], c), { side: 4, light: 0.45 });
  s.rect(-12, -90, 27, 1, "#a8b8d8");
  // 붓걸이 끈
  s.part("#4a5478", (m, c) => m.disc(-7, -162, 5, 4, c), { side: 1, light: 0.5 });
  s.stroke([[-8, -165], [-16, -176], [-26, -170], [-22, -158], [-30, -146], [-27, -134]], 2, 2, "#2f5a9c");
  s.part("#4a80c8", (m, c) => m.poly([[-29, -135], [-25, -135], [-22, -122], [-32, -122]], c), { side: 2 });
  s.rim(RIM);
  for (const [x, y, n] of [[-55, -46, 9], [-48, -30, 6], [56, -54, 11], [46, -34, 7]]) drip(s, x, y, n);
  s.glow(1, -50, 32, 40, outer, 0.55);
  s.glow(3, -124, 14, 18, outer, 0.4);
  return s;
}

export const bad = [
  { id: "gamtu", name: "감투", from: "악성 댓글을 쓰던 키보드", draw: () => gamtu() },
  { id: "nungeum", name: "눈금", from: "무게를 속이던 저울", draw: () => nungeum() },
  { id: "kungkung", name: "쿵쿵", from: "벽을 치던 망치", draw: () => kungkung() },
  { id: "ttukttak", name: "뚝딱", from: "사기 전화를 걸던 전화기", draw: ttukttak },
];
export const boss = { id: "daegam", name: "그믐대감", from: "거짓 고발장을 쓴 붓", draw: daegam };

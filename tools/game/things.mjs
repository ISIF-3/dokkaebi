// 게임에만 쓰는 작은 그림들. 적, 버려진 도깨비, 등불, 기억 조각, 단추 그림.
import { gamtu, kungkung, nungeum, RIM, SHAFT } from "../dokkaebi/bad.mjs";
import { good } from "../dokkaebi/good.mjs";
import { FIRE, Sprite } from "../dokkaebi/sprite.mjs";

// 먹물 방울. wide가 커지면 납작해집니다.
function blob(wide, tall, wink) {
  const s = new Sprite();
  s.part("#1c1a36", (m, c) => {
    for (let y = 0; y < tall; y++) {
      const t = y / tall;
      const half = Math.round(wide * Math.sqrt(1 - t * t) * (0.92 + 0.08 * Math.sin(y)));
      m.rect(-half, -1 - y, half * 2 + 1, 1, c);
    }
    m.rect(-wide - 2, -2, wide * 2 + 5, 2, c);
  }, { side: 2, light: 0.2 });
  const { outer, inner, core } = FIRE.bad;
  const y = -Math.round(tall * 0.5);
  s.disc(1, y, 3, wink ? 2 : 3, outer);
  s.disc(2, y, 2, wink ? 1 : 2, inner);
  s.rect(2, y, 1, 1, core);
  s.glow(1, y, 15, 14, outer, 0.5);
  return s.rim(RIM, 0.8);
}

// 떠다니는 불. 네 장이 이어지며 일렁입니다.
function flame(kind, i) {
  const { outer, inner, core } = FIRE[kind];
  const s = new Sprite();
  const sway = [0, 1, 0, -1][i];
  const tip = [-15, -17, -16, -14][i];
  s.poly([[-5, -3], [-6, -7], [-3, -11], [sway * 2, tip], [3, -10], [6, -6], [5, -2], [2, 1], [-2, 1]], outer);
  s.poly([[-3, -3], [-3, -6], [sway, -11], [3, -6], [3, -2], [0, 0]], inner);
  s.disc(0, -3, 1, 2, core);
  s.dot(sway * 3 + 1, tip - 3, outer);
  s.dot(-sway * 2 - 3, tip + 2, inner);
  s.glow(0, -5, 26, 26, outer, 0.6);
  return s;
}

// 정화된 도구. 푸른 불과 차가운 빛을 따뜻한 색으로 바꾸고 먹물을 지웁니다.
function warm(sprite) {
  for (const [id, [r, g, b]] of sprite.dots) if (b > r) sprite.dots.set(id, [b, g * 0.92 + r * 0.08, r]);
  sprite.glows = sprite.glows.map(([x, y, rx, ry, , strength]) => [x, y, rx, ry, FIRE.good.outer, strength]);
  return sprite;
}

// 이름 없는 말을 담은 말풍선. sharp가 커지면 가시가 돋습니다.
function word(sharp, line) {
  const s = new Sprite();
  s.part("#26345c", (m, c) => {
    m.disc(0, -13, 14, 8, c);
    m.poly([[-8, -7], [-2, -6], [-10, 0]], c);
    for (let i = 0; i < 10 && sharp; i++) {
      const a = (i / 10) * Math.PI * 2;
      const [x, y] = [Math.cos(a), Math.sin(a)];
      m.poly([[x * 12 - y * 3, -13 + y * 7 + x * 3], [x * 12 + y * 3, -13 + y * 7 - x * 3], [x * (15 + sharp), -13 + y * (9 + sharp)]], c);
    }
  }, { side: 3, light: 0.25 });
  // 글씨 대신 날카롭게 긁은 자국
  const { inner, core, outer } = FIRE.bad;
  const marks = [[[-8, -14], [-5, -17], [-2, -12], [1, -17], [4, -12], [8, -16]], [[-8, -15], [-4, -12], [-1, -17], [2, -12], [5, -16], [8, -13]]][line];
  for (let i = 0; i + 1 < marks.length; i++) s.stroke([marks[i], marks[i + 1]], 2, 1, i % 2 ? inner : core);
  s.glow(0, -13, 22, 18, outer, 0.45);
  return s.rim(RIM, 0.8);
}

// 살아 움직이는 저울추
function iron(blink) {
  const s = new Sprite();
  s.part("#23253f", (m, c) => {
    m.poly([[-13, -1], [-10, -16], [10, -16], [13, -1]], c);
    m.rect(-3, -19, 7, 4, c);
    m.disc(0, -22, 5, 4, c);
  }, { side: 3, light: 0.3 });
  s.erase(-2, -23, 5, 3);
  s.rect(-10, -15, 20, 1, "#5a6a90");
  const { outer, inner, core } = FIRE.bad;
  s.disc(2, -8, 4, blink ? 1 : 3, outer);
  s.disc(3, -8, 2, blink ? 0 : 2, inner);
  s.dot(3, -8, core);
  s.glow(2, -8, 18, 15, outer, 0.45);
  return s.rim(RIM, 0.8);
}

// 벽에 붙은 인터폰
function bell(loud) {
  const s = new Sprite();
  s.part("#59627e", (m, c) => m.rect(-8, -25, 17, 25, c), { side: 2, light: 0.35 });
  s.rect(-5, -22, 11, 8, "#0c1024");
  const { outer, inner, core } = FIRE.bad;
  s.disc(0, -18, loud ? 4 : 3, 2, loud ? inner : outer);
  s.rect(0, -18, 1, 1, core);
  for (let y = -11; y < -5; y += 2) for (let x = -4; x < 6; x += 2) s.dot(x, y, "#1a2038");
  s.rect(3, -4, 3, 2, loud ? "#f0485a" : "#8a3a48");
  // 넘쳐흐르는 먹물
  for (const [x, n] of [[-6, 5], [-2, 3], [5, 7]]) s.rect(x, -1, 2, n, "#14122a");
  s.glow(0, -16, 18, 16, outer, loud ? 0.6 : 0.3);
  return s.rim(RIM, 0.7);
}

// 1장의 보스. 먹물에 엉겨 붙은 살림 더미입니다. lean은 앞으로 쏠린 정도입니다.
function heap({ wide, tall, lean }) {
  const s = new Sprite();
  const at = (u, v) => [Math.round(u * wide * (1 - v * 0.35) + lean * v), Math.round(-v * tall)];
  // 뒤쪽에 솟은 살림: 의자, 액자, 스탠드
  const [cx, cy] = at(-0.62, 0.82);
  for (const dx of [0, 13]) s.rect(cx + dx, cy - 18, 3, 26, "#6a4a40");
  for (const dy of [-16, -10]) s.rect(cx, cy + dy, 16, 3, "#8a6250");
  const [lx, ly] = at(0.35, 0.95);
  s.stroke([[lx, ly + 8], [lx + 2, ly - 12], [lx + 9, ly - 18]], 2, 2, "#8a94b0");
  s.part("#a8894c", (m, c) => m.poly([[lx + 4, ly - 21], [lx + 15, ly - 17], [lx + 17, ly - 9], [lx + 4, ly - 13]], c), { side: 2, light: 0.4 });
  // 먹물 덩어리
  s.part("#1b1935", (m, c) => {
    for (let y = 0; y < tall; y++) {
      const t = y / tall;
      const half = wide * Math.sqrt(1 - t ** 2.6) * (0.94 + 0.05 * Math.sin(y * 0.5));
      m.rect(Math.round(lean * t - half), -1 - y, Math.round(half * 2), 1, c);
    }
    m.rect(-wide - 6, -3, wide * 2 + 12, 3, c);
  }, { side: 4, light: 0.2 });
  // 반쯤 잠긴 서랍장, 라디오, 시계
  const [dx, dy] = at(-0.6, 0.36);
  s.part("#6a4636", (m, c) => m.poly([[dx - 9, dy - 9], [dx + 11, dy - 12], [dx + 13, dy + 6], [dx - 7, dy + 9]], c), { side: 2, light: 0.3 });
  s.stroke([[dx - 7, dy], [dx + 11, dy - 3]], 1, 1, "#2f1e22");
  s.rect(dx + 1, dy - 7, 3, 2, "#d8b060");
  s.rect(dx + 2, dy + 2, 3, 2, "#d8b060");
  const [kx, ky] = at(0.62, 0.34);
  s.disc(kx, ky, 8, 8, "#8a7a68");
  s.disc(kx, ky, 6, 6, "#d8d0bc");
  s.stroke([[kx, ky], [kx, ky - 4]], 1, 1, "#2a2030");
  s.stroke([[kx, ky], [kx + 3, ky + 2]], 1, 1, "#2a2030");
  // 틈새로 새어 나오는 두 불. 서로 다른 높이에서 흔들립니다.
  const { outer, inner, core } = FIRE.bad;
  for (const [u, v, r] of [[-0.08, 0.62, 5], [0.34, 0.68, 4]]) {
    const [x, y] = at(u, v);
    s.disc(x, y, r, Math.max(2, r - 1), outer);
    s.disc(x + 1, y, r - 2, Math.max(1, r - 2), inner);
    s.rect(x + 1, y, 2, 1, core);
    s.glow(x, y, 26, 22, outer, 0.45);
  }
  return s.rim(RIM, 0.75);
}

// 버려져 잠들어 가는 도깨비들. 불빛이 희미합니다.
const orange = FIRE.good;
function radio() {
  const s = new Sprite();
  s.stroke([[8, -20], [18, -40]], 1, 1, "#c8ccd8");
  s.part("#a0563c", (m, c) => m.rect(-17, -21, 35, 20, c), { side: 3, light: 0.35 });
  for (let y = -17; y < -5; y += 2) for (let x = -13; x < 0; x += 2) s.dot(x, y, "#4a2426");
  s.rect(3, -17, 12, 5, orange.outer);
  s.rect(4, -16, 10, 2, orange.core);
  s.disc(9, -7, 3, 3, "#e8d0a0");
  s.glow(8, -14, 20, 16, orange.outer, 0.35);
  return s.rim("#ffcf8a", 0.6);
}
function sewing() {
  const s = new Sprite();
  s.part("#6a4636", (m, c) => m.rect(-22, -10, 45, 9, c), { side: 3, light: 0.3 });
  s.part("#23253a", (m, c) => {
    m.rect(8, -34, 10, 25, c);
    m.rect(-16, -36, 32, 9, c);
    m.rect(-17, -30, 8, 13, c);
  }, { side: 2, light: 0.35 });
  s.rect(-14, -17, 1, 7, "#e4e8ee");
  s.disc(20, -26, 5, 5, "#c89a50");
  s.disc(20, -26, 3, 3, "#3a2a30");
  s.rect(-2, -41, 5, 5, "#e0404c");
  for (const x of [-8, -4, 0, 4]) s.dot(x, -32, "#e8c878");
  s.disc(12, -21, 2, 2, orange.inner);
  s.glow(12, -21, 18, 16, orange.outer, 0.35);
  return s.rim("#ffcf8a", 0.6);
}
function bowl() {
  const s = new Sprite();
  s.part("#c8983c", (m, c) => {
    for (let y = 0; y < 13; y++) m.rect(-Math.round(7 + y * 0.85), -2 - y, Math.round(7 + y * 0.85) * 2 + 1, 1, c);
    m.rect(-7, -2, 15, 2, c);
  }, { side: 4, light: 0.5 });
  s.disc(0, -15, 17, 3, "#7a4c24");
  s.disc(0, -15, 13, 2, orange.outer);
  s.rect(-6, -16, 9, 1, orange.core);
  s.glow(0, -18, 24, 16, orange.outer, 0.35);
  return s.rim("#ffe0a0", 0.6);
}

// 실타래 등불. 켜지면 빨간 실 사이로 불이 비칩니다.
function spool(lit) {
  const s = new Sprite();
  s.rect(-1, -14, 3, 14, "#4a3440");
  s.rect(-7, -2, 15, 2, "#5a4048");
  s.part("#8a6248", (m, c) => {
    m.rect(-9, -17, 19, 3, c);
    m.rect(-9, -36, 19, 3, c);
  }, { side: 2, light: 0.35 });
  for (let y = -33; y < -17; y++) s.rect(-7, y, 15, 1, y % 3 === 0 ? (lit ? "#ffb060" : "#4a2434") : lit ? "#e0404c" : "#6a2c3c");
  if (lit) {
    s.disc(0, -25, 4, 5, lit > 1 ? orange.inner : orange.outer);
    s.disc(0, -25, 2, 3, orange.core);
    s.glow(0, -25, 48, 42, orange.outer, 0.6);
  }
  return s;
}

const turn = (angle) => [Math.cos(angle), Math.sin(angle)];
const hammer = {
  idle0: { shaft: SHAFT, head: [6, -84] },
  idle1: { shaft: [[-7, -8], [-20, -26], [-18, -47], [0, -70]], head: [6, -82] },
  crouch: { shaft: [[-7, -8], [-25, -20], [-27, -38], [-10, -54]], head: [-6, -66], turn: turn(-0.3) },
  air: { shaft: [[-4, -10], [-10, -30], [-9, -52], [-2, -76]], head: [2, -88], turn: turn(-0.45) },
  slam: { shaft: [[-14, -8], [-22, -32], [-6, -54], [20, -46]], head: [27, -37], turn: turn(1.25) },
  toss: { shaft: [[-7, -8], [-16, -28], [-8, -50], [14, -68]], head: [22, -76], turn: turn(0.7) },
};

// 두 자세 사이의 그림 네 장. 바로 바뀌지 않고 이 그림들을 거쳐 갑니다.
const TWEENS = 4;
const between = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => between(v, b[i], t)) : a + (b - a) * t);
function tweens(poses, pairs, draw) {
  return pairs.flatMap(([from, to]) =>
    Array.from({ length: TWEENS }, (_, i) => {
      const u = (i + 1) / (TWEENS + 1);
      const t = u * u * (3 - 2 * u);
      const mixed = Object.fromEntries(Object.keys(poses[from]).map((key) => [key, between(poses[from][key], poses[to][key], t)]));
      return [`${from}_${to}_${i}`, draw(mixed)];
    }),
  );
}

function icon(draw) {
  const s = new Sprite();
  draw(s);
  return s;
}
const needle = (s, x0, y0, x1, y1) => {
  s.stroke([[x0, y0], [x1, y1]], 2, 1, "#e4e8ee");
  s.disc(x0, y0, 2, 2, "#a8b0c4");
  s.erase(x0, y0);
};
function cotton(s, x, y, shade = "#c8bcc8", light = "#fff6ea") {
  for (const [dx, dy, r] of [[-3, 1, 3], [3, 1, 3], [0, -2, 4], [0, 2, 3]]) s.disc(x + dx, y + dy, r, r, shade);
  for (const [dx, dy, r] of [[-2, 0, 2], [3, 0, 2], [1, -3, 3]]) s.disc(x + dx, y + dy, r, r, light);
}

export function thingFrames() {
  const frames = {};
  [[9, 11], [10, 10], [11, 8], [10, 10]].forEach(([w, h], i) => (frames[`blob${i}`] = blob(w, h, i === 2)));
  frames.blob_jump = blob(7, 15, false);
  for (let i = 0; i < 4; i++) {
    frames[`wisp${i}`] = flame("bad", i);
    frames[`soul${i}`] = flame("good", i);
  }
  const sway = [[0, 0], [3, 2], [5, 5], [2, 3]];
  sway.forEach((head, i) => (frames[`gamtu_idle${i}`] = gamtu({ head, loose: false })));
  frames.gamtu_rear = gamtu({ head: [-16, -4], loose: false });
  frames.gamtu_spit = gamtu({ head: [16, 14], loose: false });
  frames.gamtu_low = gamtu({ head: [10, 36], loose: false });
  sway.forEach((head, i) => (frames[`gamtu_good${i}`] = warm(gamtu({ head, loose: false }))));
  for (const [name, options] of Object.entries(hammer)) frames[`kungkung_${name}`] = kungkung({ ...options, loose: false });
  frames.kungkung_good0 = warm(kungkung({ loose: false }));
  frames.kungkung_good1 = warm(kungkung({ ...hammer.idle1, loose: false }));
  for (const pose of Object.values(hammer)) pose.turn ??= [0.96, 0.27];
  for (const [name, sprite] of tweens(hammer, [["idle0", "crouch"], ["crouch", "air"], ["air", "slam"], ["slam", "idle0"], ["crouch", "toss"], ["toss", "idle0"]], (p) => kungkung({ ...p, loose: false }))) frames[`kungkung_${name}`] = sprite;
  const heads = { idle0: { head: [0, 0] }, rear: { head: [-16, -4] }, spit: { head: [16, 14] }, low: { head: [10, 36] } };
  for (const [name, sprite] of tweens(heads, [["idle0", "rear"], ["rear", "spit"], ["spit", "idle0"], ["rear", "low"], ["low", "idle0"]], (p) => gamtu({ ...p, loose: false }))) frames[`gamtu_${name}`] = sprite;
  for (const d of good) frames[d.id] = d.draw();

  frames.word0 = word(1, 0);
  frames.word1 = word(1, 1);
  frames.word2 = word(4, 1);
  frames.word_dash = word(7, 0);
  frames.iron0 = iron(false);
  frames.iron1 = iron(true);
  frames.bell0 = bell(false);
  frames.bell1 = bell(true);

  const heaps = { idle0: { wide: 40, tall: 48, lean: 0 }, idle1: { wide: 42, tall: 45, lean: 2 }, tall: { wide: 33, tall: 60, lean: -4 }, lean: { wide: 40, tall: 46, lean: 16 }, flat: { wide: 50, tall: 32, lean: 0 } };
  for (const [name, pose] of Object.entries(heaps)) frames[`heap_${name}`] = heap(pose);
  for (const [name, sprite] of tweens(heaps, [["idle0", "tall"], ["tall", "flat"], ["flat", "idle0"], ["tall", "lean"], ["lean", "idle0"]], heap)) frames[`heap_${name}`] = sprite;
  frames.heap_good0 = warm(heap(heaps.idle0));
  frames.heap_good1 = warm(heap(heaps.idle1));

  const scales = { idle0: { tilt: 1, sink: 0, step: 0 }, up: { tilt: -1, sink: -1, step: 0 }, slam: { tilt: 1.7, sink: 5, step: 0 }, low: { tilt: 0.5, sink: 9, step: 0 } };
  const weigh = (pose) => nungeum({ ...pose, loose: false });
  [1, 0.8, 0.65, 0.85].forEach((tilt, i) => (frames[`nungeum_idle${i}`] = weigh({ tilt, sink: i % 2 })));
  for (const name of ["up", "slam", "low"]) frames[`nungeum_${name}`] = weigh(scales[name]);
  [0, 1, 0, -1].forEach((step, i) => (frames[`nungeum_run${i}`] = weigh({ tilt: [0.5, 0.2, 0.5, 0.8][i], sink: i % 2 ? 0 : 3, step })));
  for (const [name, sprite] of tweens(scales, [["idle0", "up"], ["up", "slam"], ["slam", "idle0"], ["idle0", "low"]], weigh)) frames[`nungeum_${name}`] = sprite;
  // 정화된 저울은 수평을 되찾고, 손님 쪽으로 아주 조금 기웁니다.
  [0, 0.08, 0.16, 0.08].forEach((tilt, i) => (frames[`nungeum_good${i}`] = warm(weigh({ tilt }))));

  Object.assign(frames, { radio: radio(), sewing: sewing(), bowl: bowl(), spool_off: spool(0), spool0: spool(1), spool1: spool(2) });
  frames.memory = icon((s) => {
    s.part("#e8dcc0", (m, c) => m.poly([[-6, -7], [4, -8], [7, -2], [5, 6], [-2, 4], [-7, 7]], c), { side: 1, light: 0.4 });
    s.rect(-4, -5, 7, 7, "#6a9cc8");
    s.rect(-2, -2, 3, 4, "#f0a860");
    s.glow(0, 0, 22, 22, "#7ab8f0", 0.6);
  });

  frames.key = icon((s) => {
    s.rect(-4, -4, 8, 8, "#2b3058");
    s.rect(-4, -4, 8, 6, "#6f78a4");
    s.rect(-3, -4, 6, 1, "#c4d0e8");
    s.rect(-1, -2, 2, 2, FIRE.bad.inner);
    s.glow(0, 0, 12, 12, FIRE.bad.outer, 0.4);
  });
  frames.key_good = icon((s) => {
    s.rect(-4, -4, 8, 8, "#7a4632");
    s.rect(-4, -4, 8, 6, "#f0c890");
    s.rect(-3, -4, 6, 1, "#fff4dc");
    s.rect(-1, -2, 2, 2, FIRE.good.outer);
    s.glow(0, 0, 13, 13, FIRE.good.outer, 0.5);
  });
  frames.brick = icon((s) => {
    s.part("#a05848", (m, c) => m.poly([[-6, -4], [5, -5], [6, 3], [-5, 5]], c), { side: 2, light: 0.3 });
    s.rect(-4, 0, 9, 1, "#6a3a38");
  });
  frames.coin = icon((s) => {
    s.disc(0, 0, 4, 4, "#a8762c");
    s.disc(0, -1, 3, 3, "#f0c050");
    s.rect(-1, -1, 2, 2, "#4a2c1c");
    s.dot(-2, -3, "#fff0b0");
  });
  const weight = (body, fire) => icon((s) => {
    s.part(body, (m, c) => {
      m.poly([[-11, 10], [-8, -4], [8, -4], [11, 10]], c);
      m.rect(-2, -7, 5, 4, c);
      m.disc(0, -9, 4, 3, c);
    }, { side: 3, light: 0.35 });
    s.erase(-1, -10, 3, 2);
    s.disc(0, 3, 3, 3, fire.outer);
    s.disc(0, 3, 1, 1, fire.core);
    s.glow(0, 3, 18, 18, fire.outer, 0.5);
  });
  frames.weight = weight("#2c3150", FIRE.bad);
  frames.weight_good = weight("#a8763c", FIRE.good);
  frames.noise = icon((s) => {
    for (const [r, c] of [[4, FIRE.bad.outer], [7, FIRE.bad.inner], [10, FIRE.bad.core]])
      for (let a = -0.8; a <= 0.8; a += 0.08) s.dot(Math.cos(a) * r - 5, Math.sin(a) * r, c);
    s.glow(0, 0, 13, 13, FIRE.bad.outer, 0.4);
  });
  frames.junk0 = icon((s) => {
    s.part("#8a6250", (m, c) => m.rect(-6, -5, 13, 11, c), { side: 2, light: 0.3 });
    s.rect(-1, -1, 3, 2, "#d8b060");
  });
  frames.junk1 = icon((s) => {
    s.disc(0, 0, 6, 6, "#8a7a68");
    s.disc(0, 0, 4, 4, "#d8d0bc");
    s.rect(0, -3, 1, 4, "#2a2030");
  });
  frames.junk2 = icon((s) => {
    s.part("#5a7ca0", (m, c) => m.poly([[-5, -5], [5, -5], [4, 6], [-4, 6]], c), { side: 2, light: 0.4 });
    s.rect(5, -3, 3, 5, "#4a6888");
    s.erase(5, -2, 2, 3);
  });
  frames.ember = icon((s) => {
    s.disc(0, 0, 3, 3, FIRE.bad.outer);
    s.disc(0, 0, 1, 1, FIRE.bad.core);
    s.glow(0, 0, 13, 13, FIRE.bad.outer, 0.5);
  });
  frames.needle = icon((s) => {
    s.rect(-14, -1, 26, 2, "#e4e8ee");
    s.rect(-14, 1, 22, 1, "#7e869c");
    s.rect(12, -1, 4, 1, "#ffffff");
    s.disc(-15, 0, 2, 2, "#c4ccda");
    s.erase(-15, 0);
  });
  frames.puff = icon((s) => cotton(s, 0, 0));
  frames.puff_empty = icon((s) => cotton(s, 0, 0, "#2c2a4a", "#201e3a"));

  frames.skill_q = icon((s) => {
    needle(s, -5, 5, 6, -6);
    for (const [x, y] of [[2, -7], [7, -2], [6, -8]]) s.dot(x, y, "#ffd890");
  });
  frames.skill_w = icon((s) => {
    s.stroke([[-7, 6], [-6, 0], [-1, 2], [-3, 6], [-6, 4]], 1, 1, "#e0404c");
    needle(s, -2, 1, 7, -7);
  });
  frames.skill_e = icon((s) => cotton(s, 0, 1));
  frames.skill_r = icon((s) => {
    const cloth = ["#e08b46", "#d8504c", "#5a8cc8", "#e8c868", "#6aa88a", "#a878b8", "#f0e2c8", "#5a8cc8", "#d8504c"];
    cloth.forEach((c, i) => s.rect(-7 + (i % 3) * 5, -7 + Math.floor(i / 3) * 5, 5, 5, c));
    for (let i = -7; i < 8; i += 2) for (const k of [-2, 3]) {
      s.dot(i, k, "#fff6ea");
      s.dot(k, i, "#fff6ea");
    }
  });
  const spark = (s, dots) => dots.forEach(([x, y]) => s.dot(x, y, "#ffd890"));
  frames.skill_q_up = icon((s) => {
    needle(s, 0, 6, 0, -7);
    s.stroke([[-6, 5], [-7, -1], [-4, -6]], 1, 1, "#a8e4f4");
    s.stroke([[6, 5], [7, -1], [4, -6]], 1, 1, "#a8e4f4");
  });
  frames.skill_q_down = icon((s) => {
    needle(s, 0, -6, 0, 6);
    s.rect(-7, 7, 15, 1, "#a8e4f4");
    spark(s, [[-5, 4], [-7, 2], [5, 4], [7, 2]]);
  });
  frames.skill_w_down = icon((s) => {
    for (const x of [-6, 0, 6]) {
      s.stroke([[x - 2, 0], [x + 2, 5]], 1, 1, "#f0485a");
      s.stroke([[x + 2, 0], [x - 2, 5]], 1, 1, "#f0485a");
    }
    s.rect(-8, 6, 17, 1, "#8a7a80");
    needle(s, -4, -7, 2, -2);
  });
  frames.skill_w_up = icon((s) => {
    for (const [x, y] of [[-6, -6], [1, -2], [-4, 3], [4, 5]]) {
      s.rect(x, y, 5, 5, "#7a4632");
      s.rect(x, y, 5, 4, "#f0c890");
      s.rect(x + 2, y + 1, 1, 1, FIRE.good.outer);
    }
  });
  frames.skill_e_up = icon((s) => {
    s.part("#a8763c", (m, c) => {
      m.poly([[-7, 7], [-5, -2], [5, -2], [7, 7]], c);
      m.disc(0, -5, 3, 3, c);
    }, { side: 1, light: 0.4 });
    s.erase(-1, -6, 3, 2);
    s.rect(-1, 1, 3, 3, FIRE.good.inner);
  });
  frames.skill_e_down = icon((s) => {
    cotton(s, 1, 3);
    s.rect(-2, -7, 2, 5, "#fff6ea");
    s.rect(3, -6, 2, 4, "#fff6ea");
    s.dot(4, 2, "#d42c38");
  });
  frames.item1 = icon((s) => {
    for (let y = 0; y < 7; y++) s.rect(-7 + Math.floor((y * y) / 9), y - 1, 15 - Math.floor((y * y) / 9) * 2, 1, y < 2 ? "#8a7a80" : "#5a4a58");
    s.rect(-7, -3, 15, 2, "#ffc65a");
    s.rect(-3, -3, 3, 1, "#6aa850");
    s.rect(3, -3, 2, 1, "#e0563c");
    for (const [x, y] of [[-3, -5], [-2, -7], [2, -5], [3, -7], [2, -8]]) s.dot(x, y, "#fff0d8");
  });
  frames.item2 = icon((s) => {
    s.stroke([[6, -7], [0, 0]], 2, 2, "#a87844");
    for (let i = -3; i <= 3; i++) s.stroke([[0, 0], [-5 + i * 1.3, 7 - Math.abs(i - 1)]], 1, 1, i % 2 ? "#cf9f5c" : "#7d5232");
    s.rect(-1, -1, 4, 2, "#ffd070");
  });
  frames.item3 = icon((s) => {
    s.stroke([[-6, -7], [-6, -1], [-1, 2], [4, -1], [4, -7]], 2, 2, "#2f8f86");
    s.stroke([[-1, 2], [0, 6], [4, 5]], 2, 2, "#2f8f86");
    s.disc(5, 4, 3, 3, "#dfe8f0");
    s.disc(5, 4, 1, 1, "#ffc65a");
  });
  frames.item4 = icon((s) => {
    s.part("#b8563c", (m, c) => m.rect(-7, -3, 15, 10, c), { side: 1, light: 0.3 });
    s.rect(-7, 0, 15, 1, "#ffd070");
    s.rect(-1, -1, 3, 3, "#ffd070");
    s.disc(-3, -5, 2, 2, "#e0404c");
    s.disc(3, -5, 2, 2, "#5a8cc8");
  });
  return frames;
}

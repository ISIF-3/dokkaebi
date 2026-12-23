// 게임에만 쓰는 작은 그림들. 먹물 방울, 도깨비불, 단추 그림.
import { gamtu, kungkung, RIM, SHAFT } from "../dokkaebi/bad.mjs";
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

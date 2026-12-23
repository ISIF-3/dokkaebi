// 누비의 동작 프레임. 손으로 찍은 v3 도트의 옆모습, 찌르기, 활강을 바탕으로 다리와 귀를 움직입니다.
import { readFileSync } from "node:fs";
import { mix } from "../backgrounds/kit.mjs";
import { Sprite } from "../dokkaebi/sprite.mjs";

const sheet = JSON.parse(readFileSync(new URL("../sprites/01_nubi_simple_v3.json", import.meta.url), "utf8"));
const pose = (name) => sheet.poses.find((p) => p.name === name).art.map((row) => [...row]);

// 밤 화면에서도 잘 보이도록 밤 색에 낮 색을 조금 섞습니다.
const night = Object.fromEntries(Object.entries(sheet.night.palette).map(([k, v]) => [k, mix(v, sheet.palette[k], 0.42)]));
const SIDES = { right: [1, 0], top: [0, -1], left: [-1, 0] };

function paint(grid, anchor, theme) {
  const s = new Sprite();
  const at = (x, y) => (grid[y]?.[x] ?? " ") !== " ";
  grid.forEach((row, y) =>
    row.forEach((key, x) => {
      if (key === " " || key === undefined) return;
      const rim = theme === "night" ? sheet.night.rim : {};
      const edge = Object.keys(SIDES).find((side) => rim[side]?.[key] && !at(x + SIDES[side][0], y + SIDES[side][1]));
      s.dot(x - anchor, y - grid.length, edge ? rim[edge][key] : (theme === "night" ? night : sheet.palette)[key]);
    }),
  );
  return s;
}

const blank = (h, w = 56) => Array.from({ length: h }, () => Array(w).fill(" "));
const PAD = 8;

// 옆모습의 윗몸은 그대로 두고 귀는 ear만큼 뒤로 눕히며, 두 다리는 새로 그립니다.
function side({ bob = 0, ear = 0, back = [0, 0], front = [0, 0] }) {
  const art = pose("옆모습");
  const grid = blank(33);
  const legs = (x, [dx, lift], keys) => {
    const hip = 28 + bob;
    const foot = 32 - lift;
    for (let y = hip; y <= foot; y++) {
      const t = (y - hip) / Math.max(1, foot - hip);
      keys.forEach((key, i) => (grid[y][PAD + x + i + Math.round(dx * t)] = key));
      if (y === foot) grid[y][PAD + x + 3 + Math.round(dx)] = keys[2];
    }
  };
  legs(12, back, ["D", "S", "D"]);
  legs(17, front, ["S", "C", "C"]);
  for (let y = 0; y <= 26; y++) {
    const shift = y < 9 ? -Math.round((9 - y) * ear) : 0;
    art[y].forEach((key, x) => {
      if (key !== " " && grid[y + 2 + bob]) grid[y + 2 + bob][PAD + x + shift] = key;
    });
  }
  return grid;
}

// 몸을 만 솜뭉치. 귀와 목도리가 함께 돕니다.
function ball(angle) {
  const grid = blank(21, 40);
  const [cx, cy] = [20, 11];
  const put = (x, y, key) => grid[Math.round(y)] && (grid[Math.round(y)][Math.round(x)] = key);
  for (const spread of [-0.35, 0.3])
    for (let r = 7; r < 13; r += 0.5)
      for (const w of [-0.12, 0, 0.12]) put(cx + Math.cos(angle + spread + w) * r, cy + Math.sin(angle + spread + w) * r * 0.9, spread < 0 ? "S" : "C");
  for (let y = -9; y <= 9; y++)
    for (let x = -9; x <= 9; x++) if (x * x + y * y <= 84) put(cx + x, cy + y, x * 0.8 - y < -5 ? "S" : "C");
  for (let a = 0; a < 2.4; a += 0.05) {
    put(cx + Math.cos(angle + 2 + a) * 6, cy + Math.sin(angle + 2 + a) * 6, "R");
    put(cx + Math.cos(angle + 2 + a) * 7, cy + Math.sin(angle + 2 + a) * 7, "r");
  }
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(cx + Math.cos(angle + 1.1) * 5 + dx, cy + Math.sin(angle + 1.1) * 5 + dy, "E");
  return grid;
}

function padded(name, dy = 0) {
  const art = pose(name);
  return [...art, ...blank(dy, 1)].map((row) => row);
}

export function nubiFrames(theme) {
  const frames = {};
  const add = (name, grid, anchor) => (frames[`nubi_${name}_${theme}`] = paint(grid, anchor, theme));
  const foot = PAD + 16;
  [0, 0, 1, 1].forEach((bob, i) => add(`idle${i}`, side({ bob: 0, ear: [0, 0.08, 0.16, 0.08][i] }), foot));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const step = (p) => [Math.cos(p) * 5, Math.max(0, Math.round(Math.sin(p) * 3))];
    add(`run${i}`, side({ bob: i % 3 === 1 ? -1 : 0, ear: 0.45 + (i % 3 === 1 ? 0.2 : 0), back: step(a), front: step(a + Math.PI) }), foot);
  }
  add("jump", side({ bob: -1, ear: 0.75, back: [-4, 1], front: [3, 2] }), foot);
  add("fall", side({ bob: -1, ear: -0.12, back: [-3, 0], front: [4, 1] }), foot);
  add("hurt", side({ bob: 0, ear: -0.4, back: [3, 1], front: [6, 2] }), foot);
  for (let i = 0; i < 6; i++) add(`roll${i}`, ball((i / 6) * Math.PI * 2), 20);
  add("stab", padded("바늘 찌르기"), 21);
  add("glide0", padded("활강"), 17);
  const flap = padded("활강");
  add("glide1", [flap[0].map(() => " "), ...flap.slice(0, -1)].map((row, y) => (y < 7 ? row : flap[y])), 17);
  add("front", padded("정면"), 17);
  return frames;
}

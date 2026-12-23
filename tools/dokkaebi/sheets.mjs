// 도깨비들을 한 줄로 세운 소개 그림과, 서울 배경에 세워 본 장면입니다.
import { Canvas, P, drawNubi, mix } from "../backgrounds/kit.mjs";
import { riverNight } from "../backgrounds/river.mjs";
import { rooftopDawn } from "../backgrounds/rooftop.mjs";
import { bad, boss } from "./bad.mjs";
import { good } from "./good.mjs";

const NUBI = { name: "누비", from: "부모님이 사 준 인형" };

function stage(c, ground, [top, middle, low], floor, edge) {
  c.sky(0, ground, [top, middle, low], 9);
  for (let y = ground; y < c.height; y++) c.rect(0, y, c.width, 1, mix(floor, "#07060f", P.clamp((y - ground) / 40)));
  c.rect(0, ground, c.width, 1, edge);
}
function label(c, x, y, { name, from }, color) {
  c.text(name, x - Math.floor(c.textWidth(name, 11) / 2), y, 11, color);
  c.text(from, x - Math.floor(c.textWidth(from, 9) / 2), y + 16, 9, mix(color, "#3a3658", 0.45));
}

function goodSheet() {
  const c = new Canvas(3, 400, 160);
  const ground = 114;
  stage(c, ground, ["#1c1634", "#3a2748", "#6e4452"], "#33202e", "#ffcf8a");
  const spots = [48, 143, 248, 344];
  for (const x of spots) c.glow(x, ground - 24, 56, 60, "#ff9a4a", 0.32);
  drawNubi(c, "정면", 34, ground, { night: false });
  good.forEach((d, i) => d.draw().stamp(c, [140, 250, 336][i], ground));
  [NUBI, ...good].forEach((d, i) => label(c, spots[i], ground + 9, d, "#ffe0b0"));
  return c.toBuffer();
}

function badSheet() {
  const c = new Canvas(5, 480, 190);
  const ground = 144;
  stage(c, ground, ["#10142e", "#24376a", "#4a6ea4"], "#141a34", "#7fb8e8");
  const spots = [62, 176, 300, 418];
  for (const x of spots) c.glow(x, ground - 40, 60, 74, "#5a8cd0", 0.3);
  bad.forEach((d, i) => {
    d.draw().stamp(c, [58, 184, 300, 414][i], ground);
    label(c, spots[i], ground + 9, d, "#cfe6ff");
  });
  return c.toBuffer();
}

function bossSheet() {
  const c = new Canvas(9, 320, 230);
  const ground = 192;
  stage(c, ground, ["#0c0e22", "#1f3060", "#4a70a8"], "#0e1228", "#7fb8e8");
  c.glow(160, 100, 130, 116, "#5a8cd0", 0.4);
  // 대감 곁을 맴도는 거짓 고발장
  for (const [x, y, tilt] of [[88, 72, 1], [40, 44, -1], [226, 62, -1], [274, 96, 1], [28, 118, 1]])
    for (let i = 0; i < 22; i++) {
      const dx = Math.round((i * tilt) / 4 + Math.sin(i * 0.4) * 1.5);
      c.rect(x + dx, y + i, 11, 1, i === 0 || i === 21 ? "#8fa4c4" : "#c4d0dc");
      if (i > 2 && i < 19 && i % 4 !== 2) {
        c.rect(x + dx + 2, y + i, 2, 1, "#1a1c34");
        c.rect(x + dx + 6, y + i, 2, 1, "#1a1c34");
      }
    }
  boss.draw().stamp(c, 160, ground);
  drawNubi(c, "정면", 262, ground);
  label(c, 160, ground + 9, boss, "#cfe6ff");
  return c.toBuffer();
}

function onBackground(scene, draw) {
  const buffer = scene.draw({ nubi: false });
  const c = new Canvas(1);
  for (let i = 0; i < buffer.px.length; i++) {
    const v = buffer.px[i];
    c.data.set([v & 255, (v >> 8) & 255, (v >> 16) & 255], i * 3);
  }
  draw(c);
  return c.toBuffer();
}

function encounter() {
  return onBackground(riverNight, (c) => {
    const ground = 312;
    c.glow(508, 210, 130, 130, "#5a8cd0", 0.34);
    c.glow(300, 280, 200, 60, "#5a8cd0", 0.26);
    boss.draw().stamp(c, 584, ground, -1);
    bad.forEach((d, i) => d.draw().stamp(c, [190, 292, 490, 394][i], ground, -1));
    drawNubi(c, "옆모습", 108, ground);
  });
}

function dawnTogether() {
  return onBackground(rooftopDawn, (c) => {
    const ground = 300;
    [[good[0], 158], [good[1], 243], [good[2], 306]].forEach(([d, x]) => d.draw().stamp(c, x, ground));
    drawNubi(c, "옆모습", 384, ground, { night: false });
  });
}

export const sheets = [
  { name: "dk_good_v2", scale: 5, draw: goodSheet },
  { name: "dk_bad_v2", scale: 4, draw: badSheet },
  { name: "dk_boss_v2", scale: 6, draw: bossSheet },
  { name: "dk_scene_river_v2", scale: 3, draw: encounter },
  { name: "dk_scene_dawn_v2", scale: 3, draw: dawnTogether },
];
export const sprites = [...good, ...bad, boss].map((d) => ({ name: `dk_${d.id}_v2`, scale: 8, draw: () => d.draw().toBuffer() }));

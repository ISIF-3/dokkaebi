// 프로토타입 게임(game/)에 쓰는 그림과 글자를 만듭니다. 게임 코드는 game/js에 있고, 여기서는 만들지 않습니다.
//
//   npm run game
//
// game/art/*.png   배경 겹과 도트 모음(sprites.png)
// game/js/data.js  도트 모음에서 각 그림이 있는 자리와, 게임에 나오는 글자만 뽑은 갈무리 글꼴
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { P, glyphOf } from "./backgrounds/kit.mjs";
import { nubiFrames } from "./game/nubi.mjs";
import { scenery } from "./game/scenery.mjs";
import { thingFrames } from "./game/things.mjs";

const gameDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "game");
const artDir = path.join(gameDir, "art");
mkdirSync(artDir, { recursive: true });

const frames = Object.entries({ ...nubiFrames("night"), ...nubiFrames("day"), ...thingFrames() }).map(([name, sprite]) => {
  const { left, right, top, bottom } = sprite.bounds();
  return { name, sprite, left, top, w: right - left + 1, h: bottom - top + 1 };
});
const WIDE = 1024;
const places = {};
let [x, y, row] = [0, 0, 0];
for (const f of [...frames].sort((a, b) => b.h - a.h)) {
  if (x + f.w > WIDE) [x, y, row] = [0, y + row + 1, 0];
  Object.assign(f, { x, y });
  x += f.w + 1;
  row = Math.max(row, f.h);
}
const atlas = new P.Buf(WIDE, y + row);
for (const f of frames) {
  for (const [id, color] of f.sprite.dots) {
    const [i, j] = id.split(",").map(Number);
    atlas.px[(f.y + j - f.top) * WIDE + f.x + i - f.left] = P.col(color.map((v) => Math.round(P.clamp(v, 0, 255))));
  }
  // 자리: 모음 속 x, y, 너비, 높이, 발밑에서 왼쪽 위까지의 거리, 빛 번짐
  places[f.name] = [f.x, f.y, f.w, f.h, f.left, f.top, f.sprite.glows];
}
P.save(atlas, path.join(artDir, "sprites.png"));
for (const [name, image] of scenery()) P.save(image, path.join(artDir, `${name}.png`));

const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));
const source = readdirSync(path.join(gameDir, "js")).filter((f) => f !== "data.js").map((f) => readFileSync(path.join(gameDir, "js", f), "utf8")).join("");
const letters = [...new Set([...ascii, ...source.match(/[가-힣←→↑↓·×…“”‘’]/g)])].sort();
const font = Object.fromEntries([9, 11, 14].map((size) => [size, Object.fromEntries(letters.map((ch) => [ch, glyphOf(size, ch)]))]));

writeFileSync(
  path.join(gameDir, "js", "data.js"),
  `// tools/game.mjs가 만든 파일입니다. 직접 고치지 않습니다. 글꼴은 갈무리(OFL-1.1)입니다.\nglobalThis.ART = ${JSON.stringify(places)};\nglobalThis.FONT = ${JSON.stringify(font)};\n`,
);
console.log(`그림 ${frames.length}장, 글자 ${letters.length}자를 만들었습니다.`);

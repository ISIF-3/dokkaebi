// sprites/<이름>.json에 글자로 찍어 둔 도트를 pixel에 PNG로 저장합니다. 원본 이미지를 줄이지 않고 한 점씩 직접 그린 그림용입니다.
//
//   npm run draw
//
// palette는 글자마다 쓸 색, poses의 art는 한 글자가 한 점인 그림, lift는 바닥에서 띄우는 높이입니다.
// night를 적으면 같은 그림을 어두운 색으로 칠하고, 빈칸과 맞닿은 가장자리에 rim 색을 넣은 <이름>_night.png도 만듭니다.
// 가장자리는 right, top, left 순서로 먼저 맞는 것을 씁니다.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import P from "./codixel/pixel.cjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const spriteDir = path.join(here, "sprites");
const outDir = path.resolve(here, "..", "pixel");
const hexToPixel = (hex) => P.col([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
const neighbors = { right: [1, 0], top: [0, -1], left: [-1, 0] };

function drawSheet({ poses, gap }, { palette, rim = {} }) {
  const sizes = poses.map(({ art, lift }) => ({ w: Math.max(...art.map((row) => row.length)), h: art.length + lift }));
  const sheet = new P.Buf(
    sizes.reduce((sum, { w }) => sum + w + gap, gap),
    Math.max(...sizes.map(({ h }) => h)) + gap,
  );

  let left = gap;
  poses.forEach(({ name, art, lift }, i) => {
    const top = sheet.h - gap / 2 - lift - art.length;
    const isEmpty = (x, y) => (art[y]?.[x] ?? " ") === " ";
    art.forEach((row, y) =>
      [...row].forEach((key, x) => {
        if (key === " ") return;
        const edge = Object.keys(neighbors).find((side) => {
          const [dx, dy] = neighbors[side];
          return rim[side]?.[key] && isEmpty(x + dx, y + dy);
        });
        const hex = edge ? rim[edge][key] : palette[key];
        if (!hex) throw new Error(`${name}: palette에 없는 글자입니다: ${key}`);
        sheet.px[(top + y) * sheet.w + left + x] = hexToPixel(hex);
      }),
    );
    left += sizes[i].w + gap;
  });
  return sheet;
}

function save(sheet, name) {
  P.save(sheet, path.join(outDir, `${name}.png`));
  P.save(sheet.scaled(8), path.join(outDir, `${name}@8x.png`));
  console.log(`pixel/${name}.png (${sheet.w}x${sheet.h}, ${P.colorCount(sheet).length}색)`);
}

for (const file of readdirSync(spriteDir).filter((f) => f.endsWith(".json"))) {
  const sprite = JSON.parse(readFileSync(path.join(spriteDir, file), "utf8"));
  const name = path.parse(file).name;
  save(drawSheet(sprite, sprite), name);
  if (sprite.night) save(drawSheet(sprite, sprite.night), `${name}_night`);
}

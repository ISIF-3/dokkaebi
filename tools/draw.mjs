// sprites/<이름>.json에 글자로 찍어 둔 도트를 pixel에 PNG로 저장합니다. 원본 이미지를 줄이지 않고 한 점씩 직접 그린 그림용입니다.
//
//   npm run draw
//
// palette는 글자마다 쓸 색, poses의 art는 한 글자가 한 점인 그림, lift는 바닥에서 띄우는 높이입니다.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import P from "./codixel/pixel.cjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const spriteDir = path.join(here, "sprites");
const outDir = path.resolve(here, "..", "pixel");
const hexToPixel = (hex) => P.col([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));

for (const file of readdirSync(spriteDir).filter((f) => f.endsWith(".json"))) {
  const { palette, gap, poses } = JSON.parse(readFileSync(path.join(spriteDir, file), "utf8"));
  const sizes = poses.map(({ art, lift }) => ({ w: Math.max(...art.map((row) => row.length)), h: art.length + lift }));
  const sheet = new P.Buf(
    sizes.reduce((sum, { w }) => sum + w + gap, gap),
    Math.max(...sizes.map(({ h }) => h)) + gap,
  );

  let left = gap;
  poses.forEach(({ name, art, lift }, i) => {
    const top = sheet.h - gap / 2 - lift - art.length;
    art.forEach((row, y) =>
      [...row].forEach((key, x) => {
        if (key === " ") return;
        if (!palette[key]) throw new Error(`${file}의 ${name}: palette에 없는 글자입니다: ${key}`);
        sheet.px[(top + y) * sheet.w + left + x] = hexToPixel(palette[key]);
      }),
    );
    left += sizes[i].w + gap;
  });

  const name = path.parse(file).name;
  P.save(sheet, path.join(outDir, `${name}.png`));
  P.save(sheet.scaled(8), path.join(outDir, `${name}@8x.png`));
  console.log(`${file} -> pixel/${name}.png (${sheet.w}x${sheet.h}, ${P.colorCount(sheet).length}색)`);
}

// 누비를 뺀 도깨비들을 그려 pixel에 저장합니다. 이름 끝의 @숫자x는 보기 좋게 키운 그림입니다.
//
//   npm run dokkaebi               모두
//   npm run dokkaebi -- dk_good_v2    지정한 그림만
import path from "node:path";
import { fileURLToPath } from "node:url";
import P from "./codixel/pixel.cjs";
import { sheets, sprites } from "./dokkaebi/sheets.mjs";

const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pixel");
const wanted = process.argv.slice(2);
const all = [...sprites, ...sheets];
const unknown = wanted.filter((name) => !all.some((item) => item.name === name));
if (unknown.length) throw new Error(`없는 그림입니다: ${unknown.join(", ")}`);

for (const { name, scale, draw } of all.filter((item) => !wanted.length || wanted.includes(item.name))) {
  const image = draw();
  P.save(image, path.join(outDir, `${name}.png`));
  P.save(image.scaled(scale), path.join(outDir, `${name}@${scale}x.png`));
  console.log(`pixel/${name}.png (${image.w}x${image.h})`);
}

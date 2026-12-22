// result의 원본 이미지를 도트로 바꿔 pixel에 저장합니다.
//
//   npm run pixelate                      아직 변환하지 않은 이미지 전부
//   npm run pixelate -- 01_nubi_sheet.png 지정한 이미지만 다시 변환
//
// 옵션: --width=320 (가로 도트 수) --colors=32 (색 수) --scale=4 (저장 배율) --transparent (단색 배경 제거)
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { PixelationMode, pixelateImage, removeBackground } from "@xprite/pixelate";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rawDir = path.join(root, "result");
const outDir = path.join(root, "pixel");

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    width: { type: "string", default: "320" },
    colors: { type: "string", default: "32" },
    scale: { type: "string", default: "4" },
    transparent: { type: "boolean", default: false },
  },
});
const [width, colors, scale] = ["width", "colors", "scale"].map((name) => {
  const n = Number(values[name]);
  if (!Number.isInteger(n) || n < 1) throw new Error(`--${name}에는 1 이상의 정수를 적어 주세요.`);
  return n;
});

const outputFor = (file) => path.join(outDir, `${path.parse(file).name}.png`);
const files = positionals.length
  ? positionals
  : readdirSync(rawDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && !existsSync(outputFor(f)));

mkdirSync(outDir, { recursive: true });
if (!files.length) console.log("새로 변환할 이미지가 없습니다.");

for (const file of files) {
  const { data, info } = await sharp(path.join(rawDir, file))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let image = { width: info.width, height: info.height, data: new Uint8ClampedArray(data) };
  if (values.transparent) image = removeBackground(image);

  const height = Math.max(1, Math.round((width * info.height) / info.width));
  const art = pixelateImage(image, {
    mode: PixelationMode.Convert,
    targetSize: { width, height },
    paletteSnap: { colors },
    kuwahara: true,
  });
  await sharp(Buffer.from(art.data), { raw: { width: art.width, height: art.height, channels: 4 } })
    .resize(art.width * scale, art.height * scale, { kernel: "nearest" })
    .png()
    .toFile(outputFor(file));
  console.log(`${file} -> ${path.relative(root, outputFor(file))} (${art.width}x${art.height}, 최대 ${colors}색)`);
}

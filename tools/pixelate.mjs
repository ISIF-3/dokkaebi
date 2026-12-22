// result의 원본 이미지를 도트로 바꿔 pixel에 저장합니다. Codixel(MIT) 스킬의 작업 순서와 코어를 씁니다.
//
//   npm run pixelate                      아직 변환하지 않은 이미지 전부
//   npm run pixelate -- 01_nubi_sheet.png 지정한 이미지만 다시 변환
//
// 그림마다 다른 설정은 recipes/<이름>.json에 적습니다. 파일이 없으면 기본값을 씁니다.
//   width     가로 도트 수
//   colors    색 수. palette를 적으면 그 색만 씁니다
//   palette   { "기호": "#색" }. 기호는 아래 손질 항목에서 씁니다
//   cutout    단색 배경 제거
//   lineArt   외곽선이 있는 그림용. 선을 끊기지 않게 살리면서 줄입니다
//   recolor   사각형 안의 한 색을 다른 색으로 바꿉니다. to가 null이면 지웁니다
//   stamps    눈처럼 작은 부분을 점 단위로 찍습니다. 빈칸은 원래 점을 그대로 둡니다
//
// 결과는 실제 크기인 <이름>.png와 보기용 4배 확대본인 <이름>@4x.png 두 장입니다.
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import P from "./codixel/pixel.cjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const sourceDir = path.join(root, "result");
const outDir = path.join(root, "pixel");
const defaults = { width: 334, colors: 32 };

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hexToPixel = (hex) => P.col(hexToRgb(hex));

function loadRecipe(name) {
  const file = path.join(here, "recipes", `${name}.json`);
  return { ...defaults, ...(existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}) };
}

// 원본 크기에서 색을 먼저 정리한 뒤 줄입니다. 한 칸에서 선이 절반 이상이면 선으로, 아니면 가장 넓은 색으로 채웁니다.
// blend는 선 가장자리에 생기는 중간색과, 그 색을 선으로 치는 비율입니다.
function shrinkLineArt(buf, width, { line, seam, blend }) {
  const step = buf.w / width;
  const out = new P.Buf(width, Math.round(buf.h / step));
  for (let y = 0; y < out.h; y++)
    for (let x = 0; x < out.w; x++) {
      const counts = new Map();
      let total = 0;
      let solid = 0;
      for (let sy = Math.floor(y * step); sy < Math.min(buf.h, Math.floor((y + 1) * step)); sy++)
        for (let sx = Math.floor(x * step); sx < Math.floor((x + 1) * step); sx++) {
          const c = buf.px[sy * buf.w + sx];
          total++;
          if (c >>> 24 === 0) continue;
          solid++;
          counts.set(c, (counts.get(c) ?? 0) + 1);
        }
      if (solid * 2 < total) continue;

      let lineShare = (counts.get(line) ?? 0) / solid;
      for (const [c, weight] of blend) lineShare += ((counts.get(c) ?? 0) * weight) / solid;
      const seamShare = (counts.get(seam) ?? 0) / solid;

      let color = line;
      if (lineShare < 0.5) {
        if (seamShare > 0 && seamShare + lineShare >= 0.5) color = seam;
        else {
          let most = 0;
          for (const [c, n] of counts) if (c !== line && !blend.has(c) && n > most) [most, color] = [n, c];
        }
      }
      out.px[y * out.w + x] = color;
    }
  return out;
}

function touchUp(buf, { recolor = [], stamps = [] }, colorOf) {
  for (const { rect, from, to } of recolor) {
    const [x0, y0, x1, y1] = rect;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (buf.px[y * buf.w + x] === colorOf(from)) buf.px[y * buf.w + x] = to === null ? 0 : colorOf(to);
  }
  for (const { at, art } of stamps)
    for (const [left, top] of at)
      art.forEach((row, dy) =>
        [...row].forEach((key, dx) => {
          if (key !== " ") buf.px[(top + dy) * buf.w + left + dx] = colorOf(key);
        }),
      );
}

function pixelate(source, recipe) {
  const colorOf = (key) => {
    if (!recipe.palette?.[key]) throw new Error(`palette에 없는 기호입니다: ${key}`);
    return hexToPixel(recipe.palette[key]);
  };
  const palette = recipe.palette && Object.values(recipe.palette);
  let art = recipe.cutout ? P.removeBg(source, recipe.cutout) : source;

  if (recipe.lineArt) {
    const blendHex = Object.keys(recipe.lineArt.blend);
    art = P.quantize(art, 0, { palette: [...palette, ...blendHex].map(hexToRgb) }).buf;
    art = shrinkLineArt(art, recipe.width, {
      line: colorOf(recipe.lineArt.line),
      seam: colorOf(recipe.lineArt.seam),
      blend: new Map(blendHex.map((hex) => [hexToPixel(hex), recipe.lineArt.blend[hex]])),
    });
  } else {
    art = P.resize(art, recipe.width);
    art = P.quantize(art, recipe.colors, { palette: palette?.map(hexToRgb) }).buf;
    art = P.cleanup(art, { tol: 20 });
  }
  touchUp(art, recipe, colorOf);
  return art;
}

const nameOf = (file) => path.parse(file).name;
const requested = process.argv.slice(2);
const files = requested.length
  ? requested
  : readdirSync(sourceDir).filter((f) => /\.png$/i.test(f) && !existsSync(path.join(outDir, `${nameOf(f)}.png`)));

mkdirSync(outDir, { recursive: true });
if (!files.length) console.log("새로 변환할 이미지가 없습니다.");

for (const file of files) {
  const name = nameOf(file);
  const art = pixelate(P.load(path.join(sourceDir, file)), loadRecipe(name));
  P.save(art, path.join(outDir, `${name}.png`));
  P.save(art.scaled(4), path.join(outDir, `${name}@4x.png`));
  console.log(`${file} -> pixel/${name}.png (${art.w}x${art.h}, ${P.colorCount(art).length}색)`);
}

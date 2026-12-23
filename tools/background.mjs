// backgrounds의 장면을 그려 pixel에 저장합니다. 처음 한 번은 글꼴을 받기 위해 npm install이 필요합니다.
//
//   npm run background                  전부
//   npm run background -- bg_01_rooftop 지정한 장면만
//
// 640×360 화면 크기인 <이름>.png, 보기용 3배 확대본인 <이름>@3x.png를 저장합니다.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { P } from "./backgrounds/kit.mjs";
import neon from "./backgrounds/neon.mjs";
import palace from "./backgrounds/palace.mjs";
import hillside from "./backgrounds/hillside.mjs";
import { riverDawn, riverNight } from "./backgrounds/river.mjs";
import avenue from "./backgrounds/avenue.mjs";
import tents from "./backgrounds/tents.mjs";
import { rooftopDawn, rooftopNight } from "./backgrounds/rooftop.mjs";
import { marketAfter, marketBefore } from "./backgrounds/market.mjs";

const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pixel");
const scenes = [rooftopNight, marketBefore, marketAfter, neon, palace, hillside, riverNight, tents, avenue, rooftopDawn, riverDawn];
const requested = process.argv.slice(2);
const unknown = requested.filter((name) => !scenes.some((scene) => scene.name === name));
if (unknown.length) throw new Error(`없는 장면입니다: ${unknown.join(", ")}`);

for (const scene of scenes) {
  if (requested.length && !requested.includes(scene.name)) continue;
  const art = scene.draw();
  P.save(art, path.join(outDir, `${scene.name}.png`));
  P.save(art.scaled(3), path.join(outDir, `${scene.name}@3x.png`));
  console.log(`pixel/${scene.name}.png (${art.w}x${art.h})`);
}

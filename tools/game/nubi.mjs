// 움직이는 누비는 game/js/rig.js가 관절로 그립니다. 여기서는 솜 분신에 쓰는 앞모습 한 장만 손으로 찍은 v3 도트에서 꺼냅니다.
import { readFileSync } from "node:fs";
import { Sprite } from "../dokkaebi/sprite.mjs";

const sheet = JSON.parse(readFileSync(new URL("../sprites/01_nubi_simple_v3.json", import.meta.url), "utf8"));

export function nubiFrames() {
  const { art } = sheet.poses.find((pose) => pose.name === "정면");
  const s = new Sprite();
  art.forEach((row, y) => [...row].forEach((key, x) => key !== " " && s.dot(x - 17, y - art.length, sheet.palette[key])));
  return { nubi_front_day: s };
}

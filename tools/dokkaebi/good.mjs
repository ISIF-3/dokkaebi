// 착한 도깨비들. 사람의 얼굴이나 옷 없이 도구가 그대로 살아 움직입니다.
// 표정 대신 휘어진 몸짓과, 도구 틈에서 새어 나오는 주황 불로 마음을 보여 줍니다.
import { mix } from "../backgrounds/kit.mjs";
import { FIRE, Sprite, curve } from "./sprite.mjs";

const RIM = "#ffcf8a";
const { outer, inner, core } = FIRE.good;

// 싸리 할아범. 허리가 굽은 싸리비가 싸리 가지를 두 다리처럼 벌려 걷습니다.
function ssari() {
  const s = new Sprite();
  const twigs = ["#5e3d2a", "#7d5232", "#a87844", "#cf9f5c"];
  // 가지 틈의 불
  s.poly([[-6, -36], [2, -36], [12, -3], [-20, -3]], "#2e1820");
  for (const [x, y0, y1] of [[-4, -24, -8], [3, -18, -7], [-10, -16, -6]]) {
    s.stroke([[x, y0], [x + (x > 0 ? 2 : -1), y1]], 3, 3, outer);
    s.stroke([[x, y0 + 4], [x + (x > 0 ? 2 : -1), y1 - 1]], 2, 1, x === -4 ? core : inner);
  }
  // 걸음을 내딛느라 앞뒤로 휘어진 가지
  for (let i = 0; i < 34; i++) {
    const t = i / 33;
    if ([10, 15, 16, 22].includes(i)) continue;
    const foot = -27 + t * 50;
    s.stroke([[-8 + t * 9, -38], [-15 + t * 24 + Math.sin(i) * 0.8, -20 - (i % 3)], [foot, -1 - ((i * 5) % 5)]], 2, i % 3 ? 1 : 2, twigs[(i * 3) % 4]);
  }
  // 굽은 손잡이. 가는 가지를 한데 묶었습니다.
  const spine = [[-4, -36], [-8, -47], [-4, -59], [7, -66], [16, -63]];
  for (let k = -3; k <= 3; k++)
    for (const { x, y, dx, dy } of curve(spine, 80)) s.dot(x - dy * k * 0.95, y + dx * k * 0.95, twigs[(k + 5 + (k === 3 ? 1 : 0)) % 4]);
  for (const [i, k] of [[17, 0], [18, 0], [16, 1], [18, 1]]) s.dot(i, -66 + k * 5, twigs[2]);
  // 묶은 끈과 바람에 날리는 끈 끝
  const bands = curve(spine, 80);
  for (const at of [2, 5, 34, 58, 61])
    for (let k = -4; k <= 4; k++) for (const step of [0, 1]) {
      const { x, y, dx, dy } = bands[at + step];
      s.dot(x - dy * k, y + dx * k, k > 1 ? "#ffe0a0" : "#d8a03c");
    }
  s.stroke([[-8, -38], [-16, -41], [-22, -36], [-29, -39]], 2, 1, "#d8a03c");
  s.stroke([[-8, -36], [-15, -35], [-20, -30], [-26, -31]], 2, 1, "#b47c2c");
  s.rim(RIM, 0.7);
  // 쓸려 가는 낙엽
  for (const [x, y, c] of [[27, -4, 0], [33, -11, 1], [30, -18, 0], [39, -7, 1], [41, -17, 0]]) {
    s.rect(x, y, 3, 2, c ? "#e88a3c" : "#c85a34");
    s.dot(x + 3, y - 1, c ? "#ffc46a" : "#e88a3c");
  }
  s.glow(-3, -14, 24, 22, outer, 0.5);
  return s;
}

// 국자 아지매. 국물을 가득 담은 국자가 백조처럼 손잡이를 구부려 식지 않았는지 살핍니다.
function gukja() {
  const s = new Sprite();
  // 뒤따르는 숟가락들
  for (const [x, lean, h] of [[-33, -2, 15], [-24, -4, 19]]) {
    s.stroke([[x, -4], [x + lean, -h * 0.6], [x + lean + 3, -h]], 2, 2, "#a89068");
    s.part("#d8b878", (m, c) => m.disc(x + 1, -3, 4, 3, c), { side: 1, light: 0.5 });
    s.rect(x, -4, 3, 2, inner);
    s.glow(x + 1, -4, 9, 9, outer, 0.35);
  }
  // 손잡이
  const neck = [[-9, -16], [-17, -33], [-13, -53], [1, -62], [13, -56], [14, -46]];
  s.part("#8a94a6", (m, c) => m.stroke(neck, 6, 4, c), { side: 2, light: 0.5 });
  s.stroke([[-9, -18], [-16, -33], [-12, -52], [1, -61]], 1, 1, "#e8eef4");
  s.part("#8a94a6", (m, c) => m.disc(14, -45, 4, 4, c), { side: 1, light: 0.5 });
  s.erase(13, -46, 3, 3);
  // 국물
  s.disc(6, -17, 17, 4, "#d86a28");
  s.disc(6, -18, 15, 3, inner);
  s.rect(-2, -20, 14, 1, core);
  for (const [x, y, c] of [[-4, -18, "#6aa850"], [4, -17, "#8cc860"], [12, -19, "#6aa850"], [15, -17, "#e0563c"], [0, -20, "#e0563c"]]) s.rect(x, y, 3, 1, c);
  // 국자 머리
  s.part("#7d8799", (m, c) => {
    for (let y = 0; y <= 15; y++) {
      const half = Math.round(19 * Math.sqrt(1 - (y / 16) ** 2));
      m.rect(6 - half, y - 15, half * 2 + 1, 1, c);
    }
  }, { side: 6, light: 0.3 });
  s.rect(-13, -16, 39, 2, "#dfe6ee");
  s.stroke([[17, -11], [15, -6], [10, -3]], 2, 1, "#c4ceda");
  s.rim(RIM, 0.75);
  // 넘친 국물과 김
  for (const [x, y] of [[28, -19], [31, -14], [-17, -20]]) s.rect(x, y, 2, 2, inner);
  for (const [x0, y0] of [[-3, -24], [5, -26], [21, -24]])
    curve([[x0, y0], [x0 + 3, y0 - 6], [x0 - 1, y0 - 12], [x0 + 2, y0 - 19]], 16).forEach(({ x, y }, i) => i % 3 && s.dot(x, y, mix("#fff0d8", "#8a6068", i / 18)));
  s.glow(6, -20, 32, 22, outer, 0.5);
  return s;
}

// 청이. 귀꽂이로 살금살금 걷고, 집음판을 내밀어 마음의 소리를 듣습니다.
function cheongi() {
  const s = new Sprite();
  // 두 다리가 된 귀걸이 쇠관
  s.stroke([[-15, -3], [-17, -15], [-10, -24], [-4, -29]], 3, 2, "#7c8898");
  s.stroke([[-14, -4], [-16, -15], [-9, -24]], 1, 1, "#dfe8f0");
  s.stroke([[10, -3], [11, -15], [4, -24], [-3, -29]], 3, 2, "#98a6b6");
  s.stroke([[11, -4], [12, -15], [5, -24]], 1, 1, "#f0f6fa");
  for (const x of [-15, 11]) {
    s.part("#4a4256", (m, c) => m.disc(x, -2, 4, 2, c), { side: 1, light: 0.4 });
    s.rect(x - 1, -6, 3, 2, "#4a4256");
  }
  // 목을 길게 뺀 고무관
  const tube = [[-3, -28], [-12, -40], [-8, -56], [6, -61], [18, -52], [21, -43]];
  s.part("#2f8f86", (m, c) => m.stroke(tube, 5, 4, c), { side: 1, light: 0.3 });
  s.stroke([[-4, -30], [-11, -41], [-7, -55], [6, -60], [17, -52]], 1, 1, "#7fe0c8");
  s.part("#98a6b6", (m, c) => m.rect(-7, -31, 7, 5, c), { side: 1, light: 0.5 });
  // 몸을 타고 오르는 심장 박동의 불빛
  for (const i of [14, 34, 54]) {
    const { x, y } = curve(tube, 70)[i];
    s.disc(x, y, 1, 1, inner);
    s.dot(x, y, core);
    s.glow(x, y, 9, 9, outer, 0.45);
  }
  // 집음판
  s.part("#8492a4", (m, c) => m.stroke([[21, -44], [23, -38], [28, -37]], 5, 5, c), { side: 1, light: 0.4 });
  s.part("#6c7a8e", (m, c) => m.disc(28, -36, 7, 12, c), { side: 2, light: 0.3 });
  s.part("#ccd8e2", (m, c) => m.disc(31, -36, 7, 12, c), { side: 1, light: 0.7 });
  s.disc(32, -36, 5, 10, "#f0a850");
  s.disc(32, -36, 4, 8, inner);
  s.disc(33, -36, 2, 5, core);
  s.rim(RIM, 0.7);
  // 들려오는 소리
  for (const [r, c] of [[9, "#ffd890"], [15, "#c89058"], [21, "#8a6058"]])
    for (let a = -0.75; a <= 0.6; a += 1 / (r * 1.4)) s.dot(35 + Math.cos(a + 0.05) * r, -36 + Math.sin(a + 0.05) * r, c);
  s.glow(32, -36, 22, 24, outer, 0.5);
  return s;
}

export const good = [
  { id: "ssari", name: "싸리 할아범", from: "조선의 싸리비", draw: ssari },
  { id: "gukja", name: "국자 아지매", from: "시장 국밥집 국자", draw: gukja },
  { id: "cheongi", name: "청이", from: "시골 의사의 청진기", draw: cheongi },
];

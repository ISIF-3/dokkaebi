// 그믐밤 옥상 스테이지의 지형입니다. 그림을 그리는 도구(tools/game.mjs)와 게임이 함께 읽습니다.
// 좌표는 화면 도트이고, 화면 한 장은 640×360입니다.
globalThis.LEVEL = {
  width: 4320,
  start: { x: 60, y: 300 },
  // 옥상. y는 바닥 높이이고 건물은 화면 아래까지 이어집니다.
  roofs: [
    { x: -40, y: 300, w: 660 },
    { x: 680, y: 280, w: 320 },
    { x: 1050, y: 240, w: 210 },
    { x: 1330, y: 300, w: 370 },
    { x: 1900, y: 300, w: 640 },
    { x: 2590, y: 280, w: 310 },
    { x: 2950, y: 240, w: 100 },
    { x: 3110, y: 200, w: 100 },
    { x: 3400, y: 290, w: 200 },
    { x: 3650, y: 300, w: 710 },
  ],
  // 옥상 위의 단단한 물건
  blocks: [
    { x: 340, y: 276, w: 44, h: 24, look: "ac" },
    { x: 460, y: 0, w: 64, h: 280, look: "duct" },
    { x: 1636, y: 220, w: 64, h: 80, look: "shed" },
    { x: 2650, y: 256, w: 36, h: 24, look: "ac" },
  ],
  // 아래에서 뛰어올라 설 수 있는 발판. 아래를 누른 채 뛰면 내려옵니다.
  planks: [
    { x: 1390, y: 252, w: 72 },
    { x: 1500, y: 208, w: 72 },
    { x: 2010, y: 246, w: 84 },
    { x: 2340, y: 246, w: 84 },
    { x: 3780, y: 246, w: 84 },
    { x: 4120, y: 246, w: 84 },
  ],
  // 부딪히지 않는 옥상 살림
  props: [
    { look: "house", x: -10, y: 300 }, { look: "jars", x: 268, y: 300 }, { look: "laundry", x: 540, y: 300 },
    { look: "tank", x: 930, y: 280, color: "yellow" }, { look: "laundry", x: 720, y: 280 },
    { look: "antenna", x: 1070, y: 240 }, { look: "tank", x: 1200, y: 240, color: "blue" }, { look: "jars", x: 1350, y: 300 },
    { look: "antenna", x: 1920, y: 300 }, { look: "tank", x: 2480, y: 300, color: "yellow" }, { look: "house", x: 2800, y: 280 },
    { look: "antenna", x: 3030, y: 240 }, { look: "tank", x: 3160, y: 200, color: "blue" }, { look: "jars", x: 3420, y: 290 },
    { look: "laundry", x: 3460, y: 290 }, { look: "antenna", x: 3670, y: 300 }, { look: "tank", x: 4240, y: 300, color: "yellow" },
  ],
  foes: [
    { type: "blob", x: 800, y: 280 }, { type: "blob", x: 900, y: 280 },
    { type: "wisp", x: 1160, y: 180 },
    { type: "blob", x: 1450, y: 300 }, { type: "blob", x: 1560, y: 300 }, { type: "wisp", x: 1530, y: 160 },
    { type: "wisp", x: 1800, y: 150 },
    { type: "wisp", x: 3000, y: 170 }, { type: "blob", x: 3170, y: 200 }, { type: "wisp", x: 3310, y: 130 },
    { type: "blob", x: 3480, y: 290 }, { type: "blob", x: 3550, y: 290 },
  ],
  // slot은 숫자키 번호입니다.
  pickups: [
    { slot: 1, x: 1536, y: 196 }, { slot: 4, x: 1660, y: 208 }, { slot: 2, x: 2382, y: 234 },
    { slot: 3, x: 3160, y: 188 }, { slot: 1, x: 3580, y: 278 },
  ],
  arenas: [
    { boss: "gamtu", from: 1900, to: 2540, trigger: 2060, x: 2400, y: 300 },
    { boss: "kungkung", from: 3660, to: 4300, trigger: 3830, x: 4150, y: 300 },
  ],
  friends: [
    { who: "ssari", x: 180, y: 300 },
    { who: "gukja", x: 2745, y: 280, rest: true },
  ],
  hints: [
    { x: 890, y: 150, keys: ["↑", "Q"], text: "올려 찌르기" },
    { x: 1420, y: 150, keys: ["↓", "W"], text: "바느질 덫" },
    { x: 1990, y: 150, keys: ["Shift", "Q"], text: "구르다가 파고들기" },
    { x: 3150, y: 90, keys: ["↓", "Q"], text: "공중에서 내려꽂기" },
    { x: 3480, y: 180, keys: ["↓", "E"], text: "솜 분신으로 속이기" },
    { x: 84, y: 176, keys: ["←", "→"], text: "움직이기" },
    { x: 300, y: 214, keys: ["Space"], text: "뛰기, 공중에서 한 번 더" },
    { x: 440, y: 150, keys: ["Shift"], text: "구르기로 틈 지나가기" },
    { x: 740, y: 188, keys: ["Q"], text: "이어 베기, 꾹 누르면 몰아 찌르기" },
    { x: 1100, y: 128, keys: ["W"], text: "실을 걸어 끌어당기기" },
    { x: 1600, y: 92, keys: ["Space"], text: "공중에서 누르고 있으면 활강" },
    { x: 2990, y: 120, keys: ["E"], text: "솜 방패, 한 번 더 누르면 터뜨리기" },
  ],
};

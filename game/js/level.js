// 장마다의 지형입니다. 그림을 그리는 도구(tools/game.mjs)와 게임이 함께 읽습니다. 고친 뒤에는 tools에서 npm run game을 실행합니다.
// 좌표는 화면 도트이고 화면 한 장은 640×360입니다. y는 아래로 갈수록 커지고, top은 맵의 맨 위(0이면 위로 움직이지 않음)입니다.
//
// roofs    화면 아래까지 이어지는 바닥 (x, 바닥 높이 y, 너비 w)
// blocks   단단한 물건          planks  아래에서 뛰어올라 설 수 있는 발판
// props    부딪히지 않는 그림. only가 "dawn"이면 정화한 뒤에만 보입니다.
// memories 숨은 기억 조각       lamps   쉬었다가 다시 시작하는 실타래 등불
// arenas   보스가 기다리는 곳   exit    보스가 없는 장의 출구
{
  const room = {
    id: "room", near: "near", skin: "wood", width: 960, top: 0,
    start: { x: 150, y: 264 },
    roofs: [{ x: -40, y: 300, w: 1040 }],
    blocks: [
      { x: 70, y: 264, w: 150, h: 36, look: "bed" }, { x: 380, y: 240, w: 110, h: 60, look: "desk" },
      { x: 536, y: 262, w: 44, h: 38, look: "toybox" }, { x: 600, y: 168, w: 70, h: 132, look: "bookcase" }, { x: 690, y: 244, w: 48, h: 56, look: "toybox" },
    ],
    planks: [{ x: 752, y: 150, w: 150, look: "sill" }],
    props: [{ look: "roomwall", x: 0, y: 300 }, { look: "saebom", x: 86, y: 264 }, { look: "photo", x: 300, y: 190 }, { look: "curtain", x: 752, y: 150 }],
    foes: [{ type: "blob", x: 780, y: 300 }, { type: "blob", x: 850, y: 300 }],
    pickups: [], memories: [{ x: 635, y: 150 }], lamps: [], arenas: [],
    friends: [{ who: "ssari", x: 912, y: 300 }],
    exit: { x: 827, y: 150, w: 90, clear: true },
    hints: [
      { x: 170, y: 170, keys: ["←", "→"], text: "움직이기" }, { x: 330, y: 150, keys: ["Space"], text: "뛰기, 공중에서 한 번 더" },
      { x: 790, y: 210, keys: ["Q"], text: "바늘로 먹물 벗기기" }, { x: 600, y: 86, keys: ["Space"], text: "공중에서 누르고 있으면 활강" },
    ],
  };

  const alley = {
    id: "alley", near: "near_alley", skin: "stone", width: 3240, top: 0,
    start: { x: 60, y: 300 },
    roofs: [
      { x: -40, y: 300, w: 700 }, { x: 660, y: 268, w: 260 }, { x: 920, y: 236, w: 420 }, { x: 1420, y: 236, w: 300 },
      { x: 1720, y: 268, w: 240 }, { x: 1960, y: 300, w: 500 }, { x: 2540, y: 300, w: 760 },
    ],
    blocks: [
      { x: 260, y: 274, w: 74, h: 26, look: "sofa" }, { x: 520, y: 236, w: 40, h: 64, look: "fridge" }, { x: 1080, y: 164, w: 58, h: 72, look: "closet" },
      { x: 1262, y: 204, w: 40, h: 32, look: "crate" }, { x: 1570, y: 172, w: 40, h: 64, look: "fridge" }, { x: 2070, y: 270, w: 88, h: 30, look: "sofa" },
    ],
    planks: [
      { x: 742, y: 206, w: 90, look: "awning", color: "#5a4a8a" }, { x: 1160, y: 146, w: 90, look: "balcony" }, { x: 1440, y: 176, w: 76, look: "balcony" },
      { x: 1634, y: 128, w: 80, look: "balcony" }, { x: 2190, y: 234, w: 86, look: "awning", color: "#8a4658" }, { x: 2310, y: 184, w: 86, look: "balcony" },
    ],
    props: [
      { look: "lamp", x: 170, y: 300 }, { look: "junk", x: 400, y: 300 }, { look: "junk", x: 590, y: 300, kind: 1 }, { look: "lamp", x: 700, y: 268 }, { look: "junk", x: 850, y: 268, kind: 2 },
      { look: "jars", x: 940, y: 236 }, { look: "junk", x: 1016, y: 236, kind: 1 }, { look: "lamp", x: 1210, y: 236 }, { look: "junk", x: 1470, y: 236 }, { look: "lamp", x: 1690, y: 236 },
      { look: "junk", x: 1830, y: 268, kind: 2 }, { look: "lamp", x: 2010, y: 300 }, { look: "junk", x: 2230, y: 300, kind: 1 }, { look: "junk", x: 2380, y: 300 }, { look: "lamp", x: 2600, y: 300 },
      { look: "junk", x: 2640, y: 300, kind: 2 }, { look: "junk", x: 3150, y: 300, kind: 1 }, { look: "lamp", x: 2900, y: 300 },
      { look: "people", x: 2760, y: 300, only: "dawn", kind: 0 }, { look: "people", x: 1880, y: 268, only: "dawn", kind: 1 },
    ],
    foes: [
      { type: "blob", x: 450, y: 300 }, { type: "blob", x: 620, y: 300 }, { type: "blob", x: 830, y: 268 }, { type: "wisp", x: 1010, y: 160 }, { type: "blob", x: 1200, y: 236 },
      { type: "wisp", x: 1380, y: 160 }, { type: "blob", x: 1500, y: 236 }, { type: "blob", x: 1670, y: 236 }, { type: "wisp", x: 1830, y: 180 }, { type: "blob", x: 2240, y: 300 },
      { type: "blob", x: 2340, y: 300 }, { type: "wisp", x: 2420, y: 200 },
    ],
    pickups: [{ slot: 1, x: 1109, y: 152 }, { slot: 2, x: 1674, y: 256 }],
    memories: [{ x: 787, y: 180 }, { x: 1205, y: 120 }, { x: 1674, y: 102 }],
    lamps: [{ x: 1452, y: 236 }, { x: 2580, y: 300 }],
    friends: [{ who: "radio", x: 380, y: 300 }, { who: "sewing", x: 980, y: 236, gift: 4 }, { who: "bowl", x: 1780, y: 268 }],
    arenas: [{ boss: "heap", from: 2560, to: 3240, trigger: 2720, x: 3060, y: 300 }],
    hints: [
      { x: 210, y: 206, keys: ["Q"], text: "이어 베기, 꾹 누르면 몰아 찌르기" }, { x: 560, y: 170, keys: ["W"], text: "실을 걸어 끌어당기기" }, { x: 800, y: 130, keys: ["Shift"], text: "구르기" },
      { x: 1330, y: 120, keys: ["Space"], text: "두 번 뛰고 활강하기" }, { x: 2060, y: 190, keys: ["E"], text: "솜 방패, 한 번 더 누르면 터뜨리기" },
    ],
  };

  const roof = {
    id: "roof", near: "near", skin: "roof", width: 4060, top: 0,
    start: { x: 60, y: 300 },
    roofs: [
      { x: -40, y: 300, w: 660 }, { x: 680, y: 280, w: 320 }, { x: 1050, y: 240, w: 210 }, { x: 1330, y: 300, w: 370 }, { x: 1900, y: 300, w: 640 },
      { x: 2590, y: 280, w: 310 }, { x: 2950, y: 240, w: 122 }, { x: 3110, y: 200, w: 100 }, { x: 3400, y: 290, w: 200 }, { x: 3650, y: 300, w: 450 },
    ],
    blocks: [
      { x: 340, y: 276, w: 44, h: 24, look: "ac" }, { x: 460, y: 0, w: 64, h: 280, look: "duct" },
      { x: 1636, y: 220, w: 64, h: 80, look: "shed" }, { x: 2650, y: 256, w: 36, h: 24, look: "ac" },
    ],
    planks: [
      { x: 1390, y: 252, w: 72 }, { x: 1500, y: 208, w: 72 }, { x: 2010, y: 246, w: 84 }, { x: 2170, y: 196, w: 84 }, { x: 2340, y: 246, w: 84 }, { x: 3250, y: 170, w: 60 }, { x: 3760, y: 246, w: 84 },
    ],
    props: [
      { look: "house", x: -10, y: 300 }, { look: "jars", x: 268, y: 300 }, { look: "laundry", x: 540, y: 300 },
      { look: "tank", x: 930, y: 280, color: "yellow" }, { look: "laundry", x: 720, y: 280 }, { look: "antenna", x: 1070, y: 240 }, { look: "tank", x: 1200, y: 240, color: "blue" }, { look: "jars", x: 1350, y: 300 },
      { look: "antenna", x: 1920, y: 300 }, { look: "tank", x: 2480, y: 300, color: "yellow" }, { look: "laundry", x: 2100, y: 300 }, { look: "house", x: 2800, y: 280 },
      { look: "antenna", x: 3030, y: 240 }, { look: "tank", x: 3160, y: 200, color: "blue" }, { look: "jars", x: 3420, y: 290 }, { look: "laundry", x: 3460, y: 290 }, { look: "antenna", x: 3670, y: 300 }, { look: "schoolsign", x: 3900, y: 300 },
    ],
    foes: [
      { type: "blob", x: 800, y: 280 }, { type: "blob", x: 900, y: 280 }, { type: "wisp", x: 1160, y: 180 }, { type: "blob", x: 1450, y: 300 }, { type: "blob", x: 1560, y: 300 }, { type: "wisp", x: 1530, y: 160 },
      { type: "wisp", x: 1800, y: 150 }, { type: "word", x: 2090, y: 230 }, { type: "blob", x: 2220, y: 300 }, { type: "word", x: 2380, y: 190 },
      { type: "wisp", x: 3000, y: 170 }, { type: "blob", x: 3170, y: 200 }, { type: "wisp", x: 3310, y: 130 }, { type: "blob", x: 3480, y: 290 }, { type: "word", x: 3540, y: 220 }, { type: "word", x: 3780, y: 220 },
    ],
    pickups: [{ slot: 1, x: 1536, y: 196 }, { slot: 4, x: 1660, y: 208 }, { slot: 3, x: 3160, y: 188 }],
    memories: [{ x: 492, y: 268 }, { x: 2212, y: 168 }, { x: 3280, y: 144 }],
    lamps: [{ x: 1080, y: 240 }, { x: 1960, y: 300 }, { x: 2710, y: 280 }], arenas: [],
    friends: [{ who: "ssari", x: 180, y: 300 }],
    exit: { x: 3960, y: 300, w: 60 },
    hints: [
      { x: 430, y: 150, keys: ["Shift"], text: "구르기로 틈 지나가기" }, { x: 760, y: 180, keys: ["↑", "Q"], text: "올려 찌르기" }, { x: 1420, y: 150, keys: ["↓", "W"], text: "바느질 덫" },
      { x: 1990, y: 140, keys: ["Shift", "Q"], text: "구르다가 파고들기" }, { x: 2960, y: 100, keys: ["↓", "Q"], text: "공중에서 내려꽂기" }, { x: 3480, y: 180, keys: ["↓", "E"], text: "솜 분신으로 속이기" },
    ],
  };

  const school = {
    id: "school", near: "near", skin: "hall", width: 3520, top: -90,
    start: { x: 60, y: 300 },
    roofs: [{ x: -40, y: 300, w: 1210 }, { x: 1270, y: 300, w: 730 }, { x: 2090, y: 300, w: 1480 }],
    blocks: [
      { x: 300, y: 228, w: 60, h: 72, look: "locker" }, { x: 390, y: 150, w: 640, h: 14, look: "slab" }, { x: 1340, y: 170, w: 560, h: 14, look: "slab" },
      { x: 2150, y: -200, w: 44, h: 480, look: "hallwall" }, { x: 2300, y: 236, w: 60, h: 64, look: "locker" }, { x: 2420, y: 172, w: 60, h: 128, look: "bookcase" },
    ],
    planks: [
      { x: 560, y: 262, w: 54, look: "schooldesk" }, { x: 680, y: 262, w: 54, look: "schooldesk" }, { x: 800, y: 262, w: 54, look: "schooldesk" }, { x: 1186, y: 236, w: 70 },
      { x: 1480, y: 262, w: 54, look: "schooldesk" }, { x: 1600, y: 262, w: 54, look: "schooldesk" }, { x: 1930, y: 226, w: 56 }, { x: 2540, y: 140, w: 70 },
      { x: 2920, y: 244, w: 84 }, { x: 3250, y: 244, w: 84 },
    ],
    props: [
      { look: "hall", x: 0, y: 300 }, { look: "classdoor", x: 180, y: 300, text: "3-1" }, { look: "board", x: 560, y: 300 }, { look: "classdoor", x: 930, y: 300, text: "3-2" }, { look: "classdoor", x: 470, y: 150, text: "4-1" },
      { look: "classdoor", x: 860, y: 150, text: "4-2" }, { look: "board", x: 1470, y: 300 }, { look: "classdoor", x: 1760, y: 300, text: "과학실" }, { look: "classdoor", x: 1520, y: 170, text: "도서실" },
      { look: "clock", x: 1090, y: 210 }, { look: "clock", x: 2260, y: 180 }, { look: "stage", x: 2860, y: 300 }, { look: "people", x: 3140, y: 300, only: "dawn", kind: 2 },
    ],
    foes: [
      { type: "word", x: 480, y: 240 }, { type: "blob", x: 640, y: 300 }, { type: "word", x: 760, y: 90 }, { type: "blob", x: 900, y: 150 }, { type: "blob", x: 980, y: 300 }, { type: "wisp", x: 1220, y: 170 },
      { type: "word", x: 1450, y: 240 }, { type: "blob", x: 1560, y: 300 }, { type: "word", x: 1650, y: 100 }, { type: "blob", x: 1780, y: 170 }, { type: "wisp", x: 1950, y: 150 },
      { type: "word", x: 2280, y: 170 }, { type: "blob", x: 2560, y: 300 }, { type: "word", x: 2640, y: 200 },
    ],
    pickups: [{ slot: 2, x: 330, y: 216 }, { slot: 1, x: 2330, y: 224 }, { slot: 3, x: 1860, y: 158 }],
    memories: [{ x: 1000, y: 130 }, { x: 1380, y: 150 }, { x: 2575, y: 114 }],
    lamps: [{ x: 1300, y: 300 }, { x: 2230, y: 300 }, { x: 2740, y: 300 }],
    friends: [{ who: "ssari", x: 130, y: 300 }],
    arenas: [{ boss: "gamtu", from: 2850, to: 3520, trigger: 3010, x: 3360, y: 300 }],
    hints: [{ x: 2100, y: 150, keys: ["Shift"], text: "벽 아래 틈으로 구르기" }],
  };

  const stalls = ["#a83a4a", "#c06a34", "#4f7f6a", "#4c6aa0", "#8a6a9a"];
  const market = {
    id: "market", near: "near_market", skin: "tile", width: 3840, top: 0,
    start: { x: 60, y: 300 },
    roofs: [{ x: -40, y: 300, w: 940 }, { x: 980, y: 300, w: 760 }, { x: 1820, y: 300, w: 700 }, { x: 2600, y: 300, w: 1300 }],
    blocks: [
      { x: 500, y: 268, w: 40, h: 32, look: "crate" }, { x: 828, y: 236, w: 40, h: 64, look: "crates" }, { x: 1250, y: 232, w: 150, h: 68, look: "truck" },
      { x: 2380, y: 268, w: 40, h: 32, look: "crate" }, { x: 2420, y: 236, w: 40, h: 64, look: "crates" }, { x: 2900, y: 268, w: 40, h: 32, look: "crate" },
    ],
    planks: [
      ...[180, 340, 620, 1040, 1520, 1980, 2160, 2680].map((x, i) => ({ x, y: 226, w: 116, look: "stall", color: stalls[i % 5], goods: i % 4 })),
      { x: 430, y: 150, w: 110, look: "beam" }, { x: 720, y: 146, w: 110, look: "beam" }, { x: 1150, y: 154, w: 100, look: "beam" }, { x: 1420, y: 140, w: 100, look: "beam" },
      { x: 2280, y: 150, w: 110, look: "beam" }, { x: 2520, y: 140, w: 80, look: "beam" }, { x: 3250, y: 238, w: 84 }, { x: 3600, y: 238, w: 84 },
    ],
    props: [
      { look: "arcade", x: 0, y: 0 }, { look: "soupshop", x: 1840, y: 300 }, { look: "people", x: 780, y: 300, only: "night", kind: 3 }, { look: "people", x: 780, y: 300, only: "dawn", kind: 4 },
      { look: "people", x: 2850, y: 300, only: "night", kind: 3 }, { look: "people", x: 3400, y: 300, only: "dawn", kind: 4 }, { look: "people", x: 3080, y: 300, only: "dawn", kind: 1 },
    ],
    foes: [
      { type: "blob", x: 420, y: 300 }, { type: "iron", x: 600, y: 300 }, { type: "wisp", x: 760, y: 170 }, { type: "iron", x: 1130, y: 300 }, { type: "word", x: 1320, y: 170 }, { type: "blob", x: 1450, y: 300 }, { type: "iron", x: 1620, y: 300 },
      { type: "wisp", x: 1780, y: 180 }, { type: "iron", x: 2220, y: 300 }, { type: "blob", x: 2330, y: 300 }, { type: "wisp", x: 2560, y: 190 }, { type: "iron", x: 2760, y: 300 }, { type: "word", x: 2980, y: 210 },
    ],
    pickups: [{ slot: 1, x: 484, y: 138 }, { slot: 2, x: 1200, y: 142 }, { slot: 4, x: 2334, y: 138 }],
    memories: [{ x: 775, y: 120 }, { x: 1470, y: 114 }, { x: 2560, y: 114 }],
    lamps: [{ x: 1010, y: 300 }, { x: 3040, y: 300 }],
    friends: [{ who: "gukja", x: 1920, y: 300, rest: true }],
    arenas: [{ boss: "nungeum", from: 3160, to: 3840, trigger: 3330, x: 3660, y: 300 }],
    hints: [{ x: 240, y: 170, keys: ["↑", "W"], text: "감투에게 배운 글쇠 소나기" }, { x: 640, y: 90, keys: ["↓", "Q"], text: "무거운 추는 위에서 내려꽂기" }],
  };

  // 아파트는 층마다 좌우로 번갈아 뚫린 계단참을 지나 위로 올라갑니다.
  const [LEFT, RIGHT] = [300, 1140];
  const floors = [190, 80, -30, -140, -250];
  const apart = {
    id: "apart", near: "near_apart", skin: "yard", width: 1460, top: -760,
    start: { x: 60, y: 300 },
    roofs: [{ x: -40, y: 300, w: 1560 }],
    blocks: [
      ...floors.map((y, i) => ({ x: i % 2 ? LEFT + 100 : LEFT, y, w: 740, h: 12, look: "slab" })),
      { x: LEFT + 100, y: -360, w: 740, h: 14, look: "rooftop" },
      { x: LEFT - 12, y: -330, w: 12, h: 540, look: "outer" }, { x: RIGHT, y: -360, w: 12, h: 570, look: "outer" },
    ],
    planks: [
      ...[245, 25, -195].map((y) => ({ x: RIGHT - 86, y, w: 70 })), ...[135, -85, -305].map((y) => ({ x: LEFT + 16, y, w: 70 })),
      { x: 470, y: -430, w: 84 }, { x: 990, y: -430, w: 84 }, { x: 1230, y: 246, w: 60, look: "slide" },
    ],
    props: [
      { look: "corridors", x: LEFT, y: 300, w: 840, floors: [300, ...floors] }, { look: "lamp", x: 180, y: 300 }, { look: "swing", x: 1330, y: 300 },
      { look: "tank", x: 1100, y: -360, color: "blue" }, { look: "antenna", x: 420, y: -360 },
      { look: "people", x: 640, y: 300, only: "dawn", kind: 1 }, { look: "people", x: 760, y: 80, only: "dawn", kind: 0 }, { look: "people", x: 560, y: -140, only: "dawn", kind: 4 },
    ],
    foes: [
      { type: "blob", x: 520, y: 300 }, { type: "bell", x: 722, y: 250 }, { type: "iron", x: 900, y: 300 },
      { type: "bell", x: 824, y: 140 }, { type: "blob", x: 640, y: 190 }, { type: "word", x: 460, y: 140 },
      { type: "bell", x: 620, y: 30 }, { type: "iron", x: 800, y: 80 }, { type: "blob", x: 960, y: 80 },
      { type: "word", x: 520, y: -80 }, { type: "bell", x: 416, y: -80 },
      { type: "bell", x: 620, y: -190 }, { type: "iron", x: 760, y: -140 }, { type: "bell", x: 926, y: -190 },
      { type: "word", x: 860, y: -300 }, { type: "iron", x: 620, y: -250 }, { type: "bell", x: 518, y: -300 },
    ],
    pickups: [{ slot: 1, x: 1110, y: 68 }, { slot: 3, x: 330, y: -42 }, { slot: 4, x: 1110, y: -152 }],
    memories: [{ x: 1260, y: 220 }, { x: 380, y: 112 }, { x: 1010, y: -218 }],
    lamps: [{ x: 440, y: 80 }, { x: 980, y: -30 }, { x: 440, y: -140 }, { x: 350, y: -250 }],
    friends: [{ who: "cheongi", x: 700, y: -30, rest: true }],
    arenas: [{ boss: "kungkung", from: 440, to: 1130, trigger: 600, x: 960, y: -360 }],
    hints: [{ x: 230, y: 160, keys: ["↑", "E"], text: "눈금에게 배운 저울추" }, { x: 960, y: 210, keys: ["Space"], text: "계단참을 밟고 위층으로" }],
  };

  globalThis.LEVELS = [room, alley, roof, school, market, apart];
  globalThis.LEVEL = room;
}

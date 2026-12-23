// 누비의 동작과 기술. 자세 숫자의 뜻은 rig.js 맨 위에 있습니다.
// 이동 자세는 매 순간 계산하고, 기술은 [시각, 자세] 열쇠 그림을 이어 만듭니다.
const swept = { a1: -0.75, a2: -1.15, b1: -0.35, b2: -0.9, b3: -1.5 };

const Walk = {
  idle(t) {
    const breath = Math.sin(t * 2.6);
    // 가끔 귀를 쫑긋하고 주위를 둘러봅니다.
    const look = Math.max(0, Math.sin(t * 0.9 - 1) - 0.75) * 4;
    return { hy: -7 + breath * 0.45, lean: 0.03 + look * 0.05, nod: -look * 0.12, hfy: 4.5 + breath * 0.4, hby: 4 + breath * 0.4, a1: -0.05 + look * 0.25 + breath * 0.04, b1: 0.5 - look * 0.3, b2: 1.75 - look * 0.6 };
  },
  // phase는 0에서 1까지 한 바퀴(두 걸음), power는 달리는 세기입니다.
  run(phase, power) {
    const foot = (p) => {
      p -= Math.floor(p);
      if (p < 0.4) return [lerp(8, -8, p / 0.4), 0];
      const u = (p - 0.4) / 0.6;
      return [lerp(-8, 8, u * u * (3 - 2 * u)), -Math.sin(Math.PI * u ** 0.8) * 6.5];
    };
    const [fx, fy] = foot(phase);
    const [bx, by] = foot(phase + 0.5);
    const swing = Math.cos(phase * Math.PI * 2);
    const bounce = Math.cos(phase * Math.PI * 4 - 0.9);
    return {
      hx: 1.5 * power, hy: -7.4 - (1.1 - bounce * 1.3) * power, lean: 0.34 * power, nod: -0.16 * power + bounce * 0.05,
      fx: fx * power, fy: fy * power, bx: bx * power, by: by * power,
      hfx: 1 - swing * 5.5 * power, hfy: 3.8 - Math.max(0, -swing) * 2.5 * power, hbx: -1 + swing * 5.5 * power, hby: 3.8 - Math.max(0, swing) * 2.5 * power,
      na: 0.9 - 0.42 * power + bounce * 0.05, a1: lerp(-0.05, -0.75, power), a2: lerp(-0.12, -1.1, power), b1: lerp(0.5, -0.25, power), b2: lerp(1.75, 0, power), b3: lerp(2.9, 0.4, power),
    };
  },
  skid: () => ({ hx: -2.5, hy: -5.6, lean: -0.38, nod: 0.25, fx: 5.5, fy: 0, bx: -1, by: 0, hfx: 5, hfy: 1, hbx: -5, hby: 1, na: 1.15, a1: 0.35, a2: 0.6, b1: 0.9, b2: 1.6, b3: 2.2 }),
  // rise가 -1이면 솟는 중, 0이면 꼭대기, 1이면 떨어지는 중입니다.
  air(rise) {
    const up = Math.max(0, -rise);
    const down = Math.max(0, rise);
    return {
      hx: 0, hy: -8.5, lean: 0.16 * up - 0.06 * down, nod: -0.2 * up + 0.22 * down, tall: 1 + 0.1 * up + 0.05 * down,
      fx: 4 + up * 0.5, fy: -5 + up * 0.5 + down * 3.5, bx: -3.5 - up * 2, by: -4 + up * 3.5 + down * 2,
      hfx: 4 + down, hfy: 1 - up * 4 - down * 3.5, hbx: -4 - down, hby: 1 + up * 2 - down * 4,
      a1: -0.2 - up * 0.6 + down * 0.1, a2: -0.3 - up * 0.8 + down * 0.1, b1: 0.4 - up * 0.6, b2: 1.4 - up * 1.4 - down * 0.9, b3: 2.2 - up * 1.8 - down * 1.5,
    };
  },
  // 이단 점프. 몸을 반쯤 말고 앞으로 한 바퀴 돕니다. t는 0에서 1까지입니다.
  flip(t) {
    const tuck = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7;
    return {
      hx: -1.5 * tuck, hy: -8.5, lean: 0.2 + 0.75 * tuck, nod: 0.3 * tuck, curl: 0.62 * tuck, spin: Math.PI * 2 * (1 - (1 - t) ** 1.7),
      fx: 3.5, fy: -5 + tuck, bx: -3, by: -3.5 - tuck * 0.5, hfx: 3, hfy: 3 - (1 - tuck) * 5, hbx: -1, hby: 3, a1: -0.9, a2: -1.5, b1: -0.5, b2: -1, b3: -1.5,
    };
  },
  glide(t) {
    const flap = Math.sin(t * 11) * 0.22;
    const swing = Math.sin(t * 3.2);
    return { hy: -8.5, lean: 0.1 + swing * 0.06, fx: 2.5 + swing * 1.5, fy: -0.6, bx: -2.5 + swing * 1.5, by: -1.6, hfx: 5.5, hfy: -1 + swing * 0.6, hbx: -5.5, hby: -1 - swing * 0.6, a1: -1.35 + flap, a2: -1.65 - flap, b1: 1.3 - flap, b2: 1.55 + flap, b3: 1.8 + flap };
  },
  roll: (spin) => ({ hx: -2.5, hy: -8.5, lean: 1.1, nod: 0.5, curl: 1, spin, fx: 2, fy: -4, bx: -1, by: -3.5, hfx: 1, hfy: 4, hbx: -1, hby: 4, na: 0.9, a1: -1.5, a2: -2.5, b1: -1.1, b2: -2.1, b3: -2.9 }),
  hurt: () => ({ hx: -2, hy: -8, lean: -0.5, nod: -0.35, fx: 5.5, fy: -3.5, bx: 2, by: -1, hfx: 5, hfy: -2, hbx: 3, hby: -3, a1: 0.9, a2: 1.3, b1: 1.2, b2: 1.9, b3: 2.5 }),
  sew: (t) => ({ hy: -6.4, lean: 0.28, fx: 5, bx: -4, hfx: 4 + Math.sin(t * 19) * 3, hfy: 0.5 - Math.abs(Math.sin(t * 9.5)) * 5, hbx: 4, hby: 2 }),
  cheer(t) {
    const hop = Math.abs(Math.sin(t * 5));
    return { hy: -7 - hop * 4, fx: 3, fy: -hop * 3.4, bx: -3, by: -hop * 3.4, hfx: 4, hfy: -5, hbx: -4, hby: -5, a1: -0.25, b1: 0.6, tall: 0.95 + hop * 0.1 };
  },
};

// 기술 한 가지의 모양. legs가 참이면 달리는 중에도 다리까지 이 자세를 씁니다.
const Moves = {
  // Q를 이어 누르면 찌르기, 올려 베기, 크게 내려치기가 이어집니다.
  stab: {
    time: 0.3, chain: 0.15, cancel: 0.1, step: 95, next: "slash", hit: [0.05, 0.13], power: 1, push: 90, box: [27, -3, 46, 24], sound: "stab", swish: [0.04, 0.12],
    frames: [
      [0, { hold: 1, na: 0.02, hfx: -4, hfy: 0.5, hbx: 4, hby: 1, lean: -0.12, hx: -2, hy: -6.8, fx: 3, bx: -4 }],
      [0.055, { hfx: 7, hfy: 0.6, hbx: -5, hby: 2, lean: 0.36, hx: 3, hy: -6, fx: 8.5, bx: -6, nod: -0.2, ...swept }],
      [0.17, { hfx: 6.5, lean: 0.3 }],
      [0.3, { hfx: 3, hfy: 2.5, lean: 0.12, na: 0.35, hx: 1, hy: -6.8, fx: 5, bx: -3 }],
    ],
  },
  slash: {
    time: 0.34, chain: 0.18, cancel: 0.12, step: 110, next: "smash", hit: [0.07, 0.17], power: 1, push: 90, lift: 90, box: [22, 8, 48, 46], sound: "slash", swish: [0.055, 0.18],
    frames: [
      [0, { hold: 1, na: 1.9, hfx: -2, hfy: 5, hbx: 3, hby: 2, lean: 0.32, hx: 0, hy: -5.6, fx: 6, bx: -5 }],
      [0.06, { na: 2.2, hfx: -3.5 }],
      [0.15, { na: -1.15, hfx: 5, hfy: -5, hbx: -5, hby: 3, lean: -0.12, hx: 2, hy: -8.6, fx: 6, bx: -4, nod: -0.25, a1: 0.5, a2: 0.8, b1: 0.8 }],
      [0.24, { na: -1.5, hfx: 4 }],
      [0.34, { na: -1.6, hfx: 2, hfy: -4, lean: 0, hx: 0, hy: -7 }],
    ],
  },
  // Q를 꾹 누르고 있는 동안 제자리에서 몰아 찌릅니다. 떼거나 most초가 지나면 pierce로 마무리합니다.
  flurry: {
    time: 9, cancel: 0, legs: true, still: true, beat: 0.085, most: 2.4, power: 0.45, push: 14, box: [30, 0, 58, 32], sound: null,
    pose(t) {
      const n = Math.floor(t / this.beat);
      const u = t / this.beat - n;
      // 짧게 당겼다가 쭉 뻗습니다. 높이와 각도는 찌를 때마다 다릅니다.
      const out = u < 0.45 ? Math.sin((u / 0.45) * Math.PI * 0.5) : Math.cos(((u - 0.45) / 0.55) * Math.PI * 0.5);
      const angle = this.angles[n % this.angles.length];
      return {
        hold: 1, na: angle, hfx: lerp(-3, 7.5, out), hfy: 0.5 + angle * 8, hbx: -4 - out, hby: 1.5, lean: 0.24 + out * 0.12, nod: -0.16,
        hx: 0.5 + out * 1.6, hy: -5.8 + out * 0.3, fx: 7, fy: 0, bx: -6, by: 0, a1: -0.8 + out * 0.2, a2: -1.2, b1: -0.4 + out * 0.2, b2: -0.9, b3: -1.4,
      };
    },
    angles: [-0.2, 0.12, -0.04, 0.24, -0.3, 0.04, 0.18, -0.12],
  },
  pierce: {
    time: 0.46, cancel: 0.26, legs: true, still: true, hit: [0.1, 0.19], power: 2, push: 240, lift: 90, box: [36, 0, 74, 30], sound: "smash", swish: [9, 9], shake: 4,
    frames: [
      [0, { hold: 1, na: 0, hfx: -4, hfy: 0, hbx: 5, hby: 1, lean: -0.24, hx: -3, hy: -6, fx: 4, bx: -6, nod: 0.05, a1: -0.4 }],
      [0.09, { hfx: -5.5, lean: -0.32, hx: -4, hy: -5.4 }],
      [0.14, { hfx: 8, hfy: 0.5, hbx: -6, hby: 1, lean: 0.58, hx: 4.5, hy: -5.2, fx: 10, bx: -7, nod: -0.4, ...swept }],
      [0.3, { lean: 0.52 }],
      [0.46, { na: 0.5, hfx: 3, hfy: 3, hbx: -2, hby: 4, lean: 0.12, hx: 1, hy: -7, fx: 4, bx: -2, nod: 0 }],
    ],
  },
  smash: {
    time: 0.46, chain: 0.34, cancel: 0.22, step: 150, next: "stab", legs: true, hit: [0.13, 0.22], power: 2, push: 210, lift: 130, box: [28, 6, 58, 54], sound: "smash", swish: [0.1, 0.23], shake: 4,
    frames: [
      [0, { hold: 1, na: -2.2, hfx: -2, hfy: -6, hbx: -2, hby: -5, lean: -0.3, hx: -2, hy: -9.5, fx: 5, fy: -4, bx: -3, by: -1 }],
      [0.1, { na: -2.75, hfx: -4, lean: -0.42, hy: -10.5 }],
      [0.18, { na: 0.5, hfx: 7, hfy: 1.5, hbx: 5, hby: 2, lean: 0.6, hx: 4, hy: -5.4, fx: 9, fy: 0, bx: -5, by: 0, nod: -0.35, ...swept }],
      [0.32, { na: 0.55 }],
      [0.46, { na: 0.8, hfx: 3, hfy: 3, hbx: -2, hby: 4, lean: 0.12, hx: 1, hy: -7, fx: 4, bx: -2 }],
    ],
  },
  rising: {
    time: 0.42, cancel: 0.2, legs: true, hit: [0.07, 0.2], power: 2, push: 25, lift: 290, box: [9, 0, 38, 66], sound: "slash", swish: [0.06, 0.2], hop: [0.07, -235],
    frames: [
      [0, { hold: 1, na: 0.6, hfx: 1, hfy: 5, hbx: -1, hby: 4, lean: 0.4, hx: -1, hy: -4.6, fx: 4, bx: -4 }],
      [0.07, { na: 0.4 }],
      [0.15, { na: -1.5, hfx: 2.5, hfy: -8, hbx: -4, hby: 4, lean: 0, hx: 0, hy: -9.4, fx: 2, fy: 0, bx: -3, by: 1, nod: -0.45, tall: 1.12, a1: -0.4, a2: -0.6 }],
      [0.42, { na: -1.6, tall: 1, fy: -3, by: -2 }],
    ],
  },
  // 공중에서 Q. 몸째로 한 바퀴 돕니다.
  whirl: {
    time: 0.38, cancel: 0.2, legs: true, hit: [0.04, 0.3], power: 1, push: 70, lift: 110, box: [0, 14, 66, 56], sound: "slash", swish: [0.02, 0.32], float: 70,
    frames: [
      [0, { hold: 1, na: -0.9, hfx: 4, hfy: -3, hbx: -4, hby: 2, lean: 0.1, hy: -9, fx: 3, fy: -5, bx: -3, by: -4, curl: 0.2, spin: -0.3 }],
      [0.3, { na: 0.1, hfx: 6, hfy: 0, spin: Math.PI * 2 }],
      [0.38, { na: 0.4, curl: 0 }],
    ],
  },
  // 공중에서 아래 + Q. 바늘을 발밑으로 세우고 꽂힙니다.
  plunge: {
    time: 9, cancel: 0.5, legs: true, hit: [0.12, 9], power: 1, push: 40, box: [0, 14, 26, 40], sound: "thread", swish: [9, 9],
    frames: [
      [0, { hold: 1, na: -0.4, hfx: 3, hfy: -5, hbx: 2, hby: -5, hy: -11, lean: 0.1, fx: 3, fy: -7, bx: -3, by: -7, spin: 0 }],
      [0.12, { na: 1.57, hfx: 0.5, hfy: 3, hbx: -0.5, hby: 3, hy: -13, lean: 0.12, fx: 3.5, fy: -8, bx: -4, by: -9, nod: 0.3, a1: -0.1, a2: 0, b1: 0.2, b2: 0.2, b3: 0.3 }],
    ],
  },
  // 내려꽂은 뒤 바늘을 짚고 버티다가 뽑습니다.
  planted: {
    time: 0.3, cancel: 0.08, legs: true, sound: null,
    frames: [
      [0, { hold: 1, na: 1.57, hfx: 2.5, hfy: 1, hbx: 1.5, hby: 1, hy: -4.4, lean: 0.35, fx: 6, bx: -5, nod: -0.3 }],
      [0.16, {}],
      [0.3, { na: 0.9, hfx: 2, hfy: 3, hy: -7, lean: 0.05, fx: 3, bx: -2, nod: 0 }],
    ],
  },
  // 구르다가 Q. 앞으로 길게 파고듭니다.
  lunge: {
    time: 0.36, cancel: 0.22, chain: 0.22, next: "slash", legs: true, hit: [0.02, 0.2], power: 2, push: 160, box: [22, -1, 54, 26], sound: "smash", swish: [9, 9], dash: [0.18, 380],
    frames: [
      [0, { hold: 1, na: 0, hfx: 7, hfy: 1, hbx: -6, hby: 0, lean: 0.85, hx: 2, hy: -6.4, fx: 8, fy: -1, bx: -7, by: -1.5, nod: -0.6, ...swept }],
      [0.2, { fy: 0, by: 0, hy: -5.6 }],
      [0.36, { lean: 0.2, hx: 1, hy: -7, fx: 4, bx: -3, hfx: 3, hfy: 3, na: 0.4, nod: 0 }],
    ],
  },
  // W. 어깨 뒤로 젖혔다가 바늘을 던집니다. 바늘은 frames의 0.13초에 손을 떠납니다.
  cast: {
    time: 0.24, cancel: 0.16, step: 0, sound: null, release: 0.13,
    frames: [
      [0, { hold: 1, na: -0.5, hfx: -3, hfy: -4, hbx: 5, hby: 0, lean: -0.2, hx: -2, hy: -6.8, fx: 5, bx: -4, nod: 0.1 }],
      [0.09, { na: -0.15, hfx: -5.5, hfy: -5, lean: -0.34 }],
      [0.14, { na: 0, hfx: 7, hfy: -0.5, hbx: -5, hby: 2, lean: 0.4, hx: 3, hy: -6, fx: 8, bx: -5, nod: -0.25, ...swept }],
      [0.24, { hfx: 7 }],
    ],
  },
  // 바늘이 나가 있는 동안 실을 쥐고 있습니다.
  reel: { time: 9, cancel: 0, sound: null, frames: [[0, { hfx: 6.5, hfy: 0, hbx: 4, hby: 1.5, lean: 0.12, hy: -6.4, fx: 5, bx: -4 }]] },
  // 걸린 상대를 두 손으로 확 당깁니다.
  yank: {
    time: 0.3, cancel: 0.18, legs: true, sound: null,
    frames: [
      [0, { hfx: 7, hfy: 0, hbx: 6, hby: 1, lean: 0.3, hx: 2, hy: -5.6, fx: 6, bx: -4 }],
      [0.09, { hfx: -4, hfy: -2, hbx: -5, hby: 0, lean: -0.55, hx: -4, hy: -5.4, fx: 5, bx: -6, nod: 0.25, a1: 0.7, a2: 1, b1: 1 }],
      [0.3, { hfx: 0, hfy: 1, lean: -0.1, hx: -1, hy: -7 }],
    ],
  },
  // 돌아온 바늘을 받아 등에 꽂습니다.
  catch: {
    time: 0.22, cancel: 0, sound: null,
    frames: [
      [0, { hold: 1, na: 0.1, hfx: 5, hfy: -3, lean: -0.08 }],
      [0.09, { na: -0.9, hfx: 0, hfy: -7, lean: -0.05 }],
      [0.22, { hold: 0, na: 0.9, hfx: -1, hfy: 0 }],
    ],
  },
  // 아래 + W. 바닥을 꿰매 덫을 놓습니다.
  trap: {
    time: 0.42, cancel: 0.26, legs: true, sound: null, still: true, cue: 0.14,
    frames: [
      [0, { hold: 1, na: 0.2, hfx: 0, hfy: -6, hbx: 2, hby: -4, lean: 0.05, hy: -8.5, fx: 5, bx: -4 }],
      [0.13, { na: 1.25, hfx: 6, hfy: 3, hbx: 5, hby: 4, lean: 0.75, hx: 1, hy: -4.6, fx: 6, bx: -5, nod: -0.4 }],
      [0.28, {}],
      [0.42, { na: 0.9, hfx: 2, hfy: 3, hbx: -2, hby: 4, lean: 0.1, hx: 0, hy: -7, fx: 3, bx: -2, nod: 0 }],
    ],
  },
  // 위 + W. 바늘로 하늘을 가리켜 글쇠를 부릅니다.
  rain: {
    time: 0.5, cancel: 0.3, legs: true, sound: null, still: true, cue: 0.14,
    frames: [
      [0, { hold: 1, na: 0.6, hfx: 2, hfy: 3, lean: 0.25, hy: -5.5, fx: 4, bx: -4 }],
      [0.14, { na: -1.45, hfx: 2, hfy: -8, hbx: -5, hby: 3, lean: -0.12, hy: -8.6, nod: -0.4, tall: 1.06, a1: -0.4, b1: 0.8 }],
      [0.36, {}],
      [0.5, { na: 0.9, hfx: 2, hfy: 2, lean: 0, hy: -7, nod: 0, tall: 1 }],
    ],
  },
  weight: {
    time: 0.46, cancel: 0.3, legs: true, sound: null, still: true, cue: 0.12,
    frames: [
      [0, { hold: 1, na: 0.6, hfx: 2, hfy: 3, lean: 0.25, hy: -5.5, fx: 4, bx: -4 }],
      [0.14, { na: -1.45, hfx: 2, hfy: -8, hbx: -5, hby: 3, lean: -0.12, hy: -8.6, nod: -0.4, tall: 1.06, a1: -0.4, b1: 0.8 }],
      [0.36, {}],
      [0.5, { na: 0.9, hfx: 2, hfy: 2, lean: 0, hy: -7, nod: 0, tall: 1 }],
    ],
  },
  // E. 몸을 웅크려 솜을 모읍니다.
  guard: {
    time: 0.3, cancel: 0.1, sound: null,
    frames: [
      [0, { hfx: 5, hfy: -2, hbx: -5, hby: -2, lean: 0, hy: -7.6 }],
      [0.12, { hfx: 3, hfy: 1, hbx: 3, hby: 2, lean: 0.25, hy: -5.4, nod: 0.25, tall: 0.94, a1: -0.3, b1: 0.2 }],
      [0.3, { hy: -7, lean: 0.05, nod: 0, tall: 1 }],
    ],
  },
  // 솜 방패를 두른 채 E를 다시 눌러 터뜨립니다.
  burst: {
    time: 0.36, cancel: 0.18, legs: true, sound: null, still: true, cue: 0.09,
    frames: [
      [0, { hy: -4.8, lean: 0.3, hfx: 2, hfy: 2, hbx: 2, hby: 2, tall: 0.88, fx: 3, bx: -3, nod: 0.3 }],
      [0.09, { hy: -5 }],
      [0.14, { hy: -10, lean: -0.08, hfx: 6, hfy: -5, hbx: -6, hby: -5, tall: 1.12, fx: 6, fy: -1, bx: -6, by: -1, nod: -0.25, a1: -0.9, b1: 1.2, b2: 1.5, b3: 1.7 }],
      [0.36, { hy: -7, tall: 1, fx: 3, fy: 0, bx: -2, by: 0, hfx: 3, hfy: 2, hbx: -3, hby: 2, nod: 0 }],
    ],
  },
  // R. 뛰어올라 조각보를 펼칩니다.
  quilt: {
    time: 0.62, cancel: 0.45, legs: true, sound: null, still: true, cue: 0.2, hop: [0.02, -170], float: 60,
    frames: [
      [0, { hold: 1, na: 0.4, hy: -5, lean: 0.35, hfx: 0, hfy: 4, hbx: 0, hby: 4, fx: 4, bx: -4 }],
      [0.18, { na: -1.5, hy: -9.5, lean: -0.1, hfx: 2, hfy: -8, hbx: -4, hby: -6, fx: 3, fy: -4, bx: -3, by: -3, nod: -0.35, spin: 0 }],
      [0.3, { na: -1.3, hfx: 7, hfy: -4, hbx: -7, hby: -4, a1: -1.2, a2: -1.5, b1: 1.2, b2: 1.5, b3: 1.8 }],
      [0.62, { na: 0.9, hfx: 3, hfy: 2, hbx: -3, hby: 2, nod: 0 }],
    ],
  },
};
const LEGS = new Set(["hx", "hy", "fx", "fy", "bx", "by", "tall"]);

// 앞 그림에 적힌 숫자는 다음 그림에서 바꾸기 전까지 이어집니다.
for (const move of Object.values(Moves)) {
  if (move.pose) continue;
  let last = {};
  for (const frame of move.frames) frame[1] = last = { ...last, ...frame[1] };
  const first = move.frames[0][1];
  for (const key in last) if (!(key in first)) for (const frame of move.frames) frame[1][key] ??= first[key] ?? REST[key];
}
function moveAt(move, t) {
  if (move.pose) return move.pose(t);
  const { frames } = move;
  let i = 0;
  while (i + 1 < frames.length && t >= frames[i + 1][0]) i++;
  const [from, a] = frames[i];
  if (i + 1 >= frames.length) return a;
  const [to, b] = frames[i + 1];
  // 빨리 튀어 나가 천천히 멈춥니다.
  const u = 1 - (1 - (t - from) / (to - from)) ** 2.2;
  return Object.fromEntries(Object.keys(a).map((key) => [key, lerp(a[key], b[key] ?? a[key], u)]));
}

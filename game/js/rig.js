// 누비의 몸. 미리 그린 그림을 바꿔 끼우지 않고, 관절의 자리를 받아 매 순간 도트로 찍습니다.
// 자세는 숫자 묶음이라서 어떤 동작에서 어떤 동작으로 넘어가도 중간 자세가 저절로 생깁니다.
// 좌표 (0, 0)은 발밑이고 x는 바라보는 쪽, y는 아래쪽이 양수입니다. 각도는 라디안입니다.
const REST = {
  hx: 0, hy: -7, lean: 0.04, nod: 0, curl: 0, spin: 0, tall: 1, // 엉덩이, 몸 기울기, 고개, 웅크림, 회전, 늘어남
  bx: -2, by: 0, fx: 3, fy: 0, // 뒷발, 앞발
  hbx: -2, hby: 4, hfx: 2, hfy: 4.5, // 어깨에서 본 뒷손, 앞손
  hold: 0, na: 0.9, // 바늘을 손에 쥔 정도(0이면 등), 바늘 끝이 가리키는 각도
  a1: -0.05, a2: -0.12, b1: 0.5, b2: 1.75, b3: 2.9, // 곧은 귀 두 마디, 꺾인 귀 세 마디
};

const INKS = [null, "#f0e2c8", "#b59c94", "#5e4a5c", "#2a2238", "#e08b46", "#a4543f", "#d42c38", "#7e1c38", "#d42c38", "#1e1828", "#e4e8ee", "#7e869c"];
const INKS_NIGHT = [null, "#4b4460", "#342d48", "#211b32", "#171226", "#7a4a48", "#4e2f40", "#a02238", "#561830", "#ff4a4f", "#120d1c", "#8d95b0", "#474a66"];
const INK = { cream: 1, shade: 2, deep: 3, patch: 5, patchDark: 6, red: 7, redDark: 8, eye: 9, hole: 10, needle: 11, needleDark: 12 };
const SWISH = 13; // 휘두른 자국은 13, 14, 15번

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

// 옆머리의 줄마다 시작 칸과 너비
const HEAD = [[4, 7], [2, 10], [1, 12], [0, 14], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [1, 13], [2, 11]];
const HEAD_SHADE = [1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 5];

const RIG = { w: 184, h: 136, ox: 92, oy: 96 };

class Rig {
  constructor() {
    this.canvas = document.createElement("canvas");
    [this.canvas.width, this.canvas.height] = [RIG.w, RIG.h];
    this.g = this.canvas.getContext("2d");
    this.image = this.g.createImageData(RIG.w, RIG.h);
    this.ink = new Uint8Array(RIG.w * RIG.h);
    this.pose = { ...REST };
    this.gap = {};
    this.id = "";
    this.ease = 0.06;
    this.turn = 1;
    this.chains = null;
    this.swish = [];
  }

  // 목표 자세로 다가갑니다. 동작 이름이 바뀌면 지금 자세와의 차이를 기억해 두고 천천히 없앱니다.
  follow(target, id, face, dt, ease = 0.06) {
    if (id !== this.id) {
      for (const k in REST) this.gap[k] = this.pose[k] - target[k];
      this.gap.spin = wrap(this.gap.spin);
      this.gap.na = wrap(this.gap.na);
      this.id = id;
      this.ease = ease;
    }
    const keep = Math.exp(-dt / this.ease);
    for (const k in REST) {
      this.gap[k] *= keep;
      this.pose[k] = target[k] + this.gap[k];
    }
    this.turn = clamp(this.turn + Math.sign(face - this.turn) * dt * 15, -1, 1);
    if (Math.abs(face - this.turn) < dt * 15) this.turn = face;
  }

  // 자세의 숫자를 관절의 자리로 바꿉니다.
  joints() {
    const p = this.pose;
    const [cs, sn] = [Math.cos(p.spin), Math.sin(p.spin)];
    const wide = 1 / Math.sqrt(p.tall);
    const at = (x, y) => {
      const [sx, sy] = [x * wide, y * p.tall + 10];
      return [(sx * cs - sy * sn) * this.turn, sx * sn + sy * cs - 10];
    };
    const up = [Math.sin(p.lean), -Math.cos(p.lean)];
    const along = (n) => [p.hx + up[0] * n, p.hy + up[1] * n];
    const [chest, neck] = [along(4.5), along(5.5)];
    const tilt = p.lean * 0.45 + p.nod;
    const far = 7 - p.curl * 3.5;
    const head = [neck[0] + Math.sin(tilt) * far + 0.6, neck[1] - Math.cos(tilt) * far];
    // 웅크리면 머리와 팔다리가 몸 가운데로 모입니다.
    const tuck = (q, amount) => q.map((v, i) => lerp(v, [0, -9.5][i], p.curl * amount));
    head.splice(0, 2, ...tuck(head, 0.55));
    const onHead = (x, y) => at(head[0] + x * Math.cos(tilt) - y * Math.sin(tilt), head[1] + x * Math.sin(tilt) + y * Math.cos(tilt));
    const hand = [chest[0] + p.hfx, chest[1] + p.hfy];
    const dir = [Math.cos(p.na), Math.sin(p.na)];
    const grip = [lerp(chest[0] - 5, hand[0] + dir[0] * 8, p.hold), lerp(chest[1] + 1, hand[1] + dir[1] * 8, p.hold)];
    const knee = (foot, bend) => {
      const [dx, dy] = [foot[0] - p.hx, foot[1] - p.hy];
      const reach = Math.max(0.1, Math.hypot(dx, dy));
      const out = Math.sqrt(Math.max(0, 5.4 ** 2 - (reach / 2) ** 2)) * bend;
      return [p.hx + dx / 2 + (dy / reach) * out, p.hy + dy / 2 - (dx / reach) * out];
    };
    const foot = (x, y) => {
      // 다리가 늘어나지 않도록 닿는 데까지만 뻗습니다.
      const [dx, dy] = [x - p.hx, y - p.hy];
      const reach = Math.hypot(dx, dy);
      const k = reach > 10.8 ? 10.8 / reach : 1;
      return [p.hx + dx * k, p.hy + dy * k];
    };
    const [back, front] = [foot(p.bx, p.by), foot(p.fx, p.fy)];
    return {
      hip: at(p.hx, p.hy), chest: at(...chest), neck: at(...neck), nape: at(neck[0] - 3, neck[1]), head: at(...head), middle: at(0, -10),
      eye: onHead(4.2, 1), earA: onHead(-2.5, -4.5), earB: onHead(3, -4.5), tilt: tilt + p.spin,
      belly: at(p.hx + 2.2 + up[0] * 2, p.hy + up[1] * 2),
      kneeB: at(...tuck(knee(back, 1), 0.6)), footB: at(...tuck(back, 0.5)), kneeF: at(...tuck(knee(front, 1), 0.6)), footF: at(...tuck(front, 0.5)),
      handB: at(chest[0] + p.hbx, chest[1] + p.hby), handF: at(...hand),
      tip: at(grip[0] + dir[0] * 12, grip[1] + dir[1] * 12), eyelet: at(grip[0] - dir[0] * 10, grip[1] - dir[1] * 10),
      grip: at(...grip),
    };
  }

  // 귀, 목도리, 바늘귀의 실은 몸을 뒤따라오며 흔들립니다. 자리는 게임 속 좌표로 기억합니다.
  sway(x, y, dt, windX = 0) {
    const j = (this.at = this.joints());
    const world = ([a, b]) => [x + a, y + b];
    const p = this.pose;
    if (!this.chains || Math.hypot(this.chains.x - x, this.chains.y - y) > 50) {
      const line = (from, n, dx, dy) => Array.from({ length: n }, (_, i) => ({ x: from[0] + dx * (i + 1), y: from[1] + dy * (i + 1), px: from[0] + dx * (i + 1), py: from[1] + dy * (i + 1) }));
      this.chains = { earA: line(world(j.earA), 2, 0, -4), earB: line(world(j.earB), 3, 1, -2), scarf: line(world(j.nape), 7, -1.4 * this.turn, 1), thread: line(world(j.eyelet), 5, 0, 2) };
    }
    Object.assign(this.chains, { x, y });
    const ear = (chain, base, angles, lengths) => {
      let from = world(base);
      chain.forEach((q, i) => {
        const a = angles[i] + j.tilt;
        const goal = [from[0] + Math.sin(a) * lengths[i] * this.turn, from[1] - Math.cos(a) * lengths[i]];
        const [vx, vy] = [(q.x - q.px) * 0.72, (q.y - q.py) * 0.72];
        [q.px, q.py] = [q.x, q.y];
        q.x += vx + (goal[0] - q.x) * 0.3;
        q.y += vy + (goal[1] - q.y) * 0.3;
        const far = Math.hypot(q.x - from[0], q.y - from[1]) || 1;
        q.x = from[0] + ((q.x - from[0]) / far) * lengths[i];
        q.y = Math.min(y - 2, from[1] + ((q.y - from[1]) / far) * lengths[i]);
        from = [q.x, q.y];
      });
    };
    ear(this.chains.earA, j.earA, [p.a1, p.a2], [4.6, 4.4]);
    ear(this.chains.earB, j.earB, [p.b1, p.b2, p.b3], [4, 3.6, 3]);
    const cloth = (chain, base, length, weight) => {
      const from = world(base);
      chain.forEach((q, i) => {
        const [vx, vy] = [(q.x - q.px) * 0.9, (q.y - q.py) * 0.9];
        [q.px, q.py] = [q.x, q.y];
        q.x += vx + windX * dt + Math.sin(this.clock * 5 - i) * 0.035;
        q.y += vy + weight;
      });
      for (let k = 0; k < 3; k++) {
        let last = { x: from[0], y: from[1] };
        for (const q of chain) {
          const far = Math.hypot(q.x - last.x, q.y - last.y) || 1;
          if (far > length) {
            q.x = last.x + ((q.x - last.x) / far) * length;
            q.y = last.y + ((q.y - last.y) / far) * length;
          }
          // 옥상 바닥 아래로는 늘어지지 않습니다.
          q.y = Math.min(q.y, y - 1);
          last = q;
        }
      }
    };
    this.clock = (this.clock ?? 0) + dt;
    cloth(this.chains.scarf, j.nape, 2.7, 0.14);
    cloth(this.chains.thread, j.eyelet, 2.2, 0.16);
  }

  // 휘두르는 동안 바늘이 지나간 자리를 모읍니다.
  mark(on, x, y) {
    for (const m of this.swish) m.age++;
    this.swish = this.swish.filter((m) => m.age < 7);
    if (!on) {
      this.swishing = false;
      return;
    }
    const { grip, tip } = this.at;
    this.swish.push({ x, y, gx: grip[0], gy: grip[1], a: Math.atan2(tip[1] - grip[1], tip[0] - grip[0]), n: Math.hypot(tip[0] - grip[0], tip[1] - grip[1]), age: 0, joined: this.swishing });
    this.swishing = true;
  }

  put(x, y, w, h, color) {
    x = Math.round(x) + RIG.ox;
    y = Math.round(y) + RIG.oy;
    for (let b = Math.max(0, y); b < Math.min(this.bottom, y + h); b++) for (let a = Math.max(0, x); a < Math.min(RIG.w, x + w); a++) this.ink[b * RIG.w + a] = color;
  }
  // 점들을 이은 굵은 선. 뒤쪽 한 줄은 그늘 색입니다.
  limb(points, from, to, light, shade = light) {
    const front = this.turn >= 0 ? 1 : 0;
    for (const pass of shade === light ? [0] : [0, 1])
      for (let k = 0; k + 1 < points.length; k++) {
        const [[x0, y0], [x1, y1]] = [points[k], points[k + 1]];
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
        for (let i = 0; i <= n; i++) {
          const w = Math.max(1, Math.round(lerp(from, to, (k + i / n) / (points.length - 1))));
          const [x, y] = [lerp(x0, x1, i / n) - w / 2, lerp(y0, y1, i / n) - w / 2];
          if (pass === 0) this.put(x, y, w, w, shade);
          else if (w > 1) this.put(Math.round(x) + front, y, w - 1, w, light);
        }
      }
  }
  quad(points, color) {
    const xs = points.map((q) => q[0]);
    const ys = points.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++)
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, k = points.length - 1; i < points.length; k = i++) {
          const [[ax, ay], [bx, by]] = [points[i], points[k]];
          if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
        }
        if (inside) this.put(x, y, 1, 1, color);
      }
  }

  // 관절 자리대로 도트를 찍습니다. needle이 거짓이면 바늘이 손을 떠난 상태입니다.
  render(x, y, dawn, { needle = true, blink = false, floor = false } = {}) {
    if (!this.at) return;
    const { at: j, pose: p, turn, chains } = this;
    const local = (q) => [q.x - x, q.y - y];
    const front = turn >= 0;
    this.ink.fill(0);
    // 바닥에 서 있을 때는 바닥 아래로 내려간 도트를 찍지 않습니다. 꽂은 바늘도 바닥에 박혀 보입니다.
    this.bottom = floor ? RIG.oy : RIG.h;

    // 휘두른 자국. 바늘이 지나간 각도를 잘게 나누어 초승달 모양으로 채웁니다.
    for (let i = 1; i < this.swish.length; i++) {
      const [a, b] = [this.swish[i - 1], this.swish[i]];
      if (!b.joined) continue;
      const swing = wrap(b.a - a.a);
      const edge = (t) => {
        const angle = a.a + swing * t;
        const [gx, gy, n] = [lerp(a.x + a.gx, b.x + b.gx, t) - x, lerp(a.y + a.gy, b.y + b.gy, t) - y, lerp(a.n, b.n, t)];
        const inner = 0.35 + b.age * 0.1;
        return [[gx + Math.cos(angle) * n * inner, gy + Math.sin(angle) * n * inner], [gx + Math.cos(angle) * (n + 1), gy + Math.sin(angle) * (n + 1)]];
      };
      const steps = Math.max(1, Math.ceil(Math.abs(swing) / 0.16));
      for (let k = 0; k < steps; k++) {
        const [e0, e1] = [edge(k / steps), edge((k + 1) / steps)];
        this.quad([e0[0], e0[1], e1[1], e1[0]], SWISH + Math.min(2, Math.floor(b.age / 2)));
      }
    }

    const drawNeedle = () => {
      if (!needle) return;
      const [[ex, ey], [tx, ty]] = [j.eyelet, j.tip];
      this.limb([j.eyelet, ...chains.thread.map(local)], 1, 1, INK.red);
      this.limb([[ex, ey + 1], [lerp(ex, tx, 0.75), lerp(ey, ty, 0.75) + 1]], 1, 1, INK.needleDark);
      this.limb([[ex, ey], [tx, ty]], 2, 1, INK.needle);
      this.put(ex - 2, ey - 2, 4, 4, INK.needle);
      this.put(ex - 1, ey - 1, 2, 2, INK.hole);
    };
    const shoe = (foot, color) => this.put(foot[0] + (front ? 0 : -2), foot[1] - 1.5, 3, 2, color);

    this.limb([j.chest, j.handB], 2, 3, INK.shade, INK.deep);
    if (p.curl > 0.5) drawNeedle();
    this.limb([j.hip, j.kneeB, [j.footB[0], j.footB[1] - 1.5]], 3, 3, INK.shade, INK.deep);
    shoe(j.footB, INK.deep);
    this.limb([j.nape, ...chains.scarf.map(local)], 3, 2, INK.red, INK.redDark);
    if (p.curl > 0.25) {
      // 웅크리면 몸이 솜뭉치가 됩니다.
      const size = 5 + p.curl * 3.8;
      for (let b = -Math.ceil(size); b <= size; b++)
        for (let a = -Math.ceil(size); a <= size; a++) if (a * a + b * b <= size * size) this.put(j.middle[0] + a, j.middle[1] + 1 + b, 1, 1, a * (front ? 1 : -1) * 0.8 - b < -4 ? INK.shade : INK.cream);
    }
    this.limb([j.neck, j.hip], 7, 8, INK.cream, INK.shade);
    this.put(j.belly[0] - 1, j.belly[1] - 1, 2, 2, INK.patch);
    this.put(j.belly[0] - 1, j.belly[1] + 1, 2, 1, INK.patchDark);
    this.limb([j.hip, j.kneeF, [j.footF[0], j.footF[1] - 1.5]], 3, 3, INK.cream, INK.shade);
    shoe(j.footF, INK.cream);
    if (p.hold < 0.5 && p.curl <= 0.5) drawNeedle();
    this.limb([j.earA, ...chains.earA.map(local)], 4, 4, INK.cream, INK.shade);
    const [hx, hy] = [Math.round(j.head[0]) - 7, Math.round(j.head[1]) - 5];
    HEAD.forEach(([start, width], i) => {
      const from = front ? start : 15 - start - width;
      this.put(hx + from, hy + i, width, 1, INK.cream);
      this.put(front ? hx + from : hx + from + width - HEAD_SHADE[i], hy + i, HEAD_SHADE[i], 1, INK.shade);
    });
    this.limb([j.earB, ...chains.earB.map(local)], 4, 3, INK.cream, INK.shade);
    if (blink) this.put(j.eye[0] - 1, j.eye[1], 2, 1, INK.deep);
    else this.put(j.eye[0] - 1, j.eye[1] - 1, 2, 2, INK.eye);
    // 목도리
    const [nx, ny] = j.neck;
    const [ax, ay] = [Math.cos(p.lean * 0.7 + p.spin), Math.sin(p.lean * 0.7 + p.spin)];
    this.limb([[nx - ax * 4 * turn, ny - ay * 4 + 1], [nx + ax * 4 * turn, ny + ay * 4 + 1]], 2, 2, INK.redDark);
    this.limb([[nx - ax * 4 * turn, ny - ay * 4], [nx + ax * 4 * turn, ny + ay * 4]], 2, 2, INK.red);
    if (p.hold >= 0.5 && p.curl <= 0.5) drawNeedle();
    this.limb([[j.chest[0], j.chest[1] + 0.5], j.handF], 2, 3, INK.cream, INK.shade);

    // 색을 입히고, 밤에는 가장자리에 청록 빛을 두릅니다.
    const key = Math.round(dawn * 20);
    if (key !== this.paintKey) {
      this.paintKey = key;
      this.colors = INKS.map((hex, i) => hex && blend(channels(INKS_NIGHT[i]), channels(hex), 0.68 + 0.32 * dawn));
    }
    const { data } = this.image;
    const edge = (1 - dawn) * 0.55;
    const [rim, ruby, top] = [channels("#8fe3dc"), channels("#f0485a"), channels("#c4d4e8")];
    const swish = [channels("#f4fdff"), channels("#a8e4f4"), channels("#5c9cd8")];
    for (let i = 0; i < this.ink.length; i++) {
      const ink = this.ink[i];
      const k = i * 4;
      if (!ink) {
        data[k + 3] = 0;
        continue;
      }
      let color;
      if (ink >= SWISH) {
        color = swish[ink - SWISH];
        data[k + 3] = [225, 165, 95][ink - SWISH];
      } else {
        const empty = (n) => !this.ink[n] || this.ink[n] >= SWISH;
        color = this.colors[ink];
        if (empty(i + (front ? 1 : -1))) color = blend(color, ink === INK.red || ink === INK.redDark ? ruby : rim, edge);
        else if (empty(i - RIG.w)) color = blend(color, top, edge * 0.35);
        data[k + 3] = 255;
      }
      [data[k], data[k + 1], data[k + 2]] = color;
    }
    this.g.putImageData(this.image, 0, 0);
  }
}

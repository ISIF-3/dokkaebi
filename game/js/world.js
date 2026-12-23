// 옥상 지형과 부딪히는 계산
class World {
  constructor(level) {
    this.solids = [...level.roofs.map((r) => ({ ...r, h: H + 200 - r.y })), ...level.blocks];
    this.planks = level.planks;
    this.walls = [];
    this.width = level.width;
  }
  boxes() {
    return this.walls.length ? [...this.solids, ...this.walls] : this.solids;
  }
  // 발밑이 (x, y)인 너비 w, 높이 h의 몸이 들어갈 자리가 비어 있는지
  free(x, y, w, h) {
    return !this.boxes().some((b) => x + w / 2 > b.x && x - w / 2 < b.x + b.w && y > b.y && y - h < b.y + b.h);
  }
  move(it, dt, dropping = false) {
    const half = it.w / 2;
    it.x += it.vx * dt;
    for (const b of this.boxes()) {
      if (it.y <= b.y || it.y - it.h >= b.y + b.h || it.x + half <= b.x || it.x - half >= b.x + b.w) continue;
      it.x = it.x < b.x + b.w / 2 ? b.x - half : b.x + b.w + half;
      it.vx = 0;
    }
    it.x = Math.max(half, Math.min(this.width - half, it.x));
    const before = it.y;
    it.y += it.vy * dt;
    it.onGround = false;
    for (const b of this.boxes()) {
      if (it.x + half <= b.x || it.x - half >= b.x + b.w || it.y <= b.y || it.y - it.h >= b.y + b.h) continue;
      if (it.vy >= 0) {
        it.y = b.y;
        it.onGround = true;
      } else it.y = b.y + b.h + it.h;
      it.vy = 0;
    }
    if (it.vy >= 0 && !dropping)
      for (const p of this.planks)
        if (it.x + half > p.x && it.x - half < p.x + p.w && before <= p.y + 0.01 && it.y >= p.y) {
          it.y = p.y;
          it.vy = 0;
          it.onGround = true;
        }
  }
  onPlank(it) {
    return it.onGround && this.planks.some((p) => Math.abs(it.y - p.y) < 1 && it.x + it.w / 2 > p.x && it.x - it.w / 2 < p.x + p.w);
  }
  // (x, y)에 디딜 단단한 바닥이 있는지
  standing(x, y) {
    return this.boxes().some((b) => x > b.x && x < b.x + b.w && Math.abs(b.y - y) < 3) || this.planks.some((p) => x > p.x && x < p.x + p.w && Math.abs(p.y - y) < 3);
  }
  // 발밑 far 안에 디딜 곳이 있는지
  near(it, far) {
    const over = (b) => it.x + it.w / 2 > b.x && it.x - it.w / 2 < b.x + b.w && b.y >= it.y - 1 && b.y <= it.y + far;
    return this.boxes().some(over) || this.planks.some(over);
  }
  floorAhead(it) {
    const x = it.x + it.face * (it.w / 2 + 3);
    return this.boxes().some((b) => x > b.x && x < b.x + b.w && Math.abs(b.y - it.y) < 3) && this.free(x, it.y, 4, it.h - 2);
  }
  // 떨어진 뒤 돌아올 만한 단단한 자리인지
  safeSpot(it) {
    return this.solids.some((b) => Math.abs(b.y - it.y) < 1 && it.x > b.x + 14 && it.x < b.x + b.w - 14) && this.free(it.x, it.y, it.w, 26);
  }
}

// 누비가 내놓는 것들. 실에 묶인 바늘, 바닥에 놓은 바느질 덫, 솜으로 만든 분신, 저울추.

// 두 점을 잇는 실. slack은 늘어진 정도, wave는 출렁이는 정도입니다.
function drawThread(x0, y0, x1, y1, slack, wave, time) {
  const n = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
  let last = [x0, y0];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const y = lerp(y0, y1, t) + Math.sin(Math.PI * t) * slack + Math.sin(t * 11 - time * 34) * wave * Math.sin(Math.PI * t);
    const next = [lerp(x0, x1, t), y];
    View.line(last[0], last[1] + 1, next[0], next[1] + 1, "#7e1c38");
    View.line(...last, ...next, "#f0485a");
    last = next;
  }
}

// W. 던진 바늘이 상대에게 걸리면 실을 감아 끌어당기고, 빗나가면 손으로 되돌아옵니다.
class Hook {
  constructor(nubi) {
    const [x, y] = nubi.hand();
    Object.assign(this, { nubi, x: x + nubi.face * 12, y, dir: nubi.face, state: "out", clock: 0, foe: null, slack: 0, wave: 6, spin: 0, speed: 260, gone: false });
    this.from = this.x;
  }
  go(state) {
    this.state = state;
    this.clock = 0;
  }
  update(dt, game) {
    this.clock += dt;
    const { nubi } = this;
    if (this.state === "out") {
      const t = Math.min(1, this.clock / 0.27);
      this.x = this.from + this.dir * TUNE.reach * (1 - (1 - t) ** 2.4);
      this.slack = 2 + t * 5;
      this.wave = 6 * (1 - t);
      const body = { x: this.x + this.dir * 4, y: this.y + 7, w: 26, h: 14 };
      const foe = game.foes.filter((f) => f.hp > 0 && f.state !== "wait" && touching(body, f.body())).sort((a, b) => Math.abs(a.x - nubi.x) - Math.abs(b.x - nubi.x))[0];
      if (foe && foe.damage(1, this.dir, game, { push: 0 })) {
        if (foe.gone) this.go("back");
        else {
          this.foe = foe;
          foe.held = !foe.boss;
          this.go("wrap");
          Sound.play("wrap");
        }
      } else if (!game.world.free(this.x + this.dir * 12, this.y + 2, 4, 4)) {
        game.sparkle(this.x + this.dir * 12, this.y, 6, "#e4e8ee");
        Sound.play("block");
        this.go("back");
      } else if (t >= 1) this.go("back");
    } else if (this.state === "wrap") {
      // 실이 상대를 세 바퀴 감는 동안 팽팽해집니다.
      this.stick();
      this.slack *= 0.7;
      this.wave = 0;
      if (this.clock > 0.17) {
        nubi.act("yank", game);
        this.go("pull");
        this.start = { x: this.foe.x, y: this.foe.y };
        Sound.play("pull");
        View.shake = 3;
        if (this.foe.boss) {
          this.foe.damage(2, -this.dir, game);
          this.foe.bind(1.8);
          nubi.warm(8);
        }
      }
    } else if (this.state === "pull") {
      const { foe } = this;
      const t = Math.min(1, this.clock / (foe.boss ? 0.16 : 0.22));
      if (!foe.fixed) {
        const u = t * t * (3 - 2 * t);
        const goal = nubi.x + this.dir * 30;
        // 이미 가까이 있던 상대는 제자리에서 묶기만 합니다.
        if ((this.start.x - goal) * this.dir > 0) foe.x = lerp(this.start.x, goal, u);
        const floor = nubi.y - (foe instanceof Wisp ? 8 : 0);
        foe.y = lerp(this.start.y, floor, u) - Math.sin(Math.PI * t) * 14;
      }
      this.stick();
      this.slack = 0;
      if (t >= 1) {
        if (!foe.boss) {
          foe.held = false;
          foe.settle?.();
          foe.damage(1, 0, game, { push: 0, lift: 60 });
          foe.bind(1.3);
          nubi.warm(8);
        }
        this.foe = null;
        this.go("back");
      }
    } else {
      // 감긴 실에 끌려 손으로 돌아옵니다.
      const [hx, hy] = nubi.hand();
      const [dx, dy] = [hx - this.x, hy - this.y];
      const far = Math.hypot(dx, dy);
      this.speed += 2600 * dt;
      this.slack = Math.min(9, far / 14);
      this.wave = Math.min(3, far / 40);
      this.spin += dt * 26 * this.dir;
      const go = Math.min(far, this.speed * dt);
      if (far < 15 || go >= far - 2) {
        this.gone = true;
        nubi.regain(game);
      } else {
        this.x += (dx / far) * go;
        this.y += (dy / far) * go;
      }
    }
  }
  stick() {
    const body = this.foe.body();
    this.x = this.foe.x - this.dir * Math.min(10, body.w * 0.25);
    this.y = this.foe.y - Math.min(30, body.h * 0.5);
  }
  draw(camera, game) {
    const [hx, hy] = this.nubi.hand();
    const x = this.x - camera;
    const angle = this.state === "back" ? this.spin : 0;
    const [ex, ey] = [x - Math.cos(angle) * 14 * this.dir, this.y - Math.sin(angle) * 14 * this.dir];
    drawThread(hx - camera, hy, ex, ey, this.slack, this.wave, game.time);
    View.sprite("needle", x, this.y, { flip: this.dir < 0, angle: angle * this.dir });
    if (this.state === "out") for (const [dy, n] of [[-3, 16], [3, 11]]) View.rect(x - this.dir * (18 + n / 2) - n / 2, this.y + dy, n, 1, "#e8fbff", 0.5 * (1 - this.clock / 0.27));
    if (this.foe) this.foe.drawThread(camera, this.state === "wrap" ? this.clock / 0.17 : 1);
  }
}

// 아래 + W. 바닥에 꿰맨 실이 밟은 상대를 옭아맵니다.
class Trap {
  constructor(nubi, game) {
    Object.assign(this, { x: nubi.x + nubi.face * 16, y: nubi.y, dir: nubi.face, clock: 0, sprung: 0, gone: false });
    // 옥상 끝을 넘지 않는 데까지만 꿰맵니다.
    this.stitches = [];
    for (let i = 0; i < 9; i++) {
      const at = this.x + this.dir * i * 10;
      if (!game.world.standing(at, this.y)) break;
      this.stitches.push(at);
    }
    if (!this.stitches.length) this.gone = true;
  }
  update(dt, game) {
    this.clock += dt;
    if (this.sprung > 0) {
      this.sprung -= dt;
      if (this.sprung <= 0) this.gone = true;
      return;
    }
    if (this.clock > 6) this.gone = true;
    const [from, to] = [Math.min(...this.stitches) - 6, Math.max(...this.stitches) + 6];
    const caught = game.foes.filter((f) => f.hp > 0 && !f.held && !["wait", "air"].includes(f.state) && Math.abs(f.y - this.y) < 26 && f.x + f.w / 2 > from && f.x - f.w / 2 < to);
    if (this.clock < 0.25 || !caught.length) return;
    this.sprung = 0.45;
    Sound.play("wrap");
    View.shake = 4;
    for (const foe of caught) {
      foe.damage(2, 0, game, { push: 0 });
      if (!foe.gone) foe.bind(2.6);
      game.nubi.warm(6);
    }
  }
  draw(camera) {
    const fade = this.clock > 5 && Math.floor(this.clock * 8) % 2 ? 0.35 : 1;
    this.stitches.forEach((at, i) => {
      if (this.clock < i * 0.025) return;
      const x = at - camera;
      if (this.sprung > 0) {
        // 땀이 풀려 튀어 오르며 서로 엇걸립니다.
        const t = 1 - this.sprung / 0.45;
        const h = Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5) * 34 * (1 - Math.max(0, t - 0.6) * 1.5);
        View.line(x - 8, this.y, x + 8, this.y - h, "#f0485a", 1 - t * 0.6);
        View.line(x + 8, this.y, x - 8, this.y - h, "#d42c38", 1 - t * 0.6);
        return;
      }
      View.line(x - 3, this.y - 3, x + 3, this.y + 1, "#f0485a", fade);
      View.line(x + 3, this.y - 3, x - 3, this.y + 1, "#d42c38", fade);
    });
    if (!this.sprung) View.glow(this.stitches[Math.floor(this.stitches.length / 2)] - camera, this.y - 2, 46, 9, "#ff6a5a", 0.35 * fade);
  }
}

// 아래 + E. 적이 진짜 누비로 착각합니다.
class Decoy {
  constructor(nubi) {
    Object.assign(this, { x: nubi.x, y: nubi.y, face: nubi.face, w: 14, h: 26, clock: 0, life: 5, gone: false });
  }
  update(dt, game) {
    this.clock += dt;
    this.life -= dt;
    for (const foe of game.foes)
      if (foe.hp > 0 && foe.dangerous() && !foe.held && foe.bound <= 0 && touching(this, foe.body())) {
        this.life -= dt * 2.5;
        if (Math.random() < 0.2) game.cotton(this.x, this.y - 12, 1);
      }
    if (this.life > 0) return;
    this.gone = true;
    game.burst(this.x, this.y, 52, 1);
  }
  draw(camera) {
    const pop = Math.min(1, this.clock * 6);
    const wobble = Math.sin(this.clock * 9) * 0.04 + (this.life < 1 ? Math.sin(this.clock * 40) * 0.05 : 0);
    View.sprite("nubi_front_day", this.x - camera, this.y, { flip: this.face < 0, flash: 0.45, sx: (1.5 - pop * 0.5) - wobble, sy: 0.4 + pop * 0.6 + wobble });
    View.glow(this.x - camera, this.y - 14, 24, 24, "#fff0dc", 0.3);
  }
}

// 위 + E. 눈금에게 배운 기술. 앞쪽 위에서 무거운 저울추가 떨어집니다.
class Weight {
  constructor(nubi) {
    Object.assign(this, { x: nubi.x + nubi.face * 50, y: nubi.y - 118, w: 20, h: 22, vx: 0, vy: 40, clock: 0, landed: 0, hits: new Set(), gone: false });
  }
  update(dt, game) {
    this.clock += dt;
    if (this.landed > 0) {
      this.landed -= dt;
      if (this.landed <= 0) {
        this.gone = true;
        game.cotton(this.x, this.y - 10, 12);
      }
      return;
    }
    this.vy += 1500 * dt;
    game.world.move(this, dt);
    for (const foe of game.foes) {
      if (this.hits.has(foe) || !touching(this, foe.body())) continue;
      this.hits.add(foe);
      if (foe.damage(4, 0, game, { push: 0 })) game.nubi.warm(8);
    }
    if (this.onGround) {
      this.landed = 0.7;
      game.shock(this.x, this.y, 64, 2);
    } else if (this.y > H + 40) this.gone = true;
  }
  draw(camera) {
    View.sprite("weight_good", this.x - camera, this.y - 11, { alpha: this.landed > 0 ? Math.min(1, this.landed * 4) : 1 });
  }
}

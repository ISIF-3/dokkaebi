// 먹물 방울, 푸른 도깨비불, 그리고 그믐패의 감투와 쿵쿵
const touching = (a, b) => Math.abs(a.x - b.x) * 2 < a.w + b.w && a.y > b.y - b.h && b.y > a.y - a.h;

// 날아가는 것. y는 아래쪽 끝입니다.
class Shot {
  constructor(look, x, y, vx, vy, { good = false, life = 3, w = 8, h = 8, fall = 0, breaks = true, spin = 0, wait = 0, power = 1 } = {}) {
    Object.assign(this, { look, x, y, vx, vy, good, life, w, h, fall, breaks, spin, wait, power, angle: 0, hits: new Set(), startX: x, startY: y });
  }
  update(dt, game) {
    if (this.wait > 0) return void (this.wait -= dt);
    this.life -= dt;
    this.vy += this.fall * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.angle += this.spin * dt;
    if (this.good) {
      for (const foe of game.foes)
        if (!this.hits.has(foe) && touching(this, foe.body())) {
          this.hits.add(foe);
          if (foe.damage(this.power, Math.sign(this.vx), game, { push: 40 })) {
            game.nubi.warm(4);
            game.spark(this.x, this.y - 6, 1);
            this.life = 0;
          }
        }
    } else if (touching(this, { ...game.nubi, h: game.nubi.h - 3 })) {
      if (game.nubi.damage(this.x, game)) this.life = 0;
    }
    if (this.look !== "wave" && !game.world.free(this.x, this.y, 2, 2)) {
      this.life = 0;
      if (this.good) game.sparkle(this.x, this.y - 4, 4, "#ffb45c");
      else game.dust(this.x, this.y, 3);
    }
  }
  draw(camera, game) {
    const x = this.x - camera;
    if (this.wait > 0) {
      if (this.good) return;
      if (Math.floor(this.wait * 12) % 2) View.rect(x - 5, 26, 10, 2, "#6cc3f5", 0.9);
      View.rect(x, 28, 1, 230, "#6cc3f5", 0.16);
      return;
    }
    if (this.look === "wave") {
      for (let i = 0; i < 4; i++) {
        const h = Math.round((this.h - i * 4) * (0.8 + 0.2 * Math.sin(game.time * 30 + i)));
        View.rect(x - Math.sign(this.vx) * i * 5 - 2, this.y - h, 5, h, ["#e0f6ff", "#6cc3f5", "#2f7fe0", "#1c3f80"][i]);
      }
      return View.glow(x, this.y - 6, 26, 20, "#2f7fe0", 0.7);
    }
    View.sprite(this.look, x, this.y - this.h / 2, { angle: this.angle });
  }
}

class Foe {
  constructor(x, y, hp, w, h) {
    Object.assign(this, { x, y, hp, full: hp, w, h, vx: 0, vy: 0, face: -1, time: Math.random() * 3, state: "idle", clock: 0, flash: 0, bound: 0, stun: 0, held: false, squash: 0, squashSpeed: 0, gone: false, boss: false });
  }
  body() {
    return this;
  }
  go(state) {
    this.state = state;
    this.clock = 0;
  }
  bind(seconds) {
    this.bound = seconds;
  }
  // push는 밀려나는 쪽(-1, 0, 1)이고, 얼마나 밀리고 떠오르는지는 기술마다 다릅니다.
  damage(amount, side, game, { push = 120, lift = 0, light = false } = {}) {
    if (this.gone || this.hp <= 0) return false;
    this.hp -= amount;
    this.flash = light ? 0.6 : 1;
    this.squashSpeed = light ? -2 : -4.5;
    if (!this.boss) this.knock(side * push, lift);
    game.hold = Math.max(game.hold, light ? 0.012 : 0.045);
    game.inkSplash(this.x, this.y - this.h / 2, light ? 2 : 7, side);
    Sound.play("hit");
    if (this.hp <= 0) this.beaten(game);
    return true;
  }
  knock(vx, lift) {
    this.vx = vx;
    this.stun = 0.28;
    if (lift) this.vy = -lift;
  }
  beaten(game) {
    this.gone = true;
    game.free(this.x, this.y - this.h / 2);
    game.nubi.warm(10);
  }
  tick(dt, game) {
    this.fade(dt);
    this.clock += dt;
    this.stun = Math.max(0, this.stun - dt);
    if (this.held) return;
    if (!this.boss && (this.bound > 0 || this.stun > 0)) return this.drift(dt, game);
    this.think(dt, game);
    if (!this.gone && this.hp > 0 && this.dangerous() && touching(this.body(), { ...game.nubi, h: game.nubi.h - 3 })) game.nubi.damage(this.x, game);
  }
  fade(dt) {
    this.flash = Math.max(0, this.flash - dt * 7);
    this.bound = Math.max(0, this.bound - dt);
    this.time += dt;
    this.squashSpeed += (-this.squash * 380 - this.squashSpeed * 16) * dt;
    this.squash = Math.max(-0.35, Math.min(0.35, this.squash + this.squashSpeed * dt));
  }
  // 맞거나 묶여서 스스로 움직이지 못하는 동안
  drift(dt, game) {
    this.vx *= 0.92;
    this.vy += 800 * dt;
    const air = !this.onGround;
    game.world.move(this, dt);
    if (air && this.onGround) this.squashSpeed = -4;
    if (this.y > H + 40) this.gone = true;
  }
  get stretch() {
    return { sx: 1 - this.squash * 0.8, sy: 1 + this.squash };
  }
  dangerous() {
    return true;
  }
  // 몸에 감긴 실. 앞쪽은 밝게, 뒤로 돌아간 쪽은 어둡게 그립니다. progress만큼만 감습니다.
  drawThread(camera, progress = this.bound > 0 ? 1 : 0) {
    if (progress <= 0) return;
    const { wide, tall } = this.wrap;
    const turns = 3;
    let last = null;
    for (let i = 0; i <= turns * 14 * progress; i++) {
      const a = (i / 14) * Math.PI * 2;
      const point = [this.x - camera + Math.cos(a) * wide, this.y - tall * (0.2 + (i / (turns * 14)) * 0.5) + Math.sin(a) * wide * 0.22];
      if (last && Math.sin(a) > -0.1) View.line(...last, ...point, "#f0485a");
      last = point;
    }
  }
}

class Blob extends Foe {
  constructor(x, y) {
    super(x, y, 4, 20, 12);
    this.wrap = { wide: 12, tall: 13 };
  }
  think(dt, game) {
    const gap = game.prey.x - this.x;
    const near = Math.abs(gap) < 110 && Math.abs(game.prey.y - this.y) < 60;
    if (this.onGround) {
      if (this.state === "hop") {
        this.go("idle");
        this.squashSpeed = -5;
      }
      if (near) this.face = Math.sign(gap) || 1;
      // 뛰어내릴 자리가 옥상 밖이면 뛰지 않습니다.
      const lands = game.world.floorAhead({ ...this, x: this.x + this.face * 55 });
      if (near && lands && this.clock > 1.3) {
        this.go("hop");
        this.vy = -210;
        this.squashSpeed = 4;
        this.vx = this.face * 100;
      } else {
        this.vx = this.face * (near && this.clock > 0.9 ? 0 : 24);
        if (!game.world.floorAhead(this)) this.face *= -1;
      }
    }
    this.vy += 800 * dt;
    game.world.move(this, dt);
    if (this.y > H + 40) this.gone = true;
  }
  draw(camera) {
    const name = this.state === "hop" ? "blob_jump" : `blob${Math.floor(this.time * 6) % 4}`;
    View.sprite(name, this.x - camera, this.y, { flip: this.face < 0, flash: this.flash, ...this.stretch });
    this.drawThread(camera);
  }
}

class Wisp extends Foe {
  constructor(x, y) {
    super(x, y, 3, 13, 15);
    this.home = { x, y };
    this.base = y;
    this.clock = 1;
    this.wrap = { wide: 8, tall: 15 };
  }
  knock(vx, lift) {
    super.knock(vx, 0);
    this.vy = -lift * 0.6;
  }
  // 떠 있는 불이라 떨어지지 않고 밀려난 자리에서 멈춥니다.
  drift(dt) {
    this.vx *= 0.92;
    this.vy *= 0.9;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.settle();
  }
  settle() {
    this.home.y = this.y - Math.sin(this.time * 2) * 13;
  }
  think(dt, game) {
    const gap = game.prey.x - this.x;
    const near = Math.abs(gap) < 190;
    this.face = Math.sign(gap) || 1;
    const goal = near ? game.prey.x - this.face * 96 : this.home.x;
    this.vx += (Math.sign(goal - this.x) * 42 - this.vx) * dt * 2.5;
    this.x += this.vx * dt;
    this.home.y += (this.base - this.home.y) * dt * 1.2;
    this.y = this.home.y + Math.sin(this.time * 2) * 13;
    if (near && this.clock > 2.6) {
      this.clock = 0;
      const [dx, dy] = [gap, game.prey.y - 14 - this.y];
      const far = Math.hypot(dx, dy) || 1;
      game.shots.push(new Shot("ember", this.x, this.y - 2, (dx / far) * 105, (dy / far) * 105, { w: 6, h: 6, life: 3 }));
    }
  }
  draw(camera) {
    const swell = this.clock > 2.2 ? 1.2 : 1;
    View.sprite(`wisp${Math.floor(this.time * 8) % 4}`, this.x - camera, this.y, { flash: this.flash, sx: swell * this.stretch.sx, sy: swell * this.stretch.sy });
    this.drawThread(camera);
  }
}

// tools/game/things.mjs가 자세 사이마다 만들어 둔 그림의 수
const TWEENS = 4;

class Boss extends Foe {
  constructor(id, x, y, hp, w, h) {
    super(x, y, hp, w, h);
    Object.assign(this, { id, boss: true, home: y, sewn: 0, state: "wait" });
  }
  // 먹물이 다 벗겨지면 사라지지 않고, 누비가 꿰매 주기를 기다립니다.
  beaten(game) {
    this.hp = 0;
    this.y = this.home;
    this.go("tired");
    game.shots = game.shots.filter((shot) => shot.good);
    game.hold = 0.25;
    View.shake = 7;
    Sound.play("slam");
  }
  get tired() {
    return this.state === "tired";
  }
  get speed() {
    return this.bound > 0 ? 0.55 : 1;
  }
  tick(dt, game) {
    super.tick(dt * this.speed, game);
  }
  // 자세가 바뀌면 두 자세 사이의 그림을 차례로 거쳐 갑니다.
  pose(name, time) {
    if (name !== this.shown?.name) this.shown = { from: this.shown?.name ?? name, name, at: this.time };
    const t = (this.time - this.shown.at) / time;
    if (t >= 1 || t < 0) return name;
    const step = Math.min(TWEENS - 1, Math.floor(t * TWEENS));
    const [a, b] = [this.shown.from, name].map((n) => n.replace(/idle\d/, "idle0"));
    const [ahead, behind] = [`${this.id}_${a}_${b}_${step}`, `${this.id}_${b}_${a}_${TWEENS - 1 - step}`];
    return ART[ahead] ? ahead.slice(this.id.length + 1) : ART[behind] ? behind.slice(this.id.length + 1) : name;
  }
}

class Gamtu extends Boss {
  constructor(x, y) {
    super("gamtu", x, y, 36, 66, 44);
    this.wrap = { wide: 28, tall: 46 };
    this.turn = 0;
  }
  dangerous() {
    return !["wait", "tired", "good"].includes(this.state);
  }
  body() {
    // 치켜든 머리까지 맞힐 수 있도록 앞쪽으로 넓게 잡습니다.
    return { x: this.x + this.face * 4, y: this.y, w: this.w, h: this.state === "rush" ? 38 : 62 };
  }
  think(dt, game) {
    if (["wait", "tired", "good"].includes(this.state)) return;
    const gap = game.prey.x - this.x;
    const angry = this.hp < this.full / 2;
    if (this.state === "idle") {
      if (Math.abs(gap) > 30) this.face = Math.sign(gap);
      this.x += this.face * (Math.abs(gap) > 110 ? 34 : 0) * dt;
      if (this.clock > (angry ? 0.8 : 1.2)) this.go(["rear", "rain", "rear", "coil"][this.turn++ % 4]);
    } else if (this.state === "rear" && this.clock > 0.55) {
      this.go("spit");
      this.left = angry ? 5 : 3;
    } else if (this.state === "spit") {
      if (this.left > 0 && this.clock > 0.16) {
        this.clock = 0;
        this.left--;
        const rise = [-20, -150, -80, -190, -50][this.left];
        game.shots.push(new Shot("key", this.x + this.face * 48, this.y - 52, this.face * (150 + this.left * 14), rise, { fall: 250, w: 9, h: 9, spin: 7 }));
        Sound.play("key");
      } else if (this.left <= 0 && this.clock > 0.8) this.go("idle");
    } else if (this.state === "rain") {
      if (!this.poured) {
        this.poured = true;
        for (let i = 0; i < (angry ? 8 : 6); i++) {
          const x = game.prey.x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 46;
          game.shots.push(new Shot("key", x, 30, 0, 90, { fall: 420, w: 10, h: 10, spin: 5, wait: 0.75 + i * 0.13 }));
        }
        Sound.play("key");
      }
      if (this.clock > 2) {
        this.poured = false;
        this.go("idle");
      }
    } else if (this.state === "coil") {
      if (this.clock > 0.7) this.go("rush");
    } else if (this.state === "rush") {
      this.x += this.face * (angry ? 320 : 270) * dt;
      if (Math.floor(this.clock * 20) % 3 === 0) game.dust(this.x - this.face * 30, this.y, 1);
      const { from, to } = game.arena;
      if (this.x < from + 50 || this.x > to - 50 || this.clock > 1.1) {
        this.x = Math.max(from + 50, Math.min(to - 50, this.x));
        this.go("dizzy");
        View.shake = 5;
        Sound.play("slam");
      }
    } else if (this.state === "dizzy" && this.clock > 1.5) this.go("idle");
  }
  draw(camera) {
    const wave = Math.floor(this.time * 5) % 4;
    const name = { rear: "rear", spit: "spit", coil: "rear", rush: "low", dizzy: "low", tired: "low", good: `good${wave}` }[this.state] ?? `idle${wave}`;
    const jitter = this.state === "coil" ? Math.round(Math.sin(this.time * 60)) : 0;
    View.sprite(`gamtu_${this.pose(name, this.state === "rush" ? 0.1 : 0.18)}`, this.x - camera + jitter, this.y, { flip: this.face < 0, flash: this.flash * 0.6, sx: 1 - this.squash * 0.25, sy: 1 + this.squash * 0.3 });
    this.drawThread(camera);
  }
}

class Kungkung extends Boss {
  constructor(x, y) {
    super("kungkung", x, y, 54, 44, 84);
    this.wrap = { wide: 17, tall: 70 };
    this.turn = 0;
  }
  dangerous() {
    return !["wait", "tired", "good", "stuck"].includes(this.state);
  }
  body() {
    if (["slam", "stuck"].includes(this.state)) return { x: this.x + this.face * 12, y: this.y, w: 74, h: 62 };
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
  think(dt, game) {
    if (["wait", "tired", "good"].includes(this.state)) return;
    const gap = game.prey.x - this.x;
    const angry = this.hp < this.full / 2;
    const { from, to } = game.arena;
    if (this.state === "idle") {
      if (Math.abs(gap) > 20) this.face = Math.sign(gap);
      if (this.clock > (angry ? 0.55 : 0.95)) this.go(["crouch", "crouch", "wind", "crouch", "wind"][this.turn++ % 5]);
    } else if (this.state === "crouch" && this.clock > (angry ? 0.42 : 0.6)) {
      this.go("air");
      this.vy = -430;
      this.vx = Math.max(-230, Math.min(230, gap - this.face * 34)) / 0.86;
      Sound.play("jump");
    } else if (this.state === "air") {
      this.vy += 1000 * dt;
      this.x = Math.max(from + 40, Math.min(to - 40, this.x + this.vx * dt));
      this.y += this.vy * dt;
      if (this.y >= this.home && this.vy > 0) {
        this.y = this.home;
        this.go("slam");
        this.squashSpeed = -7;
        View.shake = 9;
        Sound.play("slam");
        for (const side of [-1, 1]) game.shots.push(new Shot("wave", this.x + this.face * 30 + side * 14, this.home, side * 175, 0, { w: 14, h: 18, life: 1.5, breaks: false }));
        game.dust(this.x + this.face * 30, this.home, 16);
        if (angry) for (let i = 0; i < 4; i++) game.shots.push(new Shot("brick", from + 60 + Math.random() * (to - from - 120), 26, 0, 60, { fall: 420, w: 11, h: 9, spin: 4, wait: 0.5 + i * 0.22 }));
      }
    } else if (this.state === "slam" && this.clock > 0.18) this.go("stuck");
    else if (this.state === "stuck" && this.clock > (angry ? 1.05 : 1.5)) this.go("idle");
    else if (this.state === "wind" && this.clock > 0.6) {
      this.go("toss");
      for (let i = 0; i < (angry ? 4 : 3); i++)
        game.shots.push(new Shot("brick", this.x + this.face * 40, this.y - 78, this.face * (70 + i * 62), -150 - i * 22, { fall: 420, w: 11, h: 9, spin: 6 }));
      Sound.play("key");
    } else if (this.state === "toss" && this.clock > 0.7) this.go("idle");
  }
  draw(camera) {
    const wave = Math.floor(this.time * 3) % 2;
    const name = { crouch: "crouch", wind: "crouch", air: "air", slam: "slam", stuck: "slam", tired: "slam", toss: "toss", good: `good${wave}` }[this.state] ?? `idle${wave}`;
    const jitter = this.state === "crouch" || (this.state === "stuck" && this.clock > 0.9) ? Math.round(Math.sin(this.time * 55)) : 0;
    View.sprite(`kungkung_${this.pose(name, { air: 0.12, slam: 0.07 }[this.state] ?? 0.22)}`, this.x - camera + jitter, this.y, { flip: this.face < 0, flash: this.flash * 0.6, sx: 1 - this.squash * 0.25, sy: 1 + this.squash * 0.3 });
    if (this.state === "air") View.rect(this.x - camera - 20, this.home, 40, 2, "#05040c", 0.6);
    this.drawThread(camera);
  }
}

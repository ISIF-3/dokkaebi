// 먹물에서 태어난 적들과, 장마다 기다리는 그믐패의 보스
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
      if (Math.floor(this.wait * 12) % 2) View.rect(x - 5, this.startY - 4, 10, 2, "#6cc3f5", 0.9);
      View.rect(x, this.startY - 2, 1, 230, "#6cc3f5", 0.16);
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
    Object.assign(this, { x, y, hp, full: hp, w, h, vx: 0, vy: 0, face: -1, time: Math.random() * 3, state: "idle", clock: 0, flash: 0, bound: 0, stun: 0, held: false, squash: 0, squashSpeed: 0, gone: false, boss: false, fixed: false });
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
    if (!this.fixed) this.knock(side * push, lift);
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
    Object.assign(this, { id, boss: true, fixed: true, home: y, sewn: 0, state: "wait" });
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
          game.drop("key", x, 0.75 + i * 0.13, { spin: 5 });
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
        if (angry) for (let i = 0; i < 4; i++) game.drop("brick", from + 60 + Math.random() * (to - from - 120), 0.5 + i * 0.22, { spin: 4 });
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

// 말풍선. 이름 없는 말이 부르르 떨다가 날을 세워 날아듭니다.
class Word extends Foe {
  constructor(x, y) {
    super(x, y, 4, 26, 18);
    this.home = { x, y };
    this.wrap = { wide: 14, tall: 20 };
  }
  knock(vx, lift) {
    super.knock(vx, 0);
    this.vy = -lift * 0.6;
    this.go("idle");
  }
  drift(dt, game) {
    this.vx *= 0.92;
    this.vy *= 0.9;
    game.world.move(this, dt, true);
  }
  think(dt, game) {
    const [dx, dy] = [game.prey.x - this.x, game.prey.y - 6 - this.y];
    const far = Math.hypot(dx, dy) || 1;
    const near = Math.abs(dx) < 200 && Math.abs(dy) < 120;
    if (this.state === "idle") {
      this.face = Math.sign(dx) || 1;
      const goal = near ? [game.prey.x - this.face * 105, game.prey.y - 52] : [this.home.x, this.home.y];
      const pull = (gap) => clamp(gap * 1.6, -70, 70);
      this.vx += (pull(goal[0] - this.x) - this.vx) * dt * 4;
      this.vy += (pull(goal[1] + Math.sin(this.time * 3) * 8 - this.y) - this.vy) * dt * 4;
      if (near && this.clock > 1.7) this.go("shake");
    } else if (this.state === "shake") {
      this.vx *= 0.85;
      this.vy *= 0.85;
      if (this.clock > 0.5) {
        this.go("dash");
        this.vx = (dx / far) * 290;
        this.vy = (dy / far) * 290;
        Sound.play("slash");
      }
    } else if (this.state === "dash" && this.clock > 0.55) this.go("idle");
    game.world.move(this, dt, true);
  }
  draw(camera) {
    const jitter = this.state === "shake" ? Math.round(Math.sin(this.time * 70) * 1.5) : 0;
    const name = this.state === "dash" ? "word_dash" : `word${this.state === "shake" ? 2 : Math.floor(this.time * 4) % 2}`;
    View.sprite(name, this.x - camera + jitter, this.y, { flip: this.face < 0, flash: this.flash, ...this.stretch });
    this.drawThread(camera);
  }
}

// 저울추. 무거워서 잘 밀리지 않고, 떨어질 때 바닥을 울립니다.
class Iron extends Foe {
  constructor(x, y) {
    super(x, y, 8, 24, 24);
    this.wrap = { wide: 14, tall: 22 };
  }
  knock(vx, lift) {
    super.knock(vx * 0.3, lift > 150 ? lift * 0.45 : 0);
    this.stun = 0.12;
  }
  think(dt, game) {
    const gap = game.prey.x - this.x;
    const near = Math.abs(gap) < 150 && Math.abs(game.prey.y - this.y) < 70;
    if (this.onGround) {
      if (this.state === "hop") {
        this.go("idle");
        this.squashSpeed = -5;
        this.vx = 0;
        View.shake = Math.max(View.shake, 3);
        Sound.play("smash");
        game.dust(this.x, this.y, 8);
        for (const side of [-1, 1]) game.shots.push(new Shot("wave", this.x + side * 12, this.y, side * 150, 0, { w: 10, h: 11, life: 0.45, breaks: false }));
      }
      if (near) this.face = Math.sign(gap) || 1;
      this.vx *= 0.8;
      if (near && this.clock > 1.7 && game.world.floorAhead({ ...this, x: this.x + this.face * clamp(Math.abs(gap), 10, 60) })) {
        this.go("hop");
        this.vy = -300;
        this.squashSpeed = 4;
        this.vx = clamp(gap / 0.72, -95, 95);
      }
    }
    this.vy += 830 * dt;
    game.world.move(this, dt);
    if (this.y > H + 40) this.gone = true;
  }
  draw(camera) {
    const warn = this.state === "idle" && this.clock > 1.35 && this.onGround ? Math.round(Math.sin(this.time * 60)) : 0;
    View.sprite(`iron${Math.floor(this.time * 3) % 2}`, this.x - camera + warn, this.y, { flip: this.face < 0, flash: this.flash, sx: 1 - this.squash * 0.4, sy: 1 + this.squash * 0.5 });
    this.drawThread(camera);
  }
}

// 인터폰. 벽에 붙어 큰 소리를 세 갈래로 뿜습니다.
class Bell extends Foe {
  constructor(x, y) {
    super(x, y, 4, 18, 24);
    this.fixed = true;
    this.wrap = { wide: 12, tall: 26 };
  }
  drift() {}
  dangerous() {
    return false;
  }
  think(dt, game) {
    const [dx, dy] = [game.prey.x - this.x, game.prey.y - 12 - (this.y - 14)];
    this.face = Math.sign(dx) || 1;
    if (Math.abs(dx) > 240 || Math.abs(dy) > 72) return void (this.clock = Math.min(this.clock, 1.2));
    if (this.clock < 2.3) return;
    this.clock = 0;
    this.squashSpeed = 4;
    Sound.play("ring");
    for (const turn of [-0.36, 0, 0.36]) {
      const a = Math.atan2(dy, dx) + turn;
      const shot = new Shot("noise", this.x, this.y - 8, Math.cos(a) * 120, Math.sin(a) * 120, { w: 9, h: 9, life: 2 });
      shot.angle = a;
      game.shots.push(shot);
    }
  }
  draw(camera) {
    const loud = this.clock > 1.7;
    View.sprite(loud ? "bell1" : "bell0", this.x - camera + (loud ? Math.round(Math.sin(this.time * 50)) : 0), this.y, { flash: this.flash, ...this.stretch });
    if (loud) View.glow(this.x - camera, this.y - 14, 26, 22, "#2f7fe0", 0.6);
    this.drawThread(camera);
  }
}

// 1장. 버려진 물건들이 먹물에 엉겨 붙은 더미
class Heap extends Boss {
  constructor(x, y) {
    super("heap", x, y, 32, 74, 52);
    this.wrap = { wide: 38, tall: 50 };
    this.turn = 0;
  }
  dangerous() {
    return !["wait", "tired", "good"].includes(this.state);
  }
  think(dt, game) {
    if (["wait", "tired", "good"].includes(this.state)) return;
    const gap = game.prey.x - this.x;
    const angry = this.hp < this.full / 2;
    const { from, to } = game.arena;
    if (this.state === "idle") {
      if (Math.abs(gap) > 20) this.face = Math.sign(gap);
      this.x += this.face * (Math.abs(gap) > 90 ? 26 : 0) * dt;
      if (this.clock > (angry ? 0.9 : 1.4)) this.go(["swell", "wind", "swell", "drip"][this.turn++ % 4]);
    } else if (this.state === "swell" && this.clock > 0.65) {
      this.go("leap");
      this.vy = -360;
      this.vx = clamp(gap, -230, 230) / 0.8;
      Sound.play("jump");
    } else if (this.state === "leap") {
      this.vy += 900 * dt;
      this.x = clamp(this.x + this.vx * dt, from + 50, to - 50);
      this.y += this.vy * dt;
      if (this.y >= this.home && this.vy > 0) {
        this.y = this.home;
        this.go("splat");
        View.shake = 7;
        Sound.play("slam");
        game.inkSplash(this.x, this.y - 8, 18, 0);
        for (const side of [-1, 1]) game.shots.push(new Shot("wave", this.x + side * 34, this.home, side * 150, 0, { w: 14, h: 15, life: 1.1, breaks: false }));
      }
    } else if (this.state === "splat" && this.clock > (angry ? 1 : 1.4)) this.go("idle");
    else if (this.state === "wind" && this.clock > 0.55) {
      // 버려진 물건을 던집니다. 바늘로 쳐서 떨어뜨릴 수 있습니다.
      this.go("toss");
      for (let i = 0; i < (angry ? 4 : 3); i++)
        game.shots.push(new Shot(`junk${i % 3}`, this.x + this.face * 24, this.y - 50, this.face * (60 + i * 68), -180 - i * 18, { fall: 420, w: 12, h: 11, spin: 5 }));
      Sound.play("key");
    } else if (this.state === "toss" && this.clock > 0.7) this.go("idle");
    else if (this.state === "drip" && this.clock > 0.5) {
      this.go("toss");
      if (game.foes.filter((f) => f instanceof Blob).length < (angry ? 3 : 2)) {
        const child = new Blob(this.x + this.face * 30, this.y - 30);
        Object.assign(child, { vx: this.face * 120, vy: -200, stun: 0.5, face: this.face });
        game.foes.push(child);
      }
    }
  }
  draw(camera) {
    const wave = Math.floor(this.time * 3) % 2;
    const name = { swell: "tall", wind: "tall", drip: "tall", leap: "tall", splat: "flat", tired: "flat", toss: "lean", good: `good${wave}` }[this.state] ?? `idle${wave}`;
    const jitter = ["swell", "wind", "drip"].includes(this.state) ? Math.round(Math.sin(this.time * 55)) : 0;
    View.sprite(`heap_${this.pose(name, this.state === "splat" ? 0.08 : 0.2)}`, this.x - camera + jitter, this.y, { flip: this.face < 0, flash: this.flash * 0.6, sx: 1 - this.squash * 0.3, sy: 1 + this.squash * 0.35 });
    if (this.state === "leap") View.rect(this.x - camera - 34, this.home, 68, 2, "#05040c", 0.6);
    this.drawThread(camera);
  }
}

// 3장. 저울대를 기울여 내리찍고, 엽전과 저울추를 뿌리는 저울
class Nungeum extends Boss {
  constructor(x, y) {
    super("nungeum", x, y, 48, 52, 80);
    this.wrap = { wide: 20, tall: 62 };
    this.turn = 0;
  }
  dangerous() {
    return !["wait", "tired", "good", "stuck"].includes(this.state);
  }
  body() {
    if (["slam", "stuck"].includes(this.state)) return { x: this.x + this.face * 14, y: this.y, w: 78, h: 72 };
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
  think(dt, game) {
    if (["wait", "tired", "good"].includes(this.state)) return;
    const gap = game.prey.x - this.x;
    const angry = this.hp < this.full / 2;
    const { from, to } = game.arena;
    if (this.state === "idle") {
      if (Math.abs(gap) > 20) this.face = Math.sign(gap);
      this.walk = Math.abs(gap) > 64;
      if (this.walk) this.x += this.face * 62 * dt;
      if (this.clock > (angry ? 0.8 : 1.3)) this.go((angry ? ["raise", "scatter", "crouch", "pour"] : ["raise", "scatter", "raise", "crouch"])[this.turn++ % 4]);
    } else if (this.state === "raise") {
      // 추가 실린 접시를 들어 올리며 다가옵니다.
      if (Math.abs(gap) > 44) this.x += Math.sign(gap) * 80 * dt;
      if (this.clock > (angry ? 0.5 : 0.65)) this.go("slam");
    } else if (this.state === "slam" && this.clock > 0.08) {
      this.go("stuck");
      View.shake = 7;
      Sound.play("slam");
      game.dust(this.x + this.face * 38, this.y, 14);
      game.shots.push(new Shot("wave", this.x + this.face * 48, this.y, this.face * 185, 0, { w: 14, h: 18, life: 1.4, breaks: false }));
      if (angry) game.shots.push(new Shot("wave", this.x - this.face * 20, this.y, -this.face * 185, 0, { w: 14, h: 18, life: 1.4, breaks: false }));
    } else if (this.state === "stuck" && this.clock > (angry ? 0.95 : 1.4)) this.go("idle");
    else if (this.state === "scatter" && this.clock > 0.5) {
      this.go("spill");
      for (let i = 0; i < (angry ? 7 : 5); i++)
        game.shots.push(new Shot("coin", this.x - this.face * 30, this.y - 74, this.face * (70 + i * 48), -210 - (i % 3) * 34, { fall: 460, w: 8, h: 8, spin: 9, life: 4 }));
      Sound.play("coin");
    } else if (this.state === "spill" && this.clock > 0.8) this.go("idle");
    else if (this.state === "crouch" && this.clock > 0.6) {
      this.go("rush");
      this.face = Math.sign(gap) || 1;
    } else if (this.state === "rush") {
      this.x += this.face * (angry ? 300 : 250) * dt;
      if (Math.floor(this.clock * 24) % 3 === 0) game.dust(this.x - this.face * 24, this.y, 1);
      if (this.x < from + 46 || this.x > to - 46 || this.clock > 1.3) {
        this.x = clamp(this.x, from + 46, to - 46);
        this.go("stuck");
        View.shake = 5;
        Sound.play("slam");
      }
    } else if (this.state === "pour") {
      if (!this.poured) {
        this.poured = true;
        for (let i = 0; i < 6; i++) game.drop("weight", game.prey.x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 58, 0.7 + i * 0.16, { w: 16, h: 16, breaks: false });
        Sound.play("coin");
      }
      if (this.clock > 2.1) {
        this.poured = false;
        this.go("idle");
      }
    }
    this.x = clamp(this.x, from + 40, to - 40);
  }
  draw(camera) {
    const wave = Math.floor(this.time * 3) % 4;
    const stepping = Math.floor(this.time * (this.state === "rush" ? 18 : 9)) % 4;
    const moving = this.state === "rush" || this.state === "raise" || (this.state === "idle" && this.walk);
    const name = { raise: "up", pour: "up", slam: "slam", stuck: "slam", tired: "low", scatter: "slam", spill: "up", crouch: "low", rush: `run${stepping}`, good: `good${wave}` }[this.state] ?? (moving ? `run${stepping}` : `idle${wave}`);
    const jitter = ["crouch", "scatter"].includes(this.state) || (this.state === "raise" && this.clock > 0.3) ? Math.round(Math.sin(this.time * 55)) : 0;
    View.sprite(`nungeum_${this.pose(name, this.state === "slam" ? 0.08 : 0.2)}`, this.x - camera + jitter, this.y, { flip: this.face < 0, flash: this.flash * 0.6, sx: 1 - this.squash * 0.25, sy: 1 + this.squash * 0.3 });
    this.drawThread(camera);
  }
}

const Kinds = { blob: Blob, wisp: Wisp, word: Word, iron: Iron, bell: Bell };
const Bosses = { heap: Heap, gamtu: Gamtu, nungeum: Nungeum, kungkung: Kungkung };

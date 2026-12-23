// 누비. 움직임과 기술의 숫자는 모두 이 파일 위쪽에 모아 두었습니다.
const TUNE = {
  run: 142,
  start: 900, // 출발할 때 빨라지는 정도
  stop: 780, // 손을 뗐을 때 느려지는 정도
  turn: 1250, // 반대로 꺾을 때
  airGrip: 820,
  stride: 40, // 두 걸음에 나아가는 거리
  jump: 335,
  airJump: 305, // 이단 점프
  flipTime: 0.38,
  holdTime: 0.2, // Q를 이만큼 누르고 있으면 몰아 찌르기
  gravity: 930,
  fallMax: 430,
  glideMax: 46,
  rollSpeed: 255,
  rollTime: 0.38,
  rollWait: 0.4,
  hearts: 5,
  reach: 185, // 던진 바늘이 닿는 거리
  waits: { w: 1.4, trap: 6, rain: 8, e: 8, decoy: 12, weight: 9 },
};

const STAND = 26;
const LOW = 14;

class Nubi {
  constructor(x, y) {
    Object.assign(this, { x, y, w: 14, h: STAND, vx: 0, vy: 0, face: 1, hearts: TUNE.hearts, warmth: 0 });
    Object.assign(this, { onGround: true, coyote: 0, wantJump: 0, roll: 0, rollWait: 0, airRoll: true, gliding: false, floated: false, risen: false, airJump: true, flip: 0 });
    Object.assign(this, { safe: 0, hurt: 0, shield: 0, time: 0, drop: 0, move: null, moveTime: 0, moveCount: 0, hits: new Set(), want: null, combo: null, comboTime: 0 });
    Object.assign(this, { needleAway: false, learned: {}, phase: 0, rollSpin: 0, squash: 0, squashSpeed: 0, steer: 0, ghosts: [], idleTime: 0, held: 0, thrusts: [] });
    this.wait = { w: 0, trap: 0, rain: 0, e: 0, decoy: 0, weight: 0 };
    this.full = TUNE.hearts;
    this.items = [1, 1, 1, 0];
    this.solid = { x, y };
    this.rig = new Rig();
  }

  get rolling() {
    return this.roll > 0;
  }
  get untouchable() {
    return this.safe > 0 || this.roll > 0.06 || (this.move === "lunge" && this.moveTime < 0.2);
  }
  // 앞손이 있는 자리 (게임 좌표)
  hand() {
    const at = this.rig.at?.handF ?? [this.face * 6, -12];
    return [this.x + at[0], this.y + at[1]];
  }

  update(dt, game) {
    const key = game.input;
    for (const name of ["coyote", "wantJump", "rollWait", "safe", "hurt", "shield", "drop", "comboTime", "flip"]) this[name] = Math.max(0, this[name] - dt);
    for (const name in this.wait) this.wait[name] = Math.max(0, this.wait[name] - dt);
    const move = (key.down.right ? 1 : 0) - (key.down.left ? 1 : 0);
    this.steer = move;
    if (key.hit("up") && game.interact()) return;
    ["item1", "item2", "item3", "item4"].forEach((name, i) => key.hit(name) && this.useItem(i, game));

    this.listen(key, dt, game);
    if (key.hit("jump")) this.wantJump = 0.13;
    if (key.hit("roll")) this.wantRoll = 0.16;
    this.wantRoll = Math.max(0, (this.wantRoll ?? 0) - dt);
    if (this.wantRoll > 0 && this.startRoll(move)) this.wantRoll = 0;

    const act = Moves[this.move];
    if (this.rolling) {
      this.roll -= dt;
      // 처음에 확 나가고 끝에서 달리기로 이어집니다.
      this.vx = this.face * lerp(TUNE.run, TUNE.rollSpeed, Math.min(1, this.roll / (TUNE.rollTime * 0.45)));
      this.rollSpin += (Math.PI * 2 * dt) / TUNE.rollTime;
      // 머리 위가 막혀 있으면 빠져나갈 때까지 계속 구릅니다.
      if (this.roll <= 0 && !game.world.free(this.x, this.y, this.w, STAND)) this.roll = 0.05;
    } else if (this.hurt <= 0) {
      // 달리던 중에 반대로 꺾으면 먼저 미끄러지며 멈춘 뒤 돌아섭니다.
      if (move && !act && (!this.onGround || this.vx * move > -45)) this.face = move;
      const slow = !act ? 1 : act.still || (act.legs && this.onGround) ? 0 : act.legs ? 0.8 : 0.62;
      const target = move * TUNE.run * slow;
      const grip = !this.onGround ? TUNE.airGrip : target && target * this.vx < 0 ? TUNE.turn : target ? TUNE.start : TUNE.stop;
      this.vx += clamp(target - this.vx, -grip * dt, grip * dt);
    }

    if (this.wantJump > 0 && this.coyote > 0 && this.hurt <= 0 && (!act || this.moveTime >= act.cancel) && !(this.rolling && !game.world.free(this.x, this.y, this.w, STAND))) {
      if (key.down.down && game.world.onPlank(this)) {
        this.drop = 0.18;
      } else {
        this.vy = -TUNE.jump;
        this.roll = 0;
        this.squashSpeed = 2.4;
        this.stopMove();
        Sound.play("jump");
        game.dust(this.x, this.y, 6);
      }
      this.wantJump = this.coyote = 0;
      this.onGround = false;
    }
    if (this.wantJump > 0 && this.canAirJump(game)) {
      // 솜을 한 뭉치 밟고 한 번 더 뛰어오릅니다.
      this.vy = -TUNE.airJump;
      this.wantJump = this.roll = 0;
      this.airJump = false;
      this.flip = TUNE.flipTime;
      if (move) {
        this.face = move;
        this.vx = move * Math.max(TUNE.run * 0.9, Math.abs(this.vx));
      }
      this.stopMove();
      Sound.play("airjump");
      game.hop(this.x, this.y);
    }
    if (this.vy < -120 && !key.down.jump && !Moves[this.move]?.hop) this.vy += 1500 * dt;

    this.gliding = !this.onGround && this.vy > 0 && Boolean(key.down.jump) && !this.rolling && this.hurt <= 0 && (!this.move || !Moves[this.move].legs);
    this.vy = Math.min(this.vy + TUNE.gravity * dt, this.gliding ? TUNE.glideMax : TUNE.fallMax);
    if (this.move) this.stepMove(dt, game);
    this.h = this.rolling ? LOW : STAND;

    const wasGround = this.onGround;
    const fallSpeed = this.vy;
    game.world.move(this, dt, this.drop > 0);
    if (this.onGround) {
      this.coyote = 0.1;
      this.airRoll = true;
      this.floated = this.risen = false;
      this.airJump = true;
      this.flip = 0;
      if (!wasGround) this.land(fallSpeed, game);
      if (game.world.safeSpot(this)) this.solid = { x: this.x, y: this.y };
    }
    if (this.y > H + 60) this.fell(game);
  }

  canAirJump(game) {
    const act = Moves[this.move];
    if (this.onGround || this.coyote > 0 || !this.airJump || this.hurt > 0 || this.move === "plunge" || (act && this.moveTime < act.cancel)) return false;
    if (this.rolling && !game.world.free(this.x, this.y, this.w, STAND)) return false;
    // 땅에 닿기 직전에 누른 점프는 아껴 두었다가 땅에서 뜁니다.
    return !(this.vy > 0 && game.world.near(this, 9));
  }
  land(speed, game) {
    this.squashSpeed = -Math.min(5.2, 1 + speed / 90);
    Sound.play("land");
    game.dust(this.x - 5, this.y, 2 + Math.round(speed / 90));
    game.dust(this.x + 5, this.y, 2 + Math.round(speed / 90));
    if (this.move === "plunge") {
      this.act("planted", game);
      game.shock(this.x, this.y, 58, 2);
    } else if (["whirl", "rising"].includes(this.move) && this.moveTime > 0.2) this.stopMove();
  }

  startRoll(move) {
    const act = Moves[this.move];
    if (this.rollWait > 0 || this.rolling || this.hurt > 0 || (!this.onGround && !this.airRoll) || (act && this.moveTime < act.cancel)) return false;
    if (move) this.face = move;
    if (!this.onGround) this.airRoll = false;
    this.stopMove();
    this.roll = TUNE.rollTime;
    this.rollSpin = 0;
    this.rollWait = TUNE.rollTime + TUNE.rollWait;
    this.vy = Math.min(this.vy, 40);
    Sound.play("roll");
    return true;
  }

  // 조금 일찍 누른 기술도 잊지 않고, 이어질 수 있는 순간에 냅니다.
  listen(key, dt, game) {
    for (const name of ["q", "w", "e", "r"]) if (key.hit(name)) this.want = { name, up: Boolean(key.down.up), down: Boolean(key.down.down), time: 0.24 };
    this.held = key.down.q ? this.held + dt : 0;
    if (key.hit("q")) this.held = 0;
    if (!this.want && key.down.q && this.onGround && !this.needleAway) {
      const act = Moves[this.move];
      // 베던 중에 계속 누르고 있으면 그 자리에서 몰아 찌릅니다.
      if (act?.next && this.held >= TUNE.holdTime && this.moveTime >= act.chain) this.act("flurry", game);
      else if (!this.move && !this.rolling && this.hurt <= 0 && !key.down.up && !key.down.down) this.want = { name: "q", time: 0.02 };
    }
    if (!this.want) return;
    const { name, up, down } = this.want;
    if (this.hurt <= 0 && this[`use_${name}`](up, down, game)) this.want = null;
    // 바늘이 돌아오는 중이면 받을 때까지 기다립니다.
    else if (!(this.needleAway && name === "q") && (this.want.time -= dt) <= 0) this.want = null;
  }
  free() {
    return !this.rolling && (!this.move || this.moveTime >= Moves[this.move].cancel);
  }

  use_q(up, down, game) {
    if (this.needleAway) return false;
    if (this.rolling) return game.world.free(this.x, this.y, this.w, STAND) && this.act("lunge", game);
    const act = Moves[this.move];
    if (up && !this.risen && this.free()) {
      this.risen = true;
      return this.act("rising", game);
    }
    if (!this.onGround) {
      if (this.move === "plunge" || !this.free()) return false;
      return this.act(down ? "plunge" : "whirl", game);
    }
    if (act?.next) return this.moveTime >= act.chain && this.act(act.next, game);
    if (!this.free()) return false;
    return this.act(this.comboTime > 0 ? this.combo : "stab", game);
  }
  use_w(up, down, game) {
    if (this.needleAway || !this.free()) return false;
    const name = up && this.learned.rain ? "rain" : down && this.onGround ? "trap" : "w";
    if (this.wait[name] > 0) return false;
    this.wait[name] = TUNE.waits[name];
    return this.act(name === "w" ? "cast" : name, game);
  }
  use_e(up, down, game) {
    if (!this.free()) return false;
    if (up && this.learned.weight) {
      if (this.wait.weight > 0) return false;
      this.wait.weight = TUNE.waits.weight;
      return this.act("weight", game);
    }
    if (down && this.onGround) {
      if (this.wait.decoy > 0) return false;
      this.wait.decoy = TUNE.waits.decoy;
      game.tools = game.tools.filter((tool) => !(tool instanceof Decoy));
      game.tools.push(new Decoy(this));
      game.cotton(this.x, this.y - 12, 16);
      Sound.play("shield");
      // 분신을 남기고 뒤로 물러납니다.
      this.vx = -this.face * 210;
      this.vy = -150;
      this.safe = Math.max(this.safe, 0.35);
      return this.act("guard", game);
    }
    if (this.shield > 0) return this.act("burst", game);
    if (this.wait.e > 0) return false;
    this.wait.e = TUNE.waits.e;
    this.shield = 4;
    Sound.play("shield");
    game.cotton(this.x, this.y - 12, 8);
    return this.act("guard", game);
  }
  use_r(up, down, game) {
    if (this.warmth < 100 || this.needleAway || !this.free()) return false;
    this.warmth = 0;
    this.safe = Math.max(this.safe, 1.4);
    return this.act("quilt", game);
  }

  act(name, game) {
    const move = Moves[name];
    // 이어지는 공격은 누르고 있는 쪽으로 돌아서며 나갑니다.
    if (this.steer && !["yank", "catch", "reel", "planted"].includes(name)) this.face = this.steer;
    this.roll = 0;
    Object.assign(this, { move: name, moveTime: 0, moveCount: this.moveCount + 1 });
    this.hits.clear();
    if (move.next) [this.combo, this.comboTime] = [move.next, move.time + 0.25];
    if (move.step && this.onGround && this.vx * this.face < move.step) this.vx = this.face * move.step;
    if (move.float && !this.onGround && !this.floated) {
      this.floated = true;
      this.vy = Math.min(this.vy, -move.float);
    }
    if (move.sound) Sound.play(move.sound);
    if (move.legs && this.onGround) game.dust(this.x - this.face * 5, this.y, 3);
    return true;
  }
  stopMove() {
    this.move = null;
    this.moveTime = 0;
  }

  stepMove(dt, game) {
    const name = this.move;
    const move = Moves[name];
    const before = this.moveTime;
    this.moveTime += dt;
    const passed = (at) => at !== undefined && before < at && this.moveTime >= at;

    if (move.hop && passed(move.hop[0])) {
      this.vy = move.hop[1];
      this.onGround = false;
    }
    if (move.dash && this.moveTime < move.dash[0]) {
      this.vx = this.face * move.dash[1];
      this.vy = Math.min(this.vy, 0);
    }
    if (name === "plunge") {
      this.vx *= 0.86;
      this.vy = this.moveTime < 0.12 ? -30 : 540;
    }
    if (name === "flurry") {
      if (this.steer) this.face = this.steer;
      const beat = Math.floor(this.moveTime / move.beat);
      if (beat !== Math.floor(before / move.beat) || before === 0) {
        const angle = move.angles[beat % move.angles.length];
        this.hits.clear();
        this.thrusts.push({ angle, face: this.face, y: -11 + angle * 9, life: 0.17 });
        // 손보다 빠른 바늘 끝이 여러 갈래로 보입니다.
        for (const side of [-1, 1]) {
          const other = angle * 0.5 + side * (0.12 + Math.random() * 0.2);
          this.thrusts.push({ angle: other, face: this.face, y: -11 + other * 12, life: 0.09 + Math.random() * 0.05 });
        }
        this.strike(move, game);
        Sound.play("flurry");
      }
      if (!game.input.down.q || this.moveTime > move.most || !this.onGround) return this.act("pierce", game);
    }
    if (name === "pierce" && passed(move.hit[0])) this.thrusts.push({ angle: 0, face: this.face, y: -11, life: 0.22, big: true });
    if (move.shake && passed(move.hit[0])) {
      View.shake = move.shake;
      if (this.onGround) game.dust(this.x + this.face * 28, this.y, 8);
    }
    if (move.hit && this.moveTime >= move.hit[0] && this.moveTime <= move.hit[1]) this.strike(move, game);

    if (passed(move.release)) {
      this.needleAway = true;
      game.tools.push(new Hook(this));
      Sound.play("thread");
    }
    if (passed(move.cue)) this.cue(name, game);
    if (this.moveTime >= move.time) {
      this.stopMove();
      if (this.needleAway) this.act("reel", game);
    }
  }
  cue(name, game) {
    if (name === "trap") {
      game.tools.push(new Trap(this, game));
      Sound.play("stitch");
    }
    if (name === "rain") {
      for (let i = 0; i < 11; i++)
        game.shots.push(new Shot("key_good", this.x + this.face * (26 + i * 14), this.y - 150 - (i % 3) * 14, this.face * 40, 330, { good: true, power: 1, fall: 480, w: 14, h: 14, spin: 6, life: 1.2, wait: i * 0.04 }));
      Sound.play("key");
    }
    if (name === "weight") {
      game.tools.push(new Weight(this));
      Sound.play("coin");
    }
    if (name === "burst") {
      this.shield = 0;
      this.safe = Math.max(this.safe, 0.5);
      game.burst(this.x, this.y, 74, 2);
    }
    if (name === "quilt") game.quilt();
  }

  strike(move, game) {
    const [bx, by, w, h] = move.box;
    const box = { x: this.x + this.face * bx, y: this.y + by, w, h };
    for (const foe of game.foes) {
      if (this.hits.has(foe) || !touching(box, foe.body())) continue;
      this.hits.add(foe);
      const side = bx ? this.face : Math.sign(foe.x - this.x) || this.face;
      if (!foe.damage(move.power, side, game, { push: move.push, lift: move.lift, light: move.power < 1 })) continue;
      this.warm(move.power < 1 ? 1.5 : 4 + move.power * 2);
      const at = { x: clamp(foe.x, box.x - w / 2, box.x + w / 2), y: clamp(foe.y - foe.h / 2, box.y - h, box.y) };
      if (move.power < 1) at.y = this.y - 12 + (Math.random() - 0.5) * 16;
      game.spark(at.x, at.y, move.power);
      if (move.power > 1) game.hold = Math.max(game.hold, 0.08);
      // 공중에서 맞히면 잠깐 더 떠 있습니다.
      if (!this.onGround && this.move === "whirl") this.vy = Math.min(this.vy, -60);
    }
    for (const shot of game.shots)
      if (!shot.good && shot.breaks && shot.wait <= 0 && touching(box, shot)) {
        shot.life = 0;
        game.spark(shot.x, shot.y, 1);
      }
  }

  // 실 끝의 바늘이 손에 돌아왔습니다.
  regain(game) {
    this.needleAway = false;
    Sound.play("catch");
    if (!this.move || this.move === "reel") this.act("catch", game);
  }

  useItem(i, game) {
    if (this.items[i] <= 0) return;
    if (i === 0) {
      if (this.hearts >= this.full) return game.say("솜이 이미 가득해요");
      this.hearts = Math.min(this.full, this.hearts + 2);
    }
    if (i === 1) game.sweep();
    if (i === 2) game.slow = 5;
    if (i === 3) {
      if (this.warmth >= 100) return game.say("온기가 이미 가득해요");
      this.warm(50);
    }
    this.items[i]--;
    Sound.play("item");
    game.say(TEXT.items[i]);
    game.sparkle(this.x, this.y - 14, 12, "#ffc65a");
  }

  warm(amount) {
    this.warmth = Math.min(100, this.warmth + amount);
  }

  damage(from, game, amount = 1) {
    if (this.untouchable || game.mode !== "play") return false;
    if (this.shield > 0) {
      this.shield = 0;
      this.safe = 0.8;
      this.squashSpeed = -3;
      Sound.play("block");
      game.cotton(this.x, this.y - 14, 14);
      return true;
    }
    this.hearts -= amount;
    this.safe = 1.3;
    this.hurt = 0.3;
    this.roll = 0;
    this.stopMove();
    this.want = null;
    this.face = this.x < from ? 1 : -1;
    this.vx = -this.face * 150;
    this.vy = -170;
    game.cotton(this.x, this.y - 14, 9);
    game.hold = 0.07;
    View.shake = 4;
    Sound.play("hurt");
    if (this.hearts <= 0) game.fall();
    return true;
  }

  fell(game) {
    this.hearts--;
    Sound.play("hurt");
    if (this.hearts <= 0) return game.fall();
    this.stopMove();
    Object.assign(this, { x: this.solid.x, y: this.solid.y, vx: 0, vy: 0, roll: 0, safe: 1.5, hurt: 0 });
    game.cotton(this.x, this.y - 14, 12);
  }
  // 대화나 정화를 시작할 때 하던 동작을 멈춥니다.
  rest() {
    Object.assign(this, { vx: 0, hurt: 0, roll: 0, gliding: false, want: null, steer: 0 });
    this.stopMove();
  }

  // 지금 할 자세를 정하고 몸을 그쪽으로 움직입니다. 다리와 윗몸은 따로 정해서 달리면서도 공격합니다.
  animate(dt, game) {
    this.time += dt;
    const speed = Math.abs(this.vx);
    const forward = this.vx * this.face;
    let [id, pose, ease] = ["idle", null, 0.07];
    const braking = this.onGround && !this.move && ((this.steer && this.steer * this.vx < -30) || (!this.steer && speed > 70));
    if (game.mode === "sew") [id, pose] = ["sew", Walk.sew(this.time)];
    else if (game.mode === "clear") [id, pose, ease] = ["cheer", Walk.cheer(this.time), 0.1];
    else if (this.hurt > 0) [id, pose, ease] = ["hurt", Walk.hurt(), 0.03];
    else if (this.rolling) [id, pose, ease] = ["roll", Walk.roll(this.rollSpin), 0.035];
    else if (this.flip > 0) [id, pose, ease] = ["flip", Walk.flip(1 - this.flip / TUNE.flipTime), 0.04];
    else if (this.gliding) [id, pose, ease] = ["glide", Walk.glide(this.time), 0.08];
    else if (!this.onGround) [id, pose, ease] = ["air", Walk.air(clamp(this.vy / 260, -1, 1)), 0.05];
    else if (braking) [id, pose, ease] = ["skid", Walk.skid(), 0.05];
    else if (speed > 14) {
      const power = clamp(speed / TUNE.run, 0.35, 1);
      const before = this.phase;
      this.phase = (this.phase + (speed * dt) / TUNE.stride) % 1;
      [id, pose, ease] = ["run", Walk.run(forward < 0 ? 1 - this.phase : this.phase, power), 0.06];
      // 속도를 올릴 때는 몸을 더 숙입니다.
      if (this.steer) pose.lean += clamp((TUNE.run - speed) / 420, 0, 0.3);
      if (Math.floor(before * 2) !== Math.floor(this.phase * 2) && speed > 60) {
        game.dust(this.x - this.face * 6, this.y, 1);
        if (game.mode === "play") Sound.play("step");
      }
    } else {
      this.phase = 0.05;
      this.idleTime += dt;
      pose = Walk.idle(this.idleTime);
    }
    if (id !== "idle") this.idleTime = 0;
    if (id === "skid" && Math.random() < 0.5) game.dust(this.x + Math.sign(this.vx) * 7, this.y, 1);

    const move = Moves[this.move];
    if (move && game.mode === "play") {
      const upper = moveAt(move, this.moveTime);
      const layered = !move.legs && (id === "run" || !this.onGround);
      for (const key in upper) if (!layered || !LEGS.has(key)) pose[key] = layered && key === "lean" ? pose.lean * 0.6 + upper.lean * 0.7 : upper[key];
      id = `${layered ? id : "stand"}:${this.move}:${this.moveCount}`;
      ease = this.move === "lunge" || this.move === "yank" ? 0.025 : 0.032;
    }

    // 착지하면 눌렸다가 되돌아오고, 뛰어오르면 늘어납니다.
    this.squashSpeed += (-this.squash * 420 - this.squashSpeed * 26) * dt;
    this.squash = clamp(this.squash + this.squashSpeed * dt, -0.3, 0.2);
    const target = { ...REST, ...pose };
    target.tall *= 1 + this.squash;
    if (this.squash < 0) target.nod -= this.squash * 0.8;
    this.rig.follow(target, id, this.face, dt, ease);
    this.rig.sway(this.x, this.y, dt, -6);
    this.rig.mark(Boolean(move?.swish) && this.moveTime >= move.swish[0] && this.moveTime <= move.swish[1], this.x, this.y);

    for (const thrust of this.thrusts) thrust.life -= dt;
    this.thrusts = this.thrusts.filter((thrust) => thrust.life > 0);
    for (const ghost of this.ghosts) ghost.life -= dt;
    this.ghosts = this.ghosts.filter((ghost) => ghost.life > 0);
    const fast = this.rolling || (this.move === "lunge" && this.moveTime < 0.2) || (this.move === "plunge" && this.moveTime > 0.12);
    this.ghostClock = fast ? (this.ghostClock ?? 0) + dt : 0.05;
    if (fast && this.ghostClock > 0.05) {
      this.ghostClock = 0;
      const copy = document.createElement("canvas");
      [copy.width, copy.height] = [RIG.w, RIG.h];
      copy.getContext("2d").drawImage(this.rig.canvas, 0, 0);
      this.ghosts.push({ canvas: copy, x: this.x, y: this.y, life: 0.2 });
    }
  }

  draw(camera, dawn, { needle = true } = {}) {
    const blink = this.safe > 0 && this.hurt <= 0 && this.roll <= 0 && Math.floor(this.time * 18) % 2 ? 0.4 : 1;
    const { g } = View;
    const [x, y] = [Math.round(this.x - camera), Math.round(this.y)];
    View.glow(x, y - 14, 30, 28, "#7f9ad8", 0.22 * (1 - dawn));
    for (const ghost of this.ghosts) {
      g.globalAlpha = ghost.life * 1.6;
      g.drawImage(ghost.canvas, Math.round(ghost.x - camera) - RIG.ox, Math.round(ghost.y) - RIG.oy);
    }
    this.rig.render(this.x, this.y, dawn, { needle: needle && !this.needleAway, blink: this.time % 3.7 < 0.11, floor: this.onGround });
    g.globalAlpha = blink;
    g.drawImage(this.rig.canvas, x - RIG.ox, y - RIG.oy);
    g.globalAlpha = 1;
    // 찌른 자리에 남는 빛줄기. 가운데가 굵고 양 끝이 가늡니다.
    for (const { angle, face, y: high, life, big } of this.thrusts) {
      const t = 1 - life / (big ? 0.22 : 0.17);
      const [from, to] = big ? [14 + t * 26, 74] : [14 + t * 22, 50 + t * 8];
      const at = (n, side = 0) => [x + face * n * Math.cos(angle), y + high + n * Math.sin(angle) * 0.8 + side];
      const inner = lerp(from, to, 0.25);
      const outer = lerp(from, to, 0.85);
      View.line(...at(from), ...at(to), "#ffffff", 1 - t * 0.7);
      for (const side of big ? [-2, -1, 1, 2] : [1]) View.line(...at(inner + Math.abs(side) * 4, side), ...at(outer - Math.abs(side) * 5, side), Math.abs(side) > 1 ? "#6cb8e8" : "#a8e4f4", 0.9 - t * 0.8);
    }
    if (this.shield > 0) {
      const fade = this.shield < 1 && Math.floor(this.shield * 10) % 2 ? 0.25 : 0.85;
      const far = Math.min(1, (4 - this.shield) * 5);
      for (let i = 0; i < 7; i++) {
        const a = this.time * 1.8 + (i / 7) * Math.PI * 2;
        View.sprite("puff", x + Math.cos(a) * 22 * far, y - 14 + Math.sin(a) * 19 * far, { alpha: fade });
      }
    }
  }
}

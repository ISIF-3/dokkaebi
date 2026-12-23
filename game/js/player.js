// 누비. 움직임과 스킬 숫자는 모두 이 파일 위쪽에 모아 두었습니다.
const TUNE = {
  run: 138,
  jump: 335,
  gravity: 930,
  fallMax: 430,
  glideMax: 46,
  rollSpeed: 250,
  rollTime: 0.36,
  rollWait: 0.5,
  hearts: 5,
  skills: { w: 4, e: 9 },
};

const STAND = 26;
const LOW = 14;

class Nubi {
  constructor(x, y) {
    Object.assign(this, { x, y, w: 14, h: STAND, vx: 0, vy: 0, face: 1, hearts: TUNE.hearts, warmth: 0 });
    Object.assign(this, { onGround: false, coyote: 0, wantJump: 0, roll: 0, rollWait: 0, airRoll: true, gliding: false });
    Object.assign(this, { stab: 0, stabHits: new Set(), throwing: 0, safe: 0, hurt: 0, shield: 0, time: 0, drop: 0 });
    this.wait = { w: 0, e: 0 };
    this.items = [1, 1, 1, 0];
    this.solid = { x, y };
  }

  get rolling() {
    return this.roll > 0;
  }
  get untouchable() {
    return this.safe > 0 || this.roll > 0.06;
  }

  update(dt, game) {
    const key = game.input;
    this.time += dt;
    for (const name of ["coyote", "wantJump", "rollWait", "stab", "throwing", "safe", "hurt", "shield", "drop"]) this[name] = Math.max(0, this[name] - dt);
    for (const name of ["w", "e"]) this.wait[name] = Math.max(0, this.wait[name] - dt);

    const move = (key.down.right ? 1 : 0) - (key.down.left ? 1 : 0);
    if (key.hit("jump")) this.wantJump = 0.12;
    if (key.hit("roll")) this.startRoll(move);

    if (this.rolling) {
      this.roll -= dt;
      this.vx = this.face * TUNE.rollSpeed;
      // 머리 위가 막혀 있으면 빠져나갈 때까지 계속 구릅니다.
      if (this.roll <= 0 && !game.world.free(this.x, this.y, this.w, STAND)) this.roll = 0.05;
      if (this.roll <= 0) this.vx *= 0.5;
    } else if (this.hurt <= 0) {
      if (move && this.stab <= 0) this.face = move;
      const target = move * TUNE.run * (this.stab > 0 && this.onGround ? 0.35 : 1);
      const grip = this.onGround ? 1500 : 950;
      this.vx += Math.max(-grip * dt, Math.min(grip * dt, target - this.vx));
    }
    this.h = this.rolling ? LOW : STAND;

    if (this.wantJump > 0 && this.coyote > 0 && !(this.rolling && !game.world.free(this.x, this.y, this.w, STAND))) {
      if (key.down.down && game.world.onPlank(this)) {
        this.drop = 0.18;
      } else {
        this.vy = -TUNE.jump;
        this.roll = 0;
        Sound.play("jump");
        game.dust(this.x, this.y, 5);
      }
      this.wantJump = this.coyote = 0;
      this.onGround = false;
    }
    if (key.hit("down") && game.world.onPlank(this)) this.drop = 0.18;
    if (this.vy < -120 && !key.down.jump) this.vy += 1500 * dt;

    this.gliding = !this.onGround && this.vy > 0 && key.down.jump && !this.rolling && this.hurt <= 0;
    this.vy = Math.min(this.vy + TUNE.gravity * dt, this.gliding ? TUNE.glideMax : TUNE.fallMax);

    const wasGround = this.onGround;
    game.world.move(this, dt, this.drop > 0);
    if (this.onGround) {
      this.coyote = 0.1;
      this.airRoll = true;
      if (!wasGround) {
        Sound.play("land");
        game.dust(this.x, this.y, 4);
      }
      if (game.world.safeSpot(this)) this.solid = { x: this.x, y: this.y };
    }

    this.act(key, game);
    if (this.y > H + 60) this.fell(game);
  }

  startRoll(move) {
    if (this.rollWait > 0 || this.rolling || (!this.onGround && !this.airRoll)) return;
    if (move) this.face = move;
    if (!this.onGround) this.airRoll = false;
    this.roll = TUNE.rollTime;
    this.rollWait = TUNE.rollTime + TUNE.rollWait;
    this.vy = Math.min(this.vy, 40);
    this.stab = 0;
    Sound.play("roll");
  }

  act(key, game) {
    if (key.hit("up") && game.interact()) return;
    ["item1", "item2", "item3", "item4"].forEach((name, i) => key.hit(name) && this.useItem(i, game));
    if (this.hurt > 0 || this.rolling) return;

    if ((key.hit("q") || (key.down.q && this.stab <= 0)) && this.stab < 0.06) {
      this.stab = 0.27;
      this.stabHits.clear();
      Sound.play("stab");
    }
    if (this.stab > 0.06 && this.stab < 0.24) {
      const box = { x: this.x + this.face * 25, y: this.y - 2, w: 40, h: 26 };
      for (const foe of game.foes)
        if (!this.stabHits.has(foe) && touching(box, foe.body())) {
          this.stabHits.add(foe);
          if (foe.damage(1, this.face, game)) this.warm(6);
        }
      for (const shot of game.shots) if (!shot.good && shot.breaks && touching(box, shot)) shot.life = 0;
    }
    if (key.hit("w") && this.wait.w <= 0) {
      this.wait.w = TUNE.skills.w;
      this.throwing = 0.22;
      game.shots.push(new Shot("needle", this.x + this.face * 16, this.y - 12, this.face * 390, 0, { good: true, life: 0.62, w: 26, h: 8 }));
      Sound.play("thread");
    }
    if (key.hit("e") && this.wait.e <= 0) {
      this.wait.e = TUNE.skills.e;
      this.shield = 4;
      Sound.play("shield");
    }
    if (key.hit("r") && this.warmth >= 100) {
      this.warmth = 0;
      this.safe = Math.max(this.safe, 1.2);
      game.quilt();
    }
  }

  useItem(i, game) {
    if (this.items[i] <= 0) return;
    if (i === 0) {
      if (this.hearts >= TUNE.hearts) return game.say("솜이 이미 가득해요");
      this.hearts = Math.min(TUNE.hearts, this.hearts + 2);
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
      Sound.play("block");
      game.cotton(this.x, this.y - 14, 14);
      return true;
    }
    this.hearts -= amount;
    this.safe = 1.3;
    this.hurt = 0.28;
    this.stab = 0;
    this.vx = (this.x < from ? -1 : 1) * 150;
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
    Object.assign(this, { x: this.solid.x, y: this.solid.y, vx: 0, vy: 0, roll: 0, safe: 1.5, hurt: 0 });
    game.cotton(this.x, this.y - 14, 12);
  }

  // 대화나 정화를 시작할 때 하던 동작을 멈춥니다.
  rest() {
    Object.assign(this, { vx: 0, stab: 0, throwing: 0, hurt: 0, gliding: false });
  }

  pose() {
    if (this.hurt > 0) return "hurt";
    if (this.rolling) return `roll${Math.floor(this.time * 20) % 6}`;
    if (this.stab > 0.05 || this.throwing > 0.08) return "stab";
    if (this.gliding) return `glide${Math.floor(this.time * 5) % 2}`;
    if (!this.onGround) return this.vy < 0 ? "jump" : "fall";
    if (Math.abs(this.vx) > 20) return `run${Math.floor(this.time * 13) % 6}`;
    return `idle${Math.floor(this.time * 3) % 4}`;
  }

  draw(camera, dawn) {
    const blink = this.safe > 0 && this.hurt <= 0 && Math.floor(this.time * 18) % 2 ? 0.35 : 1;
    const flip = this.face < 0;
    const [x, y] = [this.x - camera, this.y + (this.gliding ? 2 : 0)];
    View.glow(x, y - 14, 30, 28, "#7f9ad8", 0.22 * (1 - dawn));
    const pose = this.pose();
    if (dawn < 1) View.sprite(`nubi_${pose}_night`, x, y, { flip, alpha: blink });
    // 밤에도 어두운 배경에 묻히지 않도록 밝은 그림을 조금 겹칩니다.
    View.sprite(`nubi_${pose}_day`, x, y, { flip, alpha: blink * Math.max(0.45, dawn) });
    if (this.stab > 0.05) {
      const t = 1 - this.stab / 0.27;
      const reach = 24 + t * 26;
      for (const [dy, length] of [[-15, 20], [-11, 28], [-7, 16]]) View.rect(x + this.face * reach - length / 2, y + dy, length, 1, "#e8fbff", 0.75 * (1 - t));
    }
    if (this.shield > 0) {
      const fade = this.shield < 1 && Math.floor(this.shield * 10) % 2 ? 0.25 : 0.8;
      for (let i = 0; i < 6; i++) {
        const a = this.time * 1.8 + (i / 6) * Math.PI * 2;
        View.sprite("puff", x + Math.cos(a) * 21, y - 14 + Math.sin(a) * 19, { alpha: fade });
      }
    }
  }
}

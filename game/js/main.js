// 게임의 흐름. 제목, 장 표지, 놀이, 대화, 멈춤, 끝 화면을 오가고 1초에 60번 계산합니다.
const KEYS = {
  ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Space: "jump", ShiftLeft: "roll", ShiftRight: "roll",
  KeyQ: "q", KeyW: "w", KeyE: "e", KeyR: "r", Enter: "ok", NumpadEnter: "ok", KeyP: "pause", Escape: "pause", KeyM: "mute",
  Digit1: "item1", Digit2: "item2", Digit3: "item3", Digit4: "item4", Numpad1: "item1", Numpad2: "item2", Numpad3: "item3", Numpad4: "item4",
};

const input = {
  down: {},
  pressed: {},
  hit(name) {
    return Boolean(this.pressed[name]);
  },
};

// 어느 장까지 왔는지와 찾은 기억 조각을 이 브라우저에 남깁니다. 저장할 수 없는 곳에서도 게임은 됩니다.
const Save = {
  data: { chapter: 0, memories: {} },
  load() {
    try {
      const data = JSON.parse(localStorage.getItem("dokkaebi"));
      if (LEVELS[data?.chapter]) this.data = { chapter: data.chapter, memories: { ...data.memories } };
    } catch {}
  },
  store() {
    try {
      localStorage.setItem("dokkaebi", JSON.stringify(this.data));
    } catch {}
  },
  found(id) {
    return this.data.memories[id] ?? [];
  },
  // 기억 조각을 네 개 모을 때마다 솜이 한 뭉치 늘어납니다.
  get hearts() {
    return TUNE.hearts + Math.floor(LEVELS.reduce((sum, level) => sum + this.found(level.id).length, 0) / 4);
  },
};
// 장의 끝에서 배우는 기술
const LESSONS = { school: "rain", market: "weight" };
const PITCH = { room: 1, alley: 0.89, roof: 1, school: 1.12, market: 1.06, apart: 0.84 };

class Game {
  constructor() {
    this.input = input;
    this.time = 0;
    this.carry = null;
    this.toTitle();
  }
  toTitle() {
    this.mode = "title";
    this.pick = Save.data.chapter;
    this.chapter = LEVELS.findIndex((level) => level.id === "roof");
    this.open();
    this.nubi.x = 320;
  }
  // 장의 처음에서 시작할 준비를 합니다.
  open() {
    globalThis.LEVEL = LEVELS[this.chapter];
    this.story = TEXT.chapters[LEVEL.id];
    this.record = null;
    this.clock = 0;
    this.reset();
  }

  // 장의 처음, 또는 마지막으로 쉰 등불에서 다시 시작합니다.
  reset() {
    const { record } = this;
    const start = record ?? LEVEL.start;
    this.world = new World(LEVEL);
    this.nubi = new Nubi(start.x, start.y);
    const { items, warmth } = record ?? this.carry ?? {};
    if (items) Object.assign(this.nubi, { items: [...items], warmth });
    this.nubi.full = this.nubi.hearts = Save.hearts;
    for (const [id, skill] of Object.entries(LESSONS)) this.nubi.learned[skill] = LEVELS.findIndex((level) => level.id === id) < this.chapter;
    this.freed = record?.freed ?? 0;
    this.foes = LEVEL.foes.map((f, id) => Object.assign(new Kinds[f.type](f.x, f.y), { spot: id })).filter((f) => !record || record.foes.has(f.spot));
    this.foes.push(...LEVEL.arenas.map((a) => new Bosses[a.boss](a.x, a.y)));
    this.pickups = LEVEL.pickups.map((p, spot) => ({ ...p, spot })).filter((p) => !record || record.pickups.has(p.spot));
    this.found = new Set(Save.found(LEVEL.id));
    Object.assign(this, { tools: [], sparks: [], shots: [], bits: [], lights: [], hold: 0, slow: 0, arena: null, talking: null, sewing: null, dawn: 0, brighten: false, fade: 1 });
    Object.assign(this, { notice: { text: "", time: 0 }, quiltTime: 0, sweepTime: 0, met: { ...record?.met }, lit: record?.lit ?? -1 });
    [this.camera, this.cameraY] = this.cameraGoal();
  }

  // 그림을 불러오는 동안 장의 표지를 보여 줍니다.
  enter(chapter) {
    this.chapter = chapter;
    this.open();
    Save.data.chapter = chapter;
    Save.store();
    this.mode = "card";
    this.cardTime = 0;
    this.ready = false;
    View.prepare(LEVEL).then(() => {
      this.ready = true;
      // 다음 장의 그림은 미리 받아 둡니다.
      if (LEVELS[chapter + 1]) View.prepare(LEVELS[chapter + 1]).catch(() => {});
    }).catch((error) => (this.cardError = error.message));
  }
  leave() {
    this.carry = { items: [...this.nubi.items], warmth: this.nubi.warmth };
    if (LEVELS[this.chapter + 1]) this.enter(this.chapter + 1);
    else this.toTitle();
  }

  // 적이 노리는 상대. 분신이 있으면 분신에게 속습니다.
  get prey() {
    return this.tools.find((tool) => tool instanceof Decoy) ?? this.nubi;
  }

  say(text) {
    this.notice = { text, time: 1.6 };
  }
  talk(lines, after, kind = false) {
    this.talking = { lines, index: 0, shown: 0, after, kind };
    this.nubi.rest();
    this.mode = "talk";
  }

  // 위 방향키. 가까운 도깨비를 꿰매거나 친구와 이야기합니다.
  nearby() {
    const { nubi } = this;
    const boss = this.foes.find((f) => f.boss && f.tired && Math.abs(f.x - nubi.x) < 84);
    if (boss && nubi.onGround) return { boss, text: TEXT.purify, x: boss.x, y: boss.y - 92 };
    const { exit } = LEVEL;
    if (exit && nubi.onGround && Math.abs(exit.x - nubi.x) < exit.w / 2 && Math.abs(exit.y - nubi.y) < 6) return { exit, text: TEXT.door, x: exit.x, y: exit.y - 66 };
    const friend = LEVEL.friends.find((f) => Math.abs(f.x - nubi.x) < 46 && Math.abs(f.y - nubi.y) < 30);
    if (friend) return { friend, text: TEXT.talk, x: friend.x, y: friend.y - 96 };
    return null;
  }
  interact() {
    const near = this.nearby();
    if (!near) return false;
    if (near.boss) {
      this.dropTools();
      this.sewing = { boss: near.boss, time: 0 };
      this.mode = "sew";
      this.nubi.face = Math.sign(near.boss.x - this.nubi.x) || 1;
      this.nubi.rest();
      return true;
    }
    if (near.exit) {
      if (near.exit.clear && this.foes.length) this.say(this.story.blocked);
      else this.leave();
      return true;
    }
    const { who, rest, gift } = near.friend;
    const again = this.met[who];
    this.met[who] = true;
    if (rest) {
      if (!again) this.nubi.items[0]++;
      this.rest(near.friend);
    }
    this.talk((again && this.story[`${who}Again`]) || this.story[who], () => {
      if (gift && !again) this.gain(gift);
    });
    return true;
  }
  // 솜을 채우고, 쓰러지면 여기서 다시 시작하도록 적어 둡니다.
  rest({ x, y }) {
    const { nubi } = this;
    nubi.hearts = nubi.full;
    this.record = {
      x, y, freed: this.freed, items: [...nubi.items], warmth: nubi.warmth, met: { ...this.met }, lit: this.lit,
      foes: new Set(this.foes.map((f) => f.spot)), pickups: new Set(this.pickups.map((p) => p.spot)),
    };
    Sound.play("item");
    this.sparkle(nubi.x, nubi.y - 14, 18, "#ffc65a");
  }
  gain(slot) {
    this.nubi.items[slot - 1]++;
    this.say(`${TEXT.items[slot - 1]}: ${TEXT.itemHelp[slot - 1]}`);
    Sound.play("item");
  }
  // 등불을 켜고, 기억 조각과 물건을 줍습니다.
  collect() {
    const { nubi } = this;
    const touch = (p) => Math.abs(p.x - nubi.x) < 20 && Math.abs(p.y - nubi.y + 10) < 24;
    LEVEL.lamps.forEach((lamp, i) => {
      if (i <= this.lit || !nubi.onGround || Math.abs(lamp.x - nubi.x) > 16 || Math.abs(lamp.y - nubi.y) > 4) return;
      this.lit = i;
      this.rest(lamp);
      this.say(TEXT.rested);
    });
    for (const p of this.pickups.filter(touch)) {
      this.pickups = this.pickups.filter((other) => other !== p);
      this.gain(p.slot);
      this.sparkle(p.x, p.y, 12, "#ffc65a");
    }
    LEVEL.memories.forEach((p, i) => {
      if (this.found.has(i) || !touch(p) || this.mode !== "play") return;
      this.found.add(i);
      Save.data.memories[LEVEL.id] = [...this.found];
      Save.store();
      const grown = Save.hearts > nubi.full;
      nubi.full = Save.hearts;
      if (grown) nubi.hearts++;
      Sound.play("memory");
      this.sparkle(p.x, p.y, 24, "#a8d8ff");
      this.talk([["memory", this.story.memories[i]]], () => grown && this.say(TEXT.grown));
    });
  }

  // 바늘땀으로 이어 붙이는 정화 장면
  sew(dt) {
    const { sewing, nubi } = this;
    const before = sewing.time;
    sewing.time += dt;
    if (Math.floor(before * 6) !== Math.floor(sewing.time * 6) && sewing.time < 1.7) Sound.tone(500 + sewing.time * 260, 700 + sewing.time * 260, 0.1, { volume: 0.12 });
    if (sewing.time > 1.7 && !sewing.done) {
      sewing.done = true;
      const { boss } = sewing;
      boss.state = "good";
      boss.flash = 1;
      this.freed++;
      nubi.hearts = Math.min(nubi.full, nubi.hearts + 1);
      Sound.play("purify");
      this.sparkle(boss.x, boss.y - 45, 60, "#ffc65a");
      this.lights.push({ x: boss.x, y: boss.y - 30, r: 90, power: 0 });
      View.shake = 3;
      this.brighten = true;
    }
    if (sewing.time > 3.2) {
      this.sewing = null;
      this.arena = null;
      this.world.walls = [];
      this.talk(this.story.bossAfter, () => this.finish(), true);
    }
  }
  dropTools() {
    for (const foe of this.foes) foe.held = false;
    this.tools = [];
    this.nubi.needleAway = false;
  }
  finish() {
    this.mode = "clear";
    this.clearTime = 0;
    const skill = LESSONS[LEVEL.id];
    if (skill) Sound.play("item");
  }
  fall() {
    this.mode = "down";
    this.downTime = 0;
    this.cotton(this.nubi.x, this.nubi.y - 12, 30);
  }

  // 먹물에서 풀려난 불이 주황으로 바뀌어 동네를 밝힙니다.
  free(x, y) {
    this.freed++;
    this.bits.push({ soul: true, x, y, vx: (Math.random() - 0.5) * 20, vy: -34, life: 1.7, full: 1.7 });
    this.lights.push({ x, y: y + 6, r: 54, power: 0 });
    this.sparkle(x, y, 10, "#ffb45c");
    Sound.play("soul");
  }
  quilt() {
    this.quiltTime = 0.9;
    this.hold = 0.12;
    this.shots = this.shots.filter((s) => s.good);
    for (const foe of [...this.foes]) if (Math.abs(foe.x - this.camera - W / 2) < W / 2 + 30 && Math.abs(foe.y - this.cameraY - H / 2) < H / 2 + 20 && !["wait", "good"].includes(foe.state)) foe.damage(8, Math.sign(foe.x - this.nubi.x) || 1, this, { push: 160, lift: 160 });
    View.shake = 6;
    Sound.play("quilt");
  }
  sweep() {
    this.sweepTime = 0.6;
    this.shots = this.shots.filter((s) => s.good);
    for (const foe of [...this.foes]) {
      const push = Math.sign(foe.x - this.nubi.x) || 1;
      if (Math.abs(foe.x - this.nubi.x) < 170 && Math.abs(foe.y - this.nubi.y) < 90 && !["wait", "good"].includes(foe.state) && foe.damage(2, push, this, { push: 380, lift: 90 })) this.nubi.warm(3);
    }
    Sound.noise(0.5, { volume: 0.3, low: 1800 });
  }

  // 솜 방패와 분신이 터질 때. 둘레의 적을 밀어냅니다.
  burst(x, y, reach, power) {
    for (const foe of [...this.foes]) {
      if (Math.hypot(foe.x - x, foe.y - foe.h / 2 - y + 14) > reach + foe.w / 2 || ["wait", "good"].includes(foe.state)) continue;
      if (foe.damage(power, Math.sign(foe.x - x) || 1, this, { push: 300, lift: 120 })) this.nubi.warm(5);
    }
    this.shots = this.shots.filter((s) => s.good || Math.hypot(s.x - x, s.y - y + 14) > reach);
    this.sparks.push({ ring: reach, x, y: y - 14, life: 0.32, full: 0.32, color: "#fff0dc" });
    this.cotton(x, y - 14, 30);
    View.shake = 4;
    Sound.play("puff");
  }
  // 내려꽂은 자리에서 바닥을 따라 퍼지는 충격
  shock(x, y, reach, power) {
    for (const foe of [...this.foes])
      if (Math.abs(foe.x - x) < reach + foe.w / 2 && Math.abs(foe.y - y) < 30 && !["wait", "good"].includes(foe.state) && foe.damage(power, Math.sign(foe.x - x) || 1, this, { push: 110, lift: 200 })) this.nubi.warm(6);
    this.sparks.push({ wave: reach, x, y, life: 0.28, full: 0.28 });
    for (const side of [-1, 1]) for (let i = 1; i < 5; i++) this.dust(x + side * i * 11, y, 2);
    this.hold = Math.max(this.hold, 0.06);
    View.shake = 6;
    Sound.play("smash");
  }
  // 이단 점프로 밟은 솜이 발밑에서 퍼집니다.
  hop(x, y) {
    this.sparks.push({ ring: 20, x, y: y + 1, life: 0.26, full: 0.26, color: "#fff6ea" });
    for (let i = -3; i <= 3; i++) this.bit(x + i * 3, y, i * 26, 40 + Math.random() * 40, 0.4, i % 2 ? "#fff6ea" : "#d8c8cc", 3, -60);
  }
  // 보스가 천장에서 떨어뜨리는 것. 떨어질 자리를 먼저 보여 줍니다.
  drop(look, x, wait, options) {
    this.shots.push(new Shot(look, x, this.arena.y - 270, 0, 80, { fall: 420, w: 10, h: 10, wait, ...options }));
  }
  // 맞은 자리에 튀는 네 갈래 불꽃
  spark(x, y, power) {
    this.sparks.push({ star: 7 + power * 5, x, y, turn: Math.random() * 0.8, life: 0.16, full: 0.16 });
  }

  bit(x, y, vx, vy, life, color, size, fall) {
    this.bits.push({ x, y, vx, vy, life, full: life, color, size, fall });
  }
  scatter(n, make) {
    for (let i = 0; i < n; i++) make(Math.random() * Math.PI * 2, Math.random());
  }
  dust(x, y, n) {
    this.scatter(n, (a, r) => this.bit(x + Math.cos(a) * 7, y - 1, Math.cos(a) * 34, -10 - r * 26, 0.35, "#8a94b8", 2, 40));
  }
  cotton(x, y, n) {
    this.scatter(n, (a, r) => this.bit(x, y, Math.cos(a) * (40 + r * 80), Math.sin(a) * 80 - 50, 0.8 + r * 0.5, r > 0.5 ? "#fff6ea" : "#d8c8cc", 3, 90));
  }
  inkSplash(x, y, n, push) {
    this.scatter(n, (a, r) => this.bit(x, y, push * (60 + r * 110) + Math.cos(a) * 40, Math.sin(a) * 90 - 40, 0.5, r > 0.7 ? "#6cc3f5" : "#0b0a18", 2 + Math.round(r * 2), 420));
  }
  sparkle(x, y, n, color) {
    this.scatter(n, (a, r) => this.bit(x, y, Math.cos(a) * (30 + r * 90), Math.sin(a) * (30 + r * 90), 0.6 + r * 0.6, r > 0.6 ? "#fff4c8" : color, 2, -20));
  }

  cameraGoal() {
    const { arena, nubi } = this;
    const [from, to] = arena ? [arena.from, arena.to - W] : [0, LEVEL.width - W];
    const x = Math.max(from, Math.min(Math.max(from, to), nubi.x + nubi.face * 44 - W / 2));
    return [x, clamp(arena ? arena.y - 300 : nubi.y - 218, LEVEL.top, 0)];
  }

  watchArena() {
    if (this.arena) return;
    for (const arena of LEVEL.arenas) {
      const boss = this.foes.find((f) => f.id === arena.boss);
      if (boss.state !== "wait" || this.nubi.x < arena.trigger || Math.abs(this.nubi.y - arena.y) > 70 || !this.nubi.onGround) continue;
      this.arena = arena;
      this.world.walls = [{ x: arena.from - 20, y: -1200, w: 20, h: 2000 }, { x: arena.to, y: -1200, w: 20, h: 2000 }];
      this.foes = this.foes.filter((f) => f.boss || f.x < arena.from - 60 || f.x > arena.to + 60);
      this.talk(this.story.bossBefore, () => boss.go("idle"));
    }
  }

  step(dt) {
    this.time += dt;
    View.shake = Math.max(0, View.shake - dt * 18);
    this.fade = Math.max(0, this.fade - dt * 2);
    if (this.brighten) this.dawn = Math.min(1, this.dawn + dt * 0.4);
    if (input.hit("mute")) Sound.toggle();
    this[`step_${this.mode}`]?.(dt);
    if (this.mode !== "pause") {
      this.settle(dt);
      if (this.hold <= 0 || this.mode !== "play") this.nubi.animate(dt, this);
    }
    input.pressed = {};
  }
  step_title() {
    const turn = (input.hit("right") ? 1 : 0) - (input.hit("left") ? 1 : 0);
    if (turn) {
      this.pick = (this.pick + turn + LEVELS.length) % LEVELS.length;
      Sound.play("talk");
    }
    if (input.hit("ok") || input.hit("jump")) {
      Sound.start();
      this.carry = null;
      this.enter(this.pick);
    }
  }
  step_card(dt) {
    this.cardTime += dt;
    const skip = this.cardTime > 0.6 && (input.hit("ok") || input.hit("jump"));
    if (!this.ready || (this.cardTime < 6.5 && !skip)) return;
    this.fade = 1;
    this.mode = "play";
    if (this.story.intro) this.talk(this.story.intro);
  }
  step_pause() {
    if (input.hit("pause") || input.hit("ok")) this.mode = this.before;
    else if (input.hit("q")) this.toTitle();
  }
  step_talk(dt) {
    const { talking } = this;
    const line = talking.lines[talking.index][1];
    const before = Math.floor(talking.shown);
    talking.shown = Math.min(line.length, talking.shown + dt * 32);
    if (Math.floor(talking.shown) > before && before % 3 === 0) Sound.play("talk");
    if (!["ok", "jump", "up", "q"].some((k) => input.hit(k))) return;
    if (talking.shown < line.length) talking.shown = line.length;
    else if (++talking.index >= talking.lines.length) {
      this.mode = "play";
      this.talking = null;
      talking.after?.();
    } else talking.shown = 0;
  }
  step_sew(dt) {
    this.sew(dt);
    this.follow(dt);
  }
  step_down(dt) {
    this.downTime += dt;
    if (this.downTime > 0.8 && (input.hit("ok") || input.hit("jump"))) {
      this.reset();
      this.mode = "play";
    }
  }
  step_clear(dt) {
    this.clearTime += dt;
    if (this.clearTime > 1.5 && input.hit("ok")) this.leave();
  }
  step_play(dt) {
    if (input.hit("pause")) {
      this.before = "play";
      this.mode = "pause";
      return;
    }
    this.clock += dt;
    this.notice.time -= dt;
    this.slow = Math.max(0, this.slow - dt);
    if (this.hold > 0) {
      this.hold -= dt;
      // 멈칫하는 동안 누른 키를 잃지 않습니다.
      this.kept = { ...this.kept, ...input.pressed };
      return;
    }
    if (this.kept) {
      input.pressed = { ...this.kept, ...input.pressed };
      this.kept = null;
    }
    this.nubi.update(dt, this);
    if (this.mode !== "play") return;
    for (const tool of this.tools) tool.update(dt, this);
    this.tools = this.tools.filter((tool) => !tool.gone);
    const foeTime = this.slow > 0 ? dt * 0.4 : dt;
    for (const foe of this.foes) if (foe.boss || (Math.abs(foe.x - this.nubi.x) < 520 && Math.abs(foe.y - this.nubi.y) < 260)) foe.tick(foeTime, this);
    for (const shot of this.shots) shot.update(shot.good ? dt : foeTime, this);
    this.foes = this.foes.filter((f) => !f.gone);
    this.shots = this.shots.filter((s) => s.life > 0 && s.y < H + 40);
    this.collect();
    if (this.mode === "play") this.watchArena();
    this.follow(dt);
  }
  follow(dt) {
    const [x, y] = this.cameraGoal();
    this.camera += (x - this.camera) * Math.min(1, dt * 5);
    this.cameraY += (y - this.cameraY) * Math.min(1, dt * 5);
  }
  // 대화나 정화 장면으로 넘어가도 효과가 굳지 않도록 언제나 흘려보냅니다.
  settle(dt) {
    this.quiltTime = Math.max(0, this.quiltTime - dt);
    this.sweepTime = Math.max(0, this.sweepTime - dt);
    if (this.mode !== "play") for (const foe of this.foes) foe.fade(dt);
    for (const b of this.bits) {
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.fall) b.vy += b.fall * dt;
    }
    this.bits = this.bits.filter((b) => b.life > 0);
    for (const s of this.sparks) s.life -= dt;
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const light of this.lights) light.power = Math.min(1, light.power + dt);
  }

  draw() {
    const { g } = View;
    if (this.mode === "card") return this.drawCard();
    const jolt = View.shake > 0 ? [Math.round((Math.random() - 0.5) * View.shake), Math.round((Math.random() - 0.5) * View.shake)] : [0, 0];
    const [camera, rise] = [Math.round(this.camera), Math.round(this.cameraY)];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    View.backdrop(LEVEL, camera, rise, this.dawn);
    // 여기부터는 맵의 좌표로 그립니다.
    g.setTransform(1, 0, 0, 1, jolt[0], jolt[1] - rise);
    View.ground(LEVEL, camera, rise, this.dawn);
    for (const light of this.lights) View.glow(light.x - camera, light.y, light.r, light.r * 0.7, "#ff9a3c", light.power * 0.5 * (1 - this.dawn * 0.6));
    if (this.mode === "title") return this.drawTitle();

    LEVEL.lamps.forEach((lamp, i) => View.sprite(i <= this.lit ? `spool${Math.floor(this.time * 6) % 2}` : "spool_off", lamp.x - camera, lamp.y));
    LEVEL.memories.forEach((p, i) => !this.found.has(i) && View.sprite("memory", p.x - camera, p.y + Math.sin(this.time * 2 + i) * 3, { angle: Math.sin(this.time * 1.3 + i) * 0.2 }));
    for (const f of LEVEL.friends) View.sprite(f.who, f.x - camera, f.y, { sy: 1 + Math.round(Math.sin(this.time * 2.4)) * 0.018, flip: this.nubi.x < f.x });
    for (const p of this.pickups) {
      const y = p.y + Math.sin(this.time * 3 + p.x) * 3;
      View.glow(p.x - camera, y, 20, 20, "#ffb45c", 0.6);
      View.sprite(`item${p.slot}`, p.x - camera, y);
    }
    for (const foe of this.foes) if (Math.abs(foe.x - camera - W / 2) < W / 2 + 90) foe.draw(camera);
    for (const shot of this.shots) shot.draw(camera, this);
    for (const tool of this.tools) tool.draw(camera, this);
    if (this.mode !== "down") this.nubi.draw(camera, this.dawn, { needle: this.mode !== "sew" });
    this.drawSparks(camera);
    if (this.sewing && !this.sewing.done) this.drawStitches(camera);
    for (const b of this.bits) {
      if (b.soul) View.sprite(`soul${Math.floor(this.time * 9) % 4}`, b.x - camera, b.y, { alpha: Math.min(1, b.life) });
      else View.rect(b.x - camera, b.y, b.size, b.size, b.color, Math.min(1, (b.life / b.full) * 1.6));
    }
    this.drawEffects(camera, rise);
    if (this.mode === "play") Hud.hints(this, camera);

    if (this.mode === "play") {
      const near = this.nearby();
      if (near) Hud.prompt(near.text, near.x - camera, near.y + Math.round(Math.sin(this.time * 4)));
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.mode !== "clear") Hud.play(this);
    if (this.mode === "talk") Hud.talk(this.talking, this.time);
    if (this.mode === "pause") this.drawPause();
    if (this.mode === "down") this.drawDown();
    if (this.mode === "clear") this.drawClear();
    if (this.fade > 0) View.rect(0, 0, W, H, "#07060f", this.fade);
  }

  drawSparks(camera) {
    for (const s of this.sparks) {
      const t = 1 - s.life / s.full;
      const x = s.x - camera;
      if (s.star) {
        const n = s.star * (0.5 + t * 0.7);
        for (let i = 0; i < 4; i++) {
          const a = s.turn + (i * Math.PI) / 2;
          const from = n * t * 0.8;
          View.line(x + Math.cos(a) * from, s.y + Math.sin(a) * from, x + Math.cos(a) * n, s.y + Math.sin(a) * n, i % 2 ? "#ffe0a0" : "#ffffff", 1 - t * 0.5);
        }
        if (t < 0.4) View.rect(x - 2, s.y - 2, 4, 4, "#ffffff");
      }
      if (s.ring) {
        const n = s.ring * (1 - (1 - t) ** 3);
        for (let a = 0; a < 40; a++) View.rect(x + Math.cos((a / 40) * Math.PI * 2) * n - 2, s.y + Math.sin((a / 40) * Math.PI * 2) * n * 0.8 - 2, 4 - t * 3, 4 - t * 3, s.color, 1 - t);
      }
      if (s.wave) {
        const n = s.wave * (1 - (1 - t) ** 2);
        for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
          const h = Math.max(1, (14 - i * 2) * (1 - t));
          View.rect(x + side * (n - i * 6) - 2, s.y - h, 4, h, i < 2 ? "#f4fdff" : "#8fd4f0", 1 - t);
        }
      }
    }
  }
  drawStitches(camera) {
    const { boss, time } = this.sewing;
    const count = Math.min(9, Math.floor(time * 6));
    const [hx, hy] = this.nubi.hand();
    const from = [hx - camera, hy];
    let last = from;
    for (let i = 0; i < count; i++) {
      const point = [boss.x - camera + (i % 2 ? 24 : -24), boss.y - 12 - i * 7];
      View.line(...last, ...point, "#e0404c");
      View.rect(point[0] - 1, point[1] - 1, 3, 3, "#fff4c8");
      last = point;
    }
    View.sprite("needle", last[0], last[1], { angle: count % 2 ? -0.3 : Math.PI + 0.3 });
    View.glow(boss.x - camera, boss.y - 40, 70, 60, "#ff9a3c", time * 0.4);
  }
  drawEffects(camera, rise) {
    if (this.quiltTime > 0) {
      const t = 1 - this.quiltTime / 0.9;
      const cloth = ["#e08b46", "#d8504c", "#5a8cc8", "#e8c868", "#6aa88a", "#a878b8"];
      const [cx, cy] = [this.nubi.x - camera, this.nubi.y - 14];
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 9; j++) {
          const [x, y] = [i * 40, j * 40 + rise];
          const far = Math.hypot(x + 20 - cx, y + 20 - cy) / 640;
          const show = Math.max(0, Math.min(1, (t * 2.4 - far) * 3)) * Math.max(0, 1 - Math.max(0, t - 0.55) * 2.6);
          if (show <= 0) continue;
          View.rect(x + 1, y + 1, 38, 38, cloth[(i * 2 + j * 3) % 6], show * 0.5);
          for (let k = 3; k < 38; k += 6) {
            View.rect(x + k, y, 3, 1, "#fff6ea", show);
            View.rect(x, y + k, 1, 3, "#fff6ea", show);
          }
        }
    }
    // 조각보에 누비가 가려지지 않게 위에 한 번 더 그립니다.
    if (this.quiltTime > 0 && this.mode === "play") this.nubi.draw(camera, this.dawn);
    if (this.sweepTime > 0) {
      const t = 1 - this.sweepTime / 0.6;
      for (const side of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const x = this.nubi.x - camera + side * (20 + t * 160 - i * 9);
          const y = this.nubi.y - 6 - ((i * 17) % 46) - Math.sin(t * 9 + i) * 6;
          View.rect(x, y, 5, 3, i % 2 ? "#e88a3c" : "#cf9f5c", 1 - t);
          View.rect(x - side * 14, y + 2, 12, 1, "#ffe0a0", (1 - t) * 0.6);
        }
    }
    if (this.slow > 0 && this.mode === "play") View.rect(0, rise, W, H, "#2f8f86", 0.12);
  }

  drawCard() {
    const { g } = View;
    const t = this.cardTime;
    g.setTransform(1, 0, 0, 1, 0, 0);
    View.rect(0, 0, W, H, "#07060f");
    View.text(this.story.number, 320, 96, 14, "#ffb45c", { align: "center", alpha: clamp(t * 2, 0, 1) });
    g.save();
    g.translate(320, 122);
    g.scale(2, 2);
    View.text(this.story.name, 0, 0, 14, "#fff2d8", { align: "center", bold: true, alpha: clamp(t * 2 - 0.4, 0, 1) });
    g.restore();
    // 바늘땀이 제목 밑을 지나갑니다.
    for (let i = 0; i < 26; i++) if (t * 24 > i) View.rect(192 + i * 10, 172, 6, 2, "#e0404c");
    this.story.opening.forEach((line, i) => View.text(line, 320, 200 + i * 24, 11, "#c8bcd8", { align: "center", alpha: clamp(t * 1.4 - 1 - i * 0.9, 0, 1) }));
    if (this.cardError) View.text(this.cardError, 320, 300, 11, "#ff9a8a", { align: "center" });
    else if (this.ready && t > 0.8 && Math.floor(t * 2) % 3) View.text("Enter", 320, 300, 11, "#8a82a8", { align: "center" });
  }
  drawTitle() {
    const { g } = View;
    View.rect(0, 0, W, H, "#07060f", 0.36);
    View.sprite("ssari", 124, 300, {});
    this.nubi.draw(0, 0);
    g.save();
    g.translate(320, 44);
    g.scale(4, 4);
    View.text(TEXT.title, 1, 1, 14, "#5a1c30", { align: "center", bold: true });
    View.text(TEXT.title, 0, 0, 14, "#fff2d8", { align: "center", bold: true });
    g.restore();
    View.text(TEXT.subtitle, 320, 117, 11, "#ffc878", { align: "center", shadow: "#0a0918" });
    Hud.legend(145);
    // 장 고르기
    const { number, name, memories } = TEXT.chapters[LEVELS[this.pick].id];
    View.rect(170, 202, 300, 50, "#0a0918", 0.78);
    View.rect(170, 202, 300, 1, "#ffb45c");
    View.key("←", 180, 214);
    View.key("→", 445, 214);
    View.text(`${number}  ${name}`, 320, 208, 14, "#fff2d8", { align: "center" });
    View.text(`기억 조각 ${Save.found(LEVELS[this.pick].id).length}/${memories.length}`, 320, 230, 9, "#a8c8f0", { align: "center" });
    LEVELS.forEach((_, i) => View.rect(320 - LEVELS.length * 6 + i * 12 + 2, 245, 8, 2, i === this.pick ? "#ffb45c" : "#4a4a78"));
    if (Math.floor(this.time * 2) % 3) View.text(TEXT.begin, 320, 322, 14, "#fff2d8", { align: "center", shadow: "#0a0918" });
  }
  drawPause() {
    View.rect(0, 0, W, H, "#07060f", 0.72);
    View.text("잠시 멈춤", 320, 20, 14, "#fff2d8", { align: "center", bold: true });
    Hud.legend(48);
    TEXT.moves.forEach(([keys, name, help, learned], i) => {
      const [x, y] = [i % 2 ? 330 : 40, 112 + Math.floor(i / 2) * 21];
      const known = !learned || this.nubi.learned[learned];
      let at = x;
      for (const key of keys) at += View.key(key, at, y, { on: known }) + 2;
      View.text(name, x + 62, y + 1, 11, known ? "#ffe0b0" : "#7a7898");
      View.text(known ? help : TEXT.locked[learned], x + 146, y + 3, 9, "#a8a0c0");
    });
    TEXT.items.forEach((name, i) => {
      View.sprite(`item${i + 1}`, 60 + i * 145, 284, { glow: 0 });
      View.text(`${i + 1} ${name}`, 74 + i * 145, 272, 11, "#ffe0b0");
      View.text(TEXT.itemHelp[i], 74 + i * 145, 288, 9, "#a8a0c0");
    });
    View.text("Enter 이어서 하기   Q 제목으로", 320, 318, 11, "#c8bcd8", { align: "center" });
  }
  drawDown() {
    const t = Math.min(1, this.downTime * 1.6);
    View.rect(0, 0, W, H, "#07060f", t * 0.8);
    if (t < 1) return;
    View.text("솜이 다 빠졌어요", 320, 140, 14, "#fff2d8", { align: "center", bold: true });
    View.text(this.record ? "마지막으로 쉰 곳에서 다시 일어나요" : "장의 처음에서 다시 일어나요", 320, 168, 11, "#c8bcd8", { align: "center" });
    if (Math.floor(this.time * 2) % 3) View.text("Enter를 눌러 다시 일어나기", 320, 206, 11, "#ffc878", { align: "center" });
  }
  drawClear() {
    const t = Math.min(1, this.clearTime / 1.2);
    const last = this.chapter === LEVELS.length - 1;
    const skill = LESSONS[LEVEL.id];
    View.rect(0, 50, W, last ? 176 : 138, "#2a1838", t * 0.82);
    if (t < 1) return;
    const seconds = Math.floor(this.clock);
    const rows = [
      [`${this.story.number}  ${this.story.name}`, 11, "#ffb45c", 20],
      [this.story.morning, 14, "#fff2d8", 26],
      [`정화한 도깨비 ${this.freed}   기억 조각 ${this.found.size}/${LEVEL.memories.length}   걸린 시간 ${Math.floor(seconds / 60)}분 ${seconds % 60}초`, 11, "#ffd8a0", 22],
      ...(skill ? [[TEXT.learned[skill], 11, "#a8e4f4", 22]] : []),
      ...(last ? [...TEXT.ending.map((line) => [line, 11, "#e8dcf0", 20]), [TEXT.next, 11, "#a8e4f4", 22]] : []),
    ];
    let y = 62;
    for (const [text, size, color, gap] of rows) {
      View.text(text, 320, y, size, color, { align: "center", bold: size === 14 });
      y += gap;
    }
    if (this.clearTime > 1.5 && Math.floor(this.time * 2) % 3) View.text(last ? "Enter를 눌러 제목으로" : "Enter를 눌러 다음 장으로", 320, y + 4, 11, "#ffc878", { align: "center" });
  }
}

{
  const canvas = document.getElementById("screen");
  const note = document.getElementById("note");
  const fit = () => {
    const dots = window.devicePixelRatio || 1;
    const room = Math.min(window.innerWidth / W, window.innerHeight / H);
    // 도트가 고르게 보이도록 기기 화면소의 정수배로 맞춥니다.
    const scale = Math.max(Math.floor(room * dots) / dots, room < 1 ? room : 0);
    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
  };
  addEventListener("resize", fit);
  fit();

  addEventListener("keydown", (event) => {
    const name = KEYS[event.code];
    if (!name || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (!event.repeat) input.pressed[name] = true;
    input.down[name] = true;
    Sound.start();
  });
  addEventListener("keyup", (event) => {
    const name = KEYS[event.code];
    if (name) input.down[name] = false;
  });

  Save.load();
  View.load(canvas).then(() => {
    // 자판이 없는 기기에는 안내를 남겨 둡니다.
    if (matchMedia("(hover: none) and (pointer: coarse)").matches) note.textContent = TEXT.touch;
    else note.remove();
    const game = new Game();
    window.game = game;
    const leave = () => {
      input.down = {};
      if (game.mode === "play") {
        game.before = "play";
        game.mode = "pause";
      }
    };
    addEventListener("blur", leave);
    document.addEventListener("visibilitychange", () => document.hidden && leave());
    canvas.addEventListener("pointerdown", () => {
      window.focus();
      Sound.start();
      if (["title", "card", "pause"].includes(game.mode)) input.pressed.ok = true;
    });

    const STEP = 1 / 60;
    let last = performance.now();
    let owed = 0;
    const frame = (now) => {
      owed = Math.min(0.1, owed + (now - last) / 1000);
      last = now;
      while (owed >= STEP) {
        game.step(STEP);
        owed -= STEP;
      }
      game.draw();
      if (!["title", "card", "pause"].includes(game.mode)) Sound.music(game.dawn > 0 ? "dawn" : game.arena && game.mode === "play" ? "fight" : "night", PITCH[LEVEL.id]);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }).catch((error) => {
    note.textContent = error.message;
  });
}

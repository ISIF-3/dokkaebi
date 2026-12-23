// 소리 파일 없이 즉석에서 만드는 효과음과 배경 음악
const Sound = {
  context: null,
  out: null,
  muted: false,
  beat: 0,
  next: 0,

  start() {
    if (this.context) return this.context.resume?.();
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;
    this.context = new Context();
    this.out = this.context.createGain();
    this.out.gain.value = this.muted ? 0 : 0.5;
    this.out.connect(this.context.destination);
    this.next = this.context.currentTime + 0.2;
  },
  toggle() {
    this.muted = !this.muted;
    if (this.out) this.out.gain.value = this.muted ? 0 : 0.5;
  },

  tone(from, to, length, { type = "triangle", volume = 0.25, delay = 0 } = {}) {
    if (!this.context) return;
    const at = this.context.currentTime + delay;
    const wave = this.context.createOscillator();
    const gain = this.context.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(from, at);
    wave.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + length);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    wave.connect(gain).connect(this.out);
    wave.start(at);
    wave.stop(at + length);
  },
  noise(length, { volume = 0.2, low = 1200, delay = 0 } = {}) {
    if (!this.context) return;
    const at = this.context.currentTime + delay;
    const size = Math.ceil(this.context.sampleRate * length);
    const buffer = this.context.createBuffer(1, size, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 2;
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = low;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(this.out);
    source.start(at);
  },

  play(name) {
    const effects = {
      jump: () => this.tone(260, 520, 0.14),
      land: () => this.noise(0.08, { volume: 0.1, low: 500 }),
      roll: () => this.noise(0.22, { volume: 0.16, low: 900 }),
      stab: () => { this.tone(1500, 700, 0.07, { type: "square", volume: 0.05 }); this.noise(0.06, { volume: 0.12, low: 5000 }); },
      hit: () => { this.tone(420, 160, 0.1, { type: "square", volume: 0.12 }); this.noise(0.07, { volume: 0.18, low: 2500 }); },
      slash: () => { this.noise(0.12, { volume: 0.2, low: 3600 }); this.tone(900, 380, 0.1, { volume: 0.06 }); },
      smash: () => { this.noise(0.16, { volume: 0.28, low: 2200 }); this.tone(240, 70, 0.18, { type: "sine", volume: 0.35 }); },
      step: () => this.noise(0.03, { volume: 0.05, low: 900 }),
      wrap: () => [700, 850, 1000].forEach((f, i) => this.tone(f, f * 1.2, 0.05, { delay: i * 0.05, volume: 0.1 })),
      pull: () => { this.tone(1300, 320, 0.16, { volume: 0.18 }); this.noise(0.1, { volume: 0.16, low: 2600 }); },
      catch: () => this.tone(1200, 1800, 0.07, { type: "sine", volume: 0.14 }),
      stitch: () => [0, 1, 2, 3, 4].forEach((i) => this.tone(620 + i * 90, 700 + i * 90, 0.05, { delay: i * 0.045, volume: 0.1 })),
      puff: () => { this.noise(0.25, { volume: 0.3, low: 1000 }); this.tone(200, 420, 0.18, { type: "sine", volume: 0.25 }); },
      airjump: () => { this.tone(420, 880, 0.15); this.noise(0.1, { volume: 0.12, low: 1400 }); },
      flurry: () => { this.tone(1500 + Math.random() * 500, 800, 0.045, { type: "square", volume: 0.03 }); this.noise(0.04, { volume: 0.1, low: 5200 }); },
      thread: () => this.tone(900, 1600, 0.16, { volume: 0.14 }),
      shield: () => this.tone(330, 440, 0.25, { type: "sine", volume: 0.25 }),
      block: () => this.tone(300, 180, 0.16, { type: "sine", volume: 0.3 }),
      hurt: () => { this.tone(300, 90, 0.25, { type: "sawtooth", volume: 0.14 }); this.noise(0.15, { volume: 0.18, low: 1500 }); },
      key: () => this.noise(0.035, { volume: 0.2, low: 4200 }),
      ring: () => [0, 1, 2].forEach((i) => this.tone(i % 2 ? 880 : 1100, 860, 0.07, { type: "square", delay: i * 0.08, volume: 0.05 })),
      coin: () => [0, 1, 2].forEach((i) => this.tone(1900 + i * 260, 1500, 0.09, { delay: i * 0.05, volume: 0.07 })),
      memory: () => [659, 784, 988, 1319].forEach((f, i) => this.tone(f, f, 0.5, { type: "sine", delay: i * 0.1, volume: 0.14 })),
      slam: () => { this.tone(110, 32, 0.4, { type: "sine", volume: 0.7 }); this.noise(0.3, { volume: 0.4, low: 700 }); },
      item: () => [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.16, { delay: i * 0.06, volume: 0.16 })),
      quilt: () => [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.4, { delay: i * 0.05, volume: 0.15 })),
      purify: () => [523, 587, 784, 880, 1175].forEach((f, i) => this.tone(f, f, 0.6, { delay: i * 0.12, volume: 0.17 })),
      soul: () => [784, 1047].forEach((f, i) => this.tone(f, f, 0.25, { delay: i * 0.08, volume: 0.12 })),
      talk: () => this.tone(480, 440, 0.04, { volume: 0.08 }),
    };
    effects[name]?.();
  },

  // 다섯 음으로 된 느린 가락. 싸울 때는 낮은 북이 더해지고, 새벽에는 밝은 음계로 바뀝니다.
  // pitch는 장마다 다른 음높이입니다.
  music(mood, pitch = 1) {
    if (!this.context || this.context.state !== "running") return;
    if (this.next < this.context.currentTime) this.next = this.context.currentTime + 0.05;
    while (this.next < this.context.currentTime + 0.25) {
      const delay = this.next - this.context.currentTime;
      const scale = mood === "dawn" ? [262, 294, 330, 392, 440, 523] : [220, 262, 294, 330, 392, 440];
      const tone = (n) => scale[n] * pitch;
      const melody = [0, -1, 2, 3, -1, 2, 1, -1, 0, -1, 3, 4, -1, 5, 3, -1, 4, -1, 3, 2, -1, 1, 2, -1, 0, -1, 1, -1, 0, -1, -1, -1];
      const note = melody[this.beat % melody.length];
      if (note >= 0) this.tone(tone(note), tone(note) * 0.995, 0.9, { delay, volume: 0.07 });
      if (this.beat % 8 === 0) this.tone(tone(0) / 2, tone(0) / 2, 1.8, { delay, type: "sine", volume: 0.12 });
      if (mood === "fight" && [0, 3, 4, 6].includes(this.beat % 8)) this.tone(this.beat % 8 ? 130 : 90, 45, 0.16, { delay, type: "sine", volume: 0.28 });
      this.next += mood === "fight" ? 0.19 : 0.29;
      this.beat++;
    }
  },
};

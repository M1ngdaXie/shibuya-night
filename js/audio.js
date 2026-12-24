// 实时合成的声音

// 全部声音实时合成：雨、城市低鸣、过街提示音
const sound = {
  on: false,
  ctx: null,
  start() {
    const a = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.out = a.createGain();
    this.out.gain.value = 0;
    // 总输出限幅，打雷时不爆音
    const lim = a.createDynamicsCompressor();
    lim.threshold.value = -9;
    lim.ratio.value = 14;
    lim.attack.value = 0.002;
    lim.release.value = 0.2;
    this.out.connect(lim).connect(a.destination);
    const buf = a.createBuffer(1, a.sampleRate * 4, a.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
    const layerOf = (type, f, q) => {
      const s = a.createBufferSource(),
        b = a.createBiquadFilter(),
        g = a.createGain();
      s.buffer = buf;
      s.loop = true;
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      g.gain.value = 0;
      s.connect(b).connect(g).connect(this.out);
      s.start(0, Math.random() * 4);
      return g;
    };
    this.hiss = layerOf('highpass', 2600, 0.3); // 细雨
    this.body = layerOf('bandpass', 850, 0.4); // 大雨打在地面
    this.tyre = layerOf('bandpass', 1500, 7); // 轮胎尖叫
    const eg = (this.eng = a.createGain()),
      ef = a.createBiquadFilter();
    eg.gain.value = 0;
    ef.type = 'lowpass';
    ef.frequency.value = 900;
    this.osc = [1, 1.51].map((k, i) => {
      const o = a.createOscillator();
      o.type = i ? 'square' : 'sawtooth';
      o.frequency.value = 60 * k;
      o.connect(ef);
      o.start();
      return [o, k];
    });
    ef.connect(eg).connect(this.out);
    const sg = (this.sir = a.createGain()),
      so = (this.sirO = a.createOscillator()),
      sf = a.createBiquadFilter();
    sg.gain.value = 0;
    so.type = 'sawtooth';
    sf.type = 'lowpass';
    sf.frequency.value = 1400;
    so.connect(sf).connect(sg).connect(this.out);
    so.start();
    this.city = layerOf('lowpass', 150, 0.5); // 城市低鸣
  },
  toggle() {
    if (!this.ctx) this.start();
    this.on = !this.on;
    this.ctx.resume();
    this.out.gain.setTargetAtTime(this.on ? 0.8 : 0, this.ctx.currentTime, 0.15);
  },
  tone(f, t, len, vol) {
    const a = this.ctx,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + len + 0.05);
  },
  ding(m) {
    if (this.on)
      [0, 0.08, 0.16].forEach((d, i) =>
        this.tone([880, 1109, 1319][i] * (1 + m * 0.06), this.ctx.currentTime + d, 0.3, 0.14),
      );
  },
  whoosh() {
    if (!this.on) return;
    const t = this.ctx.currentTime;
    this.tyre.gain.cancelScheduledValues(t);
    this.tone(520, t, 0.12, 0.06);
    this.tone(780, t + 0.05, 0.16, 0.05);
  },
  thud() {
    if (this.on) {
      this.tone(70, this.ctx.currentTime, 0.3, 0.5);
      this.tone(180, this.ctx.currentTime, 0.1, 0.25);
    }
  },
  next: 0,
  drip: 0,
  update(rain, walking) {
    if (!this.on) return;
    const t = this.ctx.currentTime;
    stepLofi();
    stepRainSound(rain);
    if (room.on) rain *= mix.rain * (room.state.window ? 0.9 : 0.35); // 隔着窗户，雨声小一些
    this.hiss.gain.setTargetAtTime(rain * 0.07, t, 0.2);
    this.body.gain.setTargetAtTime(rain * rain * 0.3, t, 0.2);
    // 漂移车的引擎与胎噪，越靠近路口越响
    const D = drift,
      near = D.on ? (game.map === 'hw' ? 1 : clamp(1 - Math.hypot(D.x, D.y) / 520, 0, 1)) : 0,
      rev = D.slip > 0.3 ? 150 + Math.sin(t * 9) * 14 : 62 + ((D.v * 1.7) % 95);
    this.eng.gain.setTargetAtTime(near * near * (game.on ? 0.06 : 0.1), t, 0.06);
    this.osc.forEach(([o, k]) => o.frequency.setTargetAtTime(rev * k, t, 0.05));
    this.tyre.gain.setTargetAtTime(near * D.slip * (0.5 - rain * 0.25) * (game.on ? 0.55 : 1), t, 0.06);
    // 警笛：越近越响
    const cops = game.map === 'hw' && game.on && game.state === 'play' ? heat.cops.filter((c) => !c.dead) : [],
      cd = cops.length ? Math.min(...cops.map((c) => Math.abs(c.t - hw.t))) : 999;
    this.sir.gain.setTargetAtTime(clamp(1 - cd / 420, 0, 1) ** 1.5 * 0.07, t, 0.12);
    this.sirO.frequency.setTargetAtTime(640 + 230 * Math.sin(t * 2.1), t, 0.05);
    this.city.gain.setTargetAtTime(room.on ? 0.12 : 0.3, t, 0.5);
    if (walking && t > this.next) {
      this.tone(1047, t, 0.16, 0.05);
      this.tone(830, t + 0.2, 0.3, 0.05);
      this.next = t + 1.1;
    } // 布谷鸟提示音
    if (!room.on && rain > 0.05 && t > this.drip) {
      this.tone(rnd(900, 2200), t, 0.05, rnd(0.005, 0.02));
      this.drip = t + rnd(0.03, 0.35) / (rain + 0.2);
    }
  },
};

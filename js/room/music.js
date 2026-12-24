// 唱片机里的 lo-fi，以及猫叫、呼噜。全部实时合成
const lofi = { next: 0, beat: 0, bus: null };
const CHORDS = [
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60],
  [48, 52, 55, 59],
  [53, 57, 60, 64],
  [55, 59, 62, 65],
  [52, 55, 59, 62],
  [57, 60, 64, 67],
];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function lofiBus() {
  const a = sound.ctx,
    f = a.createBiquadFilter();
  lofi.bus = a.createGain();
  f.type = 'lowpass';
  f.frequency.value = 1900;
  lofi.bus.gain.value = 0;
  lofi.bus.connect(f).connect(sound.out);
}
function pluck(freq, t, len, vol, type = 'triangle') {
  const a = sound.ctx,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.value = freq * (1 + rnd(-0.0025, 0.0025));
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(lofi.bus);
  o.start(t);
  o.stop(t + len + 0.05);
}
function drum(kind, t) {
  const a = sound.ctx,
    g = a.createGain();
  if (kind === 'kick') {
    const o = a.createOscillator();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(lofi.bus);
    o.start(t);
    o.stop(t + 0.25);
    return;
  }
  const s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    hat = kind === 'hat';
  s.buffer = sound.noise;
  f.type = hat ? 'highpass' : 'bandpass';
  f.frequency.value = hat ? 6000 : 1500;
  g.gain.setValueAtTime(hat ? 0.05 : 0.2, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + (hat ? 0.05 : 0.16));
  s.connect(f).connect(g).connect(lofi.bus);
  s.start(t, rnd(3), 0.2);
}
function stepLofi() {
  const a = sound.ctx,
    now = a.currentTime,
    on = room.on && room.state.music;
  if (!lofi.bus) lofiBus();
  lofi.bus.gain.setTargetAtTime(on ? 0.7 * mix.music : 0, now, 0.3);
  if (!on) {
    lofi.next = 0;
    return;
  }
  if (lofi.next < now) lofi.next = now + 0.1;
  const E8 = 60 / 74 / 2; // 每分钟 74 拍的八分音符
  while (lofi.next < now + 0.25) {
    const b = lofi.beat++,
      t = lofi.next + (b & 1 ? E8 * 0.14 : 0), // 稍微拖一点拍子
      k = b % 8,
      c = CHORDS[Math.floor(b / 8) % CHORDS.length];
    if (k === 0 || k === 5) c.forEach((n, i) => pluck(hz(n), t + i * 0.018, 1.9, 0.075));
    if (k === 0 || k === 3) pluck(hz(c[0] - 12), t, 0.8, 0.2, 'sine');
    if (k === 0 || k === 5) drum('kick', t);
    if (k === 2 || k === 6) drum('snare', t);
    drum('hat', t);
    if (Math.random() < 0.34) pluck(hz(pick(c) + 12), t, 0.7, 0.06, 'sine');
    if (Math.random() < 0.3) drum('hat', t + rnd(E8)); // 唱片的噼啪声
    lofi.next += E8;
  }
}
sound.meow = function (n) {
  if (!this.on) return;
  const a = this.ctx,
    t = a.currentTime;
  if (n > 1) {
    // 呼噜：低频噪声一阵一阵
    for (let i = 0; i < 26; i++) {
      const s = a.createBufferSource(),
        f = a.createBiquadFilter(),
        g = a.createGain(),
        q = t + i * 0.045;
      s.buffer = this.noise;
      f.type = 'lowpass';
      f.frequency.value = 170;
      g.gain.setValueAtTime(0.5, q);
      g.gain.exponentialRampToValueAtTime(0.01, q + 0.04);
      s.connect(f).connect(g).connect(this.out);
      s.start(q, rnd(3), 0.05);
    }
    return;
  }
  const o = a.createOscillator(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(520, t);
  o.frequency.linearRampToValueAtTime(820, t + 0.12);
  o.frequency.linearRampToValueAtTime(560, t + 0.42);
  f.type = 'bandpass';
  f.Q.value = 3;
  f.frequency.setValueAtTime(900, t);
  f.frequency.linearRampToValueAtTime(1900, t + 0.15);
  f.frequency.linearRampToValueAtTime(900, t + 0.42);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.16, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  o.connect(f).connect(g).connect(this.out);
  o.start(t);
  o.stop(t + 0.5);
};
sound.strum = function () {
  if (!this.on) return;
  [40, 47, 52, 56, 59, 64].forEach((n, i) => this.tone(hz(n), this.ctx.currentTime + i * 0.045, 1.3, 0.09));
};

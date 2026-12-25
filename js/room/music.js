// 唱片机里的 lo-fi 和吉他，实时合成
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
function pluck(freq, t, len, vol, type = 'triangle', to = lofi.bus) {
  const a = sound.ctx,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.value = freq * (1 + rnd(-0.0025, 0.0025));
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(to);
  o.start(t);
  o.stop(t + len + 0.05);
}
function drum(kind, t, to = lofi.bus) {
  const a = sound.ctx,
    g = a.createGain();
  if (kind === 'kick') {
    const o = a.createOscillator();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(to);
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
  s.connect(f).connect(g).connect(to);
  s.start(t, rnd(3), 0.2);
}
function stepLofi() {
  const a = sound.ctx,
    now = a.currentTime,
    on = room.on && room.at === 'home' && room.state.music;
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
sound.strum = function () {
  if (!this.on) return;
  [40, 47, 52, 56, 59, 64].forEach((n, i) => this.tone(hz(n), this.ctx.currentTime + i * 0.045, 1.3, 0.09));
};

// 地下音箱里的朋克：原创的一小段，失真吉他加快鼓
const punk = { next: 0, beat: 0, dirt: null, out: null };
const RIFF = [40, 40, 43, 45, 40, 40, 47, 45]; // 每小节的根音
const LEAD = [64, 0, 67, 69, 71, 0, 69, 67, 64, 0, 62, 64, 67, 0, 0, 0];
function stepPunk() {
  const a = sound.ctx,
    now = a.currentTime,
    on = room.on && room.at === 'base' && base.music;
  if (!punk.out) {
    if (!on) return;
    punk.out = a.createGain();
    punk.dirt = a.createGain();
    const w = a.createWaveShaper(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    w.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 9));
    f.type = 'lowpass';
    f.frequency.value = 2600;
    g.gain.value = 0.1;
    punk.out.gain.value = 0;
    punk.dirt.connect(w).connect(f).connect(g).connect(punk.out);
    punk.out.connect(sound.out);
  }
  punk.out.gain.setTargetAtTime(on ? 0.8 * mix.music : 0, now, 0.08);
  if (!on) {
    punk.next = punk.beat = 0;
    return;
  }
  if (punk.next < now) punk.next = now + 0.1;
  const E8 = 60 / 168 / 2;
  while (punk.next < now + 0.25) {
    const b = punk.beat++,
      t = punk.next,
      k = b % 8,
      bar = Math.floor(b / 8),
      r = RIFF[bar % 8];
    // 四小节闷音，四小节放开
    const open = bar % 8 > 3;
    for (const n of [r, r + 7, r + 12])
      pluck(hz(n), t, open ? E8 * 1.5 : E8 * 0.7, open ? 0.3 : 0.24, 'sawtooth', punk.dirt);
    pluck(hz(r - 12), t, E8 * 0.9, 0.24, 'triangle', punk.out);
    if (bar % 16 > 7) {
      const n = LEAD[b % 16];
      if (n) pluck(hz(n + (bar % 4 === 3 ? 3 : 0)), t, E8 * 1.8, 0.09, 'square', punk.out);
    }
    if (k === 0 || k === 3 || k === 4) drum('kick', t, punk.out);
    if (k === 2 || k === 6 || (bar % 8 === 7 && k > 4)) drum('snare', t, punk.out);
    drum('hat', t, punk.out);
    punk.next += E8;
  }
}

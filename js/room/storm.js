// 雷雨：闪电的节奏、雷声，以及猫的声音。全部实时合成

// 各种声音的音量，在电脑的“雨声”里可以调
const MIX_KEY = 'tokyo-mix';
const mix = { rain: 0.8, thunder: 0.8, music: 0.8 };
try {
  Object.assign(mix, JSON.parse(localStorage.getItem(MIX_KEY)));
} catch {}

// light 闪电亮度，near 0 很近 1 很远，boom 距离雷声响起还有几秒
const storm = { wait: 9, light: 0, near: 1, boom: -1, age: 9, x: 0, n: 0 };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function strike(near = Math.random()) {
  Object.assign(storm, { near, age: 0, boom: 0.25 + near * 2.8, x: Math.random(), n: storm.n + 1 });
  storm.wait = rnd(16, 40);
}
function stepStorm(dt) {
  const s = storm;
  if (st.rain > 0.42 && !xmas() && mix.thunder > 0.02 && (s.wait -= dt * (0.4 + st.rain)) < 0) strike();
  s.age += dt;
  // 闪两下，然后慢慢暗下去
  const a = s.age,
    k = a < 0.08 ? 1 : a < 0.16 ? 0.3 : a < 0.24 ? 0.85 : Math.max(0, 0.7 * Math.exp(-(a - 0.24) * 5));
  s.light = a > 2 ? 0 : k * (1 - s.near * 0.6) * (calm ? 0.25 : 1);
  if (s.boom > 0 && (s.boom -= dt) <= 0) {
    s.boom = -1;
    sound.thunder(s.near);
    if (s.near < 0.5 && !cat.jump && room.at === 'home') {
      emote('bang', cat);
      sound.mew(0.8);
      note(pick(['轰隆一声，小花吓得一哆嗦', '好近的雷！小花钻去躲起来了', '灯闪了一下，小花竖起耳朵']));
      catGo(pick(['box', 'futon']));
    }
  }
}

// 雷声：近的先有一声炸裂，远的只有闷闷的滚动
sound.thunder = function (near) {
  if (!this.on || mix.thunder < 0.02) return;
  const a = this.ctx,
    t = a.currentTime,
    len = 5.5 + near * 2,
    n = Math.floor(a.sampleRate * len),
    buf = a.createBuffer(2, n, a.sampleRate),
    rolls = Array.from({ length: 7 }, (_, i) => ({
      at: i ? rnd(0.2, len * 0.6) : 0.05,
      a: i ? rnd(0.25, 0.8) : 1,
      d: rnd(0.35, 1.1),
    }));
  for (const c of [0, 1]) {
    const d = buf.getChannelData(c);
    let b = 0;
    for (let i = 0; i < n; i++) {
      const s = i / a.sampleRate;
      let e = 0;
      for (const r of rolls) if (s > r.at) e += r.a * Math.min(1, (s - r.at) * 14) * Math.exp(-(s - r.at) / r.d);
      const w = Math.random() * 2 - 1;
      b = b * 0.985 + w * 0.12;
      const crack = near < 0.5 ? w * Math.exp(-s * 16) * (0.5 - near) * 1.1 : 0;
      d[i] = (b * e * 1.5 + crack) * Math.min(1, (len - s) * 2);
    }
  }
  // 统一音量，免得哪次特别响
  let peak = 0;
  for (const c of [0, 1]) for (const v of buf.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
  for (const c of [0, 1]) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = Math.tanh((d[i] / peak) * 3) * 0.9; // 压一压峰值，滚雷更饱满
  }
  const s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  s.buffer = buf;
  f.type = 'lowpass';
  f.frequency.setValueAtTime(near < 0.5 ? 3200 : 420, t);
  f.frequency.exponentialRampToValueAtTime(near < 0.5 ? 240 : 150, t + 1.4);
  g.gain.value =
    mix.thunder *
    (0.95 - near * 0.4) *
    (room.at === 'shop' ? 0.75 : room.at !== 'home' ? 0.4 : room.on && !room.state.window ? 0.85 : 1);
  s.connect(f).connect(g).connect(this.out);
  s.start(t);
};

// ---------- 猫叫和呼噜 ----------
const catBuf = {};
// 把 μ-law 字节还原成波形；失败就返回空，改用下面的合成版
function catClip(k) {
  if (k in catBuf) return catBuf[k];
  catBuf[k] = null;
  try {
    const raw = atob(CAT_VOICE[k]),
      buf = sound.ctx.createBuffer(1, raw.length, 16000),
      d = buf.getChannelData(0);
    for (let i = 0; i < raw.length; i++) {
      const y = raw.charCodeAt(i) / 127.5 - 1;
      d[i] = (Math.sign(y) * (256 ** Math.abs(y) - 1)) / 255;
    }
    catBuf[k] = buf;
  } catch (e) {
    console.warn('猫叫没能还原', e);
  }
  return catBuf[k];
}
function playCat(k, vol, rate, len = 0) {
  const buf = catClip(k);
  if (!buf) return false;
  const a = sound.ctx,
    t = a.currentTime,
    s = a.createBufferSource(),
    g = a.createGain();
  s.buffer = buf;
  s.playbackRate.value = rate;
  g.gain.setValueAtTime(vol, t);
  if (len) {
    s.loop = true;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.25);
    g.gain.setValueAtTime(vol, t + len - 0.7);
    g.gain.linearRampToValueAtTime(0, t + len);
  }
  s.connect(g).connect(sound.out);
  s.start(t);
  if (len) s.stop(t + len + 0.05);
  return true;
}
let purrEnd = 0;
sound.meow = function (n) {
  if (!this.on) return;
  if (n <= 1) return this.mew();
  // 正在呼噜时不要再叠一层
  if (this.ctx.currentTime < purrEnd) return;
  purrEnd = this.ctx.currentTime + 3.4;
  if (!playCat('purr', 0.9, 1, 4)) this.purrSynth();
};
sound.mew = function (vol = 1) {
  if (!this.on || room.quiet) return;
  if (!playCat(pick(['mew1', 'mew2', 'mew3']), 0.75 * vol, rnd(0.96, 1.08))) this.mewSynth(vol);
};
// 以下是备用的合成版。喵：音高先扬后抑，嘴巴一张一合用两个共鸣峰来做
sound.mewSynth = function (vol = 1) {
  const a = this.ctx,
    t = a.currentTime + 0.02,
    k = rnd(0.92, 1.12),
    len = rnd(0.5, 0.75),
    o = a.createOscillator(),
    g = a.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(540 * k, t);
  o.frequency.linearRampToValueAtTime(790 * k, t + len * 0.3);
  o.frequency.linearRampToValueAtTime(470 * k, t + len);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1.7 * vol, t + 0.06);
  g.gain.setValueAtTime(1.7 * vol, t + len * 0.45);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  for (const [from, top, end, q, v] of [
    [700, 1250, 750, 4, 1],
    [2300, 2700, 1900, 6, 0.5],
  ]) {
    const f = a.createBiquadFilter(),
      m = a.createGain();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.linearRampToValueAtTime(top, t + len * 0.35);
    f.frequency.linearRampToValueAtTime(end, t + len);
    m.gain.value = v;
    o.connect(f).connect(m).connect(g);
  }
  g.connect(this.out);
  o.start(t);
  o.stop(t + len + 0.05);
};
// 呼噜：低频噪声一呼一吸，每秒颤二十几下
sound.purrSynth = function () {
  const a = this.ctx,
    t = a.currentTime,
    s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    beat = a.createGain(),
    lfo = a.createOscillator(),
    depth = a.createGain(),
    g = a.createGain();
  s.buffer = this.noise;
  s.loop = true;
  f.type = 'bandpass';
  f.frequency.value = 230;
  f.Q.value = 0.9;
  lfo.frequency.value = 24;
  depth.gain.value = 0.5;
  beat.gain.value = 0.5;
  lfo.connect(depth).connect(beat.gain);
  g.gain.setValueAtTime(0, t);
  for (let i = 0; i < 3; i++) {
    g.gain.linearRampToValueAtTime(2.6, t + i * 0.95 + 0.35);
    g.gain.linearRampToValueAtTime(i < 2 ? 0.7 : 0, t + i * 0.95 + 0.9);
  }
  s.connect(f).connect(beat).connect(g).connect(this.out);
  s.start(t, rnd(3));
  lfo.start(t);
  s.stop(t + 3);
  lfo.stop(t + 3);
};

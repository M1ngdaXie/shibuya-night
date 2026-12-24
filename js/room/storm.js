// 雷雨：闪电的节奏、雷声，以及雨打在玻璃、铁皮屋檐、檐角滴水的声音

// 各种声音的音量，在电脑的“雨声”里可以调
const MIX_KEY = 'tokyo-mix';
const mix = { rain: 0.6, glass: 0.8, eaves: 0.8, thunder: 0.8, music: 0.8 };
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
  if (st.rain > 0.42 && mix.thunder > 0.02 && (s.wait -= dt * (0.4 + st.rain)) < 0) strike();
  s.age += dt;
  // 闪两下，然后慢慢暗下去
  const a = s.age,
    k = a < 0.08 ? 1 : a < 0.16 ? 0.3 : a < 0.24 ? 0.85 : Math.max(0, 0.7 * Math.exp(-(a - 0.24) * 5));
  s.light = a > 2 ? 0 : k * (1 - s.near * 0.6) * (calm ? 0.25 : 1);
  if (s.boom > 0 && (s.boom -= dt) <= 0) {
    s.boom = -1;
    sound.thunder(s.near);
    if (s.near < 0.5 && !cat.jump) {
      emote('bang', cat);
      note(pick(['轰隆一声，小花吓得一哆嗦', '好近的雷！小花钻去躲起来了', '灯闪了一下，小花竖起耳朵']));
      catGo(pick(['box', 'futon']));
    }
  }
}

// ---------- 雨滴声 ----------
// 往循环缓冲里加一颗雨滴：几个快速衰减的正弦，加一点点击声。glide 让音高滑动，听起来像水泡
function addDrop(buf, at, { f, decay, amp, pan, click = 0, glide = 0 }) {
  const sr = buf.sampleRate,
    L = buf.getChannelData(0),
    R = buf.getChannelData(1),
    n = Math.floor(sr * decay * 6),
    i0 = Math.floor(at * sr),
    l = amp * Math.sqrt(1 - pan),
    r = amp * Math.sqrt(pan);
  let p1 = 0,
    p2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr,
      e = Math.exp(-t / decay) * Math.min(1, i / (sr * 0.0004)),
      w = (2 * Math.PI * f * (1 + glide * (t / decay))) / sr;
    p1 += w;
    p2 += w * 2.63;
    let v = (Math.sin(p1) + 0.45 * Math.sin(p2) * Math.exp(-t / (decay * 0.4))) * e;
    if (click && t < 0.003) v += (Math.random() * 2 - 1) * click * (1 - t / 0.003);
    const k = (i0 + i) % L.length; // 尾巴绕回开头，循环没有接缝
    L[k] += v * l;
    R[k] += v * r;
  }
}
function makeLoop(seconds, count, drop) {
  const a = sound.ctx,
    buf = a.createBuffer(2, Math.floor(a.sampleRate * seconds), a.sampleRate);
  for (let i = 0; i < count; i++) addDrop(buf, Math.random() * seconds, drop());
  let peak = 0;
  for (const c of [0, 1]) for (const v of buf.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
  for (const c of [0, 1]) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] *= 0.85 / peak;
  }
  return buf;
}
const quiet = () => 0.15 + Math.random() ** 3; // 大多数雨滴很轻，偶尔一颗重的
const DROPS = {
  // 玻璃：又短又脆的“嗒”
  glass: () => ({ f: rnd(1500, 4300), decay: rnd(0.002, 0.0065), amp: quiet(), pan: rnd(0.02, 0.98), click: 0.7 }),
  // 铁皮屋檐：低一些、有点空的“咚”
  tin: () => ({ f: rnd(260, 980), decay: rnd(0.008, 0.026), amp: quiet(), pan: rnd(0.02, 0.98), click: 0.35 }),
  // 檐角滴进水洼：音高往上滑的“叮咚”
  drip: () => ({
    f: rnd(620, 1250),
    decay: rnd(0.02, 0.045),
    amp: 0.4 + Math.random() * 0.6,
    pan: rnd(0.05, 0.95),
    glide: rnd(0.1, 0.35),
  }),
};
let layers = null;
function startRainSound() {
  const a = sound.ctx,
    play = (buf, cut) => {
      const s = a.createBufferSource(),
        f = a.createBiquadFilter(),
        g = a.createGain();
      s.buffer = buf;
      s.loop = true;
      f.type = 'lowpass';
      f.frequency.value = cut;
      g.gain.value = 0;
      s.connect(f).connect(g).connect(sound.out);
      s.start(0, Math.random() * buf.duration);
      return g.gain;
    };
  // 长短互质的循环，叠在一起听不出重复
  layers = {
    glassFew: play(makeLoop(7.3, 70, DROPS.glass), 9000),
    glassMany: play(makeLoop(5.9, 620, DROPS.glass), 8000),
    tinFew: play(makeLoop(8.1, 60, DROPS.tin), 4200),
    tinMany: play(makeLoop(6.7, 560, DROPS.tin), 3600),
    drip: play(makeLoop(9.7, 22, DROPS.drip), 6000),
  };
}
function stepRainSound(rain) {
  if (!room.on) {
    if (layers) for (const g of Object.values(layers)) g.setTargetAtTime(0, sound.ctx.currentTime, 0.2);
    return;
  }
  if (!layers) startRainSound();
  const t = sound.ctx.currentTime,
    open = room.state.window,
    wet = clamp(rain * 3, 0, 1),
    heavy = clamp((rain - 0.25) / 0.75, 0, 1),
    set = (g, v) => g.setTargetAtTime(v, t, 0.25);
  // 开窗后玻璃声小了，屋檐声更清楚
  const glass = mix.glass * (open ? 0.45 : 1),
    eaves = mix.eaves * (open ? 1.25 : 0.7);
  set(layers.glassFew, wet * glass * 1.15);
  set(layers.glassMany, heavy * glass * 1.3);
  set(layers.tinFew, wet * eaves * 1.1);
  set(layers.tinMany, heavy * eaves * 1.25);
  set(layers.drip, wet * eaves * (0.7 - heavy * 0.25));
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
  g.gain.value = mix.thunder * (0.95 - near * 0.4) * (room.on && !room.state.window ? 0.85 : 1);
  s.connect(f).connect(g).connect(this.out);
  s.start(t);
};

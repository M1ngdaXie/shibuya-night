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

// ---------- 真实录音 ----------
// 录音以 base64 放在 js/sounds.js，这样双击网页也能播放。前后各多录了 0.25 秒，循环时跳过
const clips = {};
let layers = null;
// 录音没加载出来时的替补：纯噪声加细碎的敲击，没有音高
function noiseRain(k) {
  const a = sound.ctx,
    sr = a.sampleRate,
    n = Math.floor(sr * (LOOP_LEN[k] + 0.5)),
    buf = a.createBuffer(2, n, sr),
    taps = { glass: 160, eaves: 60, outside: 0 }[k],
    smooth = { glass: 0.45, eaves: 0.7, outside: 0.6 }[k];
  for (const c of [0, 1]) {
    const d = buf.getChannelData(c);
    let y = 0,
      e = 0;
    for (let i = 0; i < n; i++) {
      if (Math.random() < taps / sr) e = Math.max(e, 0.15 + Math.random() ** 4);
      e *= 1 - (k === 'glass' ? 420 : 160) / sr;
      y = y * smooth + (Math.random() * 2 - 1) * (1 - smooth);
      d[i] = y * (0.16 + e * 1.4);
    }
  }
  return buf;
}
async function loadSounds() {
  const a = sound.ctx;
  const data = typeof SOUND_DATA === 'undefined' ? {} : SOUND_DATA;
  const load = async (k) => {
    const b64 = data[k];
    if (!b64) return;
    // 某一段坏了只少这一段，不影响其他声音
    try {
      const raw = atob(b64),
        u = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) u[i] = raw.charCodeAt(i);
      clips[k] = await new Promise((ok, no) => {
        a.decodeAudioData(u.buffer, ok, no)?.then?.(ok, no); // 新旧浏览器的写法都接住
      });
    } catch (e) {
      console.warn('录音加载失败', k, e);
    }
  };
  // 先准备雨声，雷和猫随后，互不等待
  const rainClips = ['glass', 'eaves', 'outside'];
  for (const k of Object.keys(data)) if (!rainClips.includes(k)) load(k);
  await Promise.all(rainClips.map(load));
  for (const k of rainClips) clips[k] ||= noiseRain(k);
  // 缺了的那层借用另一段雨声
  const layer = (want) => {
    const name = [want, 'outside', 'glass', 'eaves'].find((k) => clips[k]);
    if (!name) return { gain: a.createGain().gain, cut: a.createGain().gain };
    const s = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain(),
      d = clips[name].duration;
    s.buffer = clips[name];
    s.loop = true;
    s.loopStart = 0.2;
    s.loopEnd = 0.2 + LOOP_LEN[name];
    f.type = 'lowpass';
    f.frequency.value = 6000;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(sound.out);
    s.start(0, 0.2 + Math.random() * (d - 0.6));
    return { gain: g.gain, cut: f.frequency };
  };
  layers = { glass: layer('glass'), eaves: layer('eaves'), outside: layer('outside') };
}
const LOOP_LEN = { glass: 9.2, eaves: 24, outside: 26 };

function stepRainSound(rain) {
  if (!layers) return;
  const t = sound.ctx.currentTime,
    set = (l, v, cut) => {
      l.gain.setTargetAtTime(v, t, 0.35);
      l.cut.setTargetAtTime(cut, t, 0.35);
    },
    k = 1.5 * clamp(rain, 0, 1) ** 0.75;
  if (!room.on) {
    // 在街上或开车：直接听见雨
    set(layers.glass, 0, 6000);
    set(layers.eaves, 0, 6000);
    set(layers.outside, game.map === 'hw' && hw.tun > 0.5 ? k * 0.12 : k * 0.95, 12000);
    return;
  }
  const open = room.state.window;
  // 关窗时外面的雨被墙和玻璃闷住；开窗后变亮，打在玻璃上的声音变小
  set(layers.glass, k * mix.glass * (open ? 0.35 : 1.25), open ? 9000 : 7500);
  set(layers.eaves, k * mix.eaves * (open ? 1.5 : 1.25), open ? 12000 : 4500);
  set(layers.outside, k * mix.rain * (open ? 1.3 : 0.8), open ? 14000 : 900);
}
// 播放一段录音，返回它的停止函数
function playClip(name, { vol = 1, rate = 1, cut = 14000, delay = 0, fade = 0 } = {}) {
  if (!sound.on || !clips[name]) return;
  const a = sound.ctx,
    t = a.currentTime + delay,
    s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  s.buffer = clips[name];
  s.playbackRate.value = rate;
  f.type = 'lowpass';
  f.frequency.value = cut;
  g.gain.setValueAtTime(vol, t);
  if (fade) {
    g.gain.setValueAtTime(vol, t + fade - 0.6);
    g.gain.linearRampToValueAtTime(0, t + fade);
  }
  s.connect(f).connect(g).connect(sound.out);
  s.start(t);
  if (fade) s.stop(t + fade + 0.05);
}
// 雷声：近的清楚响亮，远的只剩低沉的滚动。每次换一段、换一点速度
sound.thunder = function (near) {
  if (mix.thunder < 0.02) return;
  const shut = room.on && !room.state.window;
  playClip(near < 0.5 && Math.random() < 0.65 ? 'thunder1' : pick(['thunder1', 'thunder2']), {
    vol: mix.thunder * (1.15 - near * 0.5),
    rate: rnd(0.78, 1.04) - near * 0.12,
    cut: (near < 0.5 ? 5200 : 700) * (shut ? 0.55 : 1),
  });
};
sound.meow = function (n) {
  if (n > 1) playClip('purr', { vol: 1.1, fade: 3 });
  else playClip(pick(['mew1', 'mew2', 'mew3']), { vol: 0.5, rate: rnd(0.95, 1.12) });
};

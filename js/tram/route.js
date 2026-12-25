// 末班电车的线路：一段一段的风景、停站、加减速，还有轨道的声音
const LINE = [
  { id: 'shibuya', n: '涩谷', len: 6600, v: 140 },
  { id: 'homes', n: '灯火小路', len: 7600, v: 130 },
  { id: 'river', n: '御茶之水', len: 6800, v: 145 },
  { id: 'bridge', n: '芝浦', len: 9400, v: 128 },
  { id: 'sea', n: '海边', len: 1500, v: 90 },
];
const TUNNEL = { id: 'tunnel', n: '', len: 1500, v: 150 }; // 一直坐下去时，穿过隧道回到涩谷
const tram = {
  on: false,
  view: 'plat', // plat 站台 car 车厢 near 贴着窗
  t: 0,
  D: 0,
  v: 0,
  acc: 0,
  leg: 0,
  plan: [],
  stop: 0, // 停站还剩几秒
  door: 0,
  loop: false,
  locked: false,
  sway: 0,
  flash: 0,
  w: 1,
  h: 1,
  k: 3,
  x: 0,
  said: -9,
};
function newPlan() {
  tram.plan = [];
  LINE.slice(0, 4).forEach(addLeg);
  tram.locked = false;
}
function addLeg(L) {
  const p = tram.plan,
    a = p.length ? p[p.length - 1].b : 0;
  p.push({ ...L, a, b: a + L.len });
}
// 某个位置属于哪一段；超出计划的部分先当作下一段
function legAt(D) {
  const p = tram.plan;
  for (const l of p) if (D < l.b) return l;
  return { ...(tram.loop ? TUNNEL : LINE[4]), a: p[p.length - 1].b, b: 1e9 };
}
// 当前风景的比例：换段时慢慢过渡
function mixAt(D, near = 900) {
  const l = legAt(D),
    k = clamp((l.b - D) / near, 0, 1);
  return k < 1 ? [l.id, legAt(l.b + 1).id, 1 - k] : [l.id, l.id, 0];
}
const isLast = (l) => l.id === 'sea';
const stopsAt = (l) => l.id !== 'tunnel' && !(l.id === 'bridge' && tram.loop);

function stepRun(dt) {
  const T = tram,
    l = T.plan[T.leg];
  // 快到桥尾时决定：去海边，还是穿隧道再转一圈
  if (l.id === 'bridge' && !T.locked && l.b - T.D < 2600) {
    T.locked = true;
    if (T.loop) [TUNNEL, ...LINE.slice(0, 4)].forEach(addLeg);
    else addLeg(LINE[4]);
  }
  if (T.stop > 0) {
    T.stop -= dt;
    T.v = 0;
    T.acc *= Math.exp(-dt * 3);
    const open = T.stop > 1.6 && T.stop < T.dwell - 0.9;
    if (open && !T.opened) {
      T.opened = true;
      rumble(0.7, 800, 0.2, 0.1, 'bandpass');
      doorsOpen(T.plan[T.leg]);
    }
    T.door = clamp(T.door + (open ? dt * 2 : -dt * 1.8), 0, 1);
    if (T.stop <= 0) {
      T.stop = 0;
      T.door = 0;
      T.opened = false;
      if (isLast(T.plan[T.leg])) return arriveSea();
      T.leg++;
      T.locked = false;
      say2(pick(['关门了，请小心', '叮叮——发车']));
      bell2();
    } else if (T.stop < 3.4 && !T.rang) {
      T.rang = true;
      melody();
    }
    return;
  }
  const halt = l.b,
    must = stopsAt(l),
    left = halt - T.D,
    a = 26,
    goal = must ? Math.min(l.v, Math.sqrt(2 * a * Math.max(0, left)) + 1.5) : l.v,
    was = T.v;
  T.v += clamp(goal - T.v, -60 * dt, a * dt);
  T.acc += ((T.v - was) / Math.max(dt, 0.001) - T.acc) * Math.min(1, dt * 4);
  T.D += T.v * dt;
  if (must && left < 1100 && !l.told) {
    l.told = true;
    ding2();
    const n = T.plan[T.leg + 1] || LINE[4];
    say2(isLast(l) ? '终点站，海边。请带好随身物品，和猫' : `下一站，${n.n}`);
  }
  if (T.D >= halt - 0.8) {
    if (must) {
      T.D = halt;
      T.dwell = T.stop = isLast(l) ? 4 : 9;
      T.rang = isLast(l);
    } else {
      T.leg++;
      if (l.id === 'tunnel') say2('穿过隧道，又是涩谷。这趟车今晚不想停');
    }
  }
}

// ---------- 声音 ----------
const say2 = (s) => {
  $('tmsg').textContent = s;
  tram.said = tram.t;
};
const tones = (list, step, vol, len) => {
  if (sound.on) list.forEach((f, i) => f && sound.tone(f, sound.ctx.currentTime + i * step, len, vol));
};
const ding2 = () => tones([1047, 784], 0.32, 0.05, 0.6);
const bell2 = () => tones([1760, 1760], 0.2, 0.05, 0.35);
const melody = () => tones([659, 784, 988, 880, 0, 784, 988, 1319], 0.19, 0.045, 0.6);
let railG = null,
  jointAt = 0,
  bellAt = 0;
function tramSound() {
  if (!sound.on) return;
  const a = sound.ctx;
  if (!railG) {
    const s = a.createBufferSource(),
      f = a.createBiquadFilter();
    railG = a.createGain();
    s.buffer = sound.noise;
    s.loop = true;
    f.type = 'lowpass';
    f.frequency.value = 210;
    railG.gain.value = 0;
    s.connect(f).connect(railG).connect(sound.out);
    s.start();
  }
  const T = tram,
    run = T.on && T.view !== 'plat' ? T.v / 145 : T.on ? T.v / 260 : 0,
    deep = T.on && legAt(T.D).id === 'tunnel' ? 1.7 : 1;
  railG.gain.setTargetAtTime(run * 0.55 * deep, a.currentTime, 0.2);
  // 每过一个钢轨接缝：咔哒、咔哒
  if (T.on && T.D > jointAt) {
    if (T.v > 18 && T.D - jointAt < 200) {
      const g = clamp(26 / T.v, 0.09, 0.6);
      for (const [d, v] of [
        [0, 0.13],
        [g, 0.1],
      ]) {
        rumble(0.05, 460, v * 3, 0.003, 'lowpass', d);
        rumble(0.03, 1900, v * 0.5, 0.002, 'bandpass', d);
      }
    }
    jointAt = T.D + 118;
  }
  // 道口：由远到近再到远，音高跟着低下去
  const c = tram.plan.find((l) => l.id === 'homes' && Math.abs(l.a + CROSS_AT - T.D) < 700);
  if (T.on && c && T.t > bellAt) {
    const d = c.a + CROSS_AT - T.D,
      near = 1 - Math.abs(d) / 700,
      hi = 1 + clamp(d / 250, -1, 1) * 0.035;
    bellAt = T.t + 0.28;
    tram.dingdong = !tram.dingdong;
    sound.tone((tram.dingdong ? 700 : 660) * hi, a.currentTime, 0.26, 0.075 * near ** 1.5);
  }
}
const CROSS_AT = 3600; // 道口在住宅区里的位置

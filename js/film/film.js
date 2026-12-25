// 涩谷漂移短片：三台车穿过人群。所有位置都由片中时间 t 算出来，所以同一刻可以换机位重拍、放慢
const film = {
  on: false,
  i: 0,
  k: 0,
  t: 0,
  rate: 1,
  scale: 1,
  cost: 0,
  tick: 0,
  cars: [],
  crowd: [],
  keep: null,
  g: null,
};

// ---------- 走位 ----------
let route = null;
function buildRoute() {
  if (route) return;
  const r = 48,
    P = [],
    add = (x, y, s) => P.push({ x, y, s }),
    bez = (a, b, c, d, s0, s1) => {
      for (let i = 1; i <= 40; i++) {
        const t = i / 40,
          u = 1 - t,
          k = (j) => u ** 3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t ** 3 * d[j];
        add(k(0), k(1), s0 + (s1 - s0) * t * t * (3 - 2 * t));
      }
    };
  for (let x = -1300; x <= -118; x += 4) add(x, 0, 0);
  const at = P.length - 1;
  bez([-118, 0], [-62, 6], [-44, -r], [0, -r], 0, 1);
  for (let k = 1; k <= 112; k++) {
    const t = -Math.PI / 2 + (k / 90) * Math.PI * 2;
    add(Math.cos(t) * r, Math.sin(t) * r, 1);
  }
  const e = P.at(-1);
  bez([e.x, e.y], [r, 45], [0, 62], [0, 120], 1, 0);
  for (let y = 124; y < 1500; y += 4) add(0, y, 0);
  // 每一点的朝向和到达时间
  P[0].t = 0;
  let v = 235;
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 2)],
      b = P[Math.min(P.length - 1, i + 2)];
    p.h = Math.atan2(b.y - a.y, b.x - a.x);
    if (!i) return;
    const q = P[i - 1];
    v += ((p.s > 0.04 ? 112 : i < P.length / 2 ? 235 : 250) - v) * (p.s > 0.04 ? 0.16 : 0.03);
    p.v = v;
    p.t = q.t + Math.hypot(p.x - q.x, p.y - q.y) / v;
  });
  const zero = P[at].t;
  for (const p of P) p.t -= zero;
  route = P;
}
function onRoute(t) {
  let a = 0,
    b = route.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (route[m].t <= t) a = m;
    else b = m;
  }
  const p = route[a],
    q = route[b],
    k = clamp((t - p.t) / (q.t - p.t), 0, 1),
    s = p.s + (q.s - p.s) * k,
    turn = mod(q.h - p.h + Math.PI, Math.PI * 2) - Math.PI,
    h = p.h + turn * k;
  return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, s, h, a: h + s * 0.82, i: a, v: q.v };
}
const CAST = [
  { c: COUPES[0], lag: 0 },
  { c: COUPES[5], lag: 0.52 },
  { c: COUPES[2], lag: 1.06 },
];
const carsAt = (t) => CAST.map((k) => ({ ...onRoute(t - k.lag), c: k.c, t: 'coupe' }));

// ---------- 人群 ----------
function castCrowd() {
  film.crowd = [];
  for (let i = 0; i < 430; i++) {
    const p = newPerson(),
      a = pick([0.25, 0.25, 0, 0.5, 0.75]) * Math.PI * 2 + rnd(-0.12, 0.12) + (Math.random() < 0.5 ? Math.PI : 0),
      v = rnd(9, 17);
    Object.assign(p, {
      fx: rnd(-122, 122),
      fy: rnd(-122, 122),
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      st: 'cross',
      open: st.rain > 0.1 && !p.none ? 1 : 0,
      id: i,
    });
    film.crowd.push(p);
  }
}
// 人原本走到哪；车来了就沿着路线两侧让开，刚好让出车身那么宽，车过去再合上
function moveCrowd(t, cars, clear) {
  for (const p of film.crowd) {
    let x = mod(p.fx + p.vx * t + 122, 244) - 122,
      y = mod(p.fy + p.vy * t + 122, 244) - 122;
    p.leap = 0;
    for (const c of cars) {
      if (Math.abs(c.x - x) > 74 || Math.abs(c.y - y) > 74) continue;
      let best = null,
        bd = 1e9;
      for (let j = -13; j <= 17; j++) {
        const q = route[clamp(c.i + j, 0, route.length - 1)],
          d = (q.x - x) ** 2 + (q.y - y) ** 2;
        if (d < bd) ((bd = d), (best = [q, j]));
      }
      const [q, j] = best,
        u = j > 0 ? j / 16 : -j / 12,
        w = (1 - clamp(u, 0, 1)) ** 0.7,
        off = Math.abs(Math.sin(c.a - c.h)),
        wide = (15 * off + 7 * Math.sqrt(1 - off * off) + 3.6) * w;
      if (wide < 0.5) continue;
      const nx = -Math.sin(q.h),
        ny = Math.cos(q.h),
        side = (x - q.x) * nx + (y - q.y) * ny,
        d = Math.abs(side),
        sg = d < 0.4 ? (p.id & 1 ? 1 : -1) : Math.sign(side),
        to = Math.cbrt(d ** 3 + wide ** 3);
      x += nx * sg * (to - d);
      y += ny * sg * (to - d);
      if (j > -3 && to - d > 5 && w > 0.35) p.leap = 1;
      p.watch = to < 40;
    }
    // 镜头和车之间留一条缝，像有人刚好侧身让开
    if (clear) {
      const dx = clear.x - lens.x,
        dy = clear.y - lens.y,
        n = Math.hypot(dx, dy) || 1,
        u = ((x - lens.x) * dx + (y - lens.y) * dy) / n,
        v = (-(x - lens.x) * dy + (y - lens.y) * dx) / n,
        w = clear.w * clamp((u + 14) / 14, 0, 1) * clamp((n + 6 - u) / 26, 0, 1);
      if (w > 0) {
        const to = Math.cbrt(Math.abs(v) ** 3 + w ** 3) - Math.abs(v),
          sg = Math.abs(v) < 0.3 ? (p.id & 1 ? 1 : -1) : Math.sign(v);
        x += (-dy / n) * sg * to;
        y += (dx / n) * sg * to;
      }
    }
    p.x = x;
    p.y = y;
    p.ph = (p.leap ? 3 : 1) * t * p.v * 0.32 + p.id;
  }
}

// ---------- 烟和水花 ----------
function smokeAt(t, spray) {
  const out = [],
    step = spray ? 0.016 : 0.034,
    life = spray ? 0.42 : 1.7;
  CAST.forEach((k, n) => {
    for (let i = Math.floor(t / step), e = i - Math.floor(life / step); i > e; i--) {
      const born = i * step,
        age = t - born,
        c = onRoute(born - k.lag);
      if (c.s < 0.25 || age < 0) continue;
      const m = i & 1 ? 1 : -1,
        C = Math.cos(c.a),
        S = Math.sin(c.a),
        r = (a) => hash(i * 7 + n, a) - 0.5,
        x = c.x - C * 9 - S * 6 * m,
        y = c.y - S * 9 + C * 6 * m;
      if (spray)
        out.push({
          x: x - C * 46 * age + r(1) * 70 * age,
          y: y - S * 46 * age + r(2) * 70 * age,
          z: Math.max(0, 1 + (26 + r(3) * 30) * age - 70 * age * age),
          r: 0.35,
          a: 0.8 * (1 - age / life),
          c: '#dff0ff',
        });
      else
        out.push({
          x: x - C * 16 * age + r(1) * 16 * age,
          y: y - S * 16 * age + r(2) * 16 * age,
          z: 1.5 + age * (3 + r(3) * 3),
          r: 1.6 + age * 6.5,
          a: 0.34 * (1 - age / life) ** 1.3,
          c: hash(i, 9) < 0.28 ? k.c.n : '#cfd6f4',
        });
    }
  });
  return out;
}

// ---------- 分镜 ----------
const aim = (x, y, z, tx, ty, tz, f) => {
  const d = Math.hypot(tx - x, ty - y) || 1,
    F = (f * lens.w) / 320;
  Object.assign(lens, { x, y, z, yaw: Math.atan2(ty - y, tx - x), f: F, hz: lens.h * 0.5 - (F * (z - tz)) / d });
};
const ease = (k) => k * k * (3 - 2 * k),
  mix2 = (a, b, k) => a + (b - a) * k;
const SHOTS = [
  // 1 高处：人正多，远远听见引擎
  { dur: 3.2, t: [-3.6, -1.9], iso: (k) => ({ x: 0, y: mix2(-34, -8, ease(k)), z: 1 }), say: '涩谷，午夜' },
  // 2 贴地，人腿之间，两点车灯越来越近
  {
    dur: 2.7,
    t: [-1.5, 0.04],
    lens: (k) => aim(-34, 5, mix2(4.4, 5.2, k), -160, 0, 8, mix2(215, 260, k)),
    clear: () => ({ x: -200, y: 0 }),
    gap: 5,
  },
  // 3 橙色的车横着滑进人群，车头扫过镜头
  {
    dur: 3.4,
    t: [-0.12, 1.12],
    lens(k, c) {
      const e = ease(k);
      aim(mix2(-14, 18, e), mix2(10, -4, e), 5, c[0].x, c[0].y, 7.5, 200);
    },
    clear: (k, c) => c[0],
    gap: 13,
  },
  // 4 跟在最后一台车后面，人从两边擦过去
  {
    dur: 2.5,
    t: [1.75, 3.55],
    lens(k, c) {
      const b = c[2],
        a = b.h - 0.1;
      aim(
        b.x - Math.cos(a) * 40,
        b.y - Math.sin(a) * 40,
        10.5,
        b.x + Math.cos(b.h + 0.55) * 26,
        b.y + Math.sin(b.h + 0.55) * 26,
        8,
        190,
      );
    },
  },
  // 5 正上方，人群像花一样打开又合上
  {
    dur: 3.6,
    t: [2.5, 4.35],
    iso: (k, c) => ({ x: (c[1].x - c[1].y) * 0.55, y: ((c[1].x + c[1].y) / 2) * 0.55, z: 2 }),
  },
  // 6 镜头放在地上，车擦着过去
  {
    dur: 3.2,
    t: [0.62, 1.2],
    lens: (k) => aim(2, -25.5, 2.8, mix2(-44, 34, ease(k)), -52, 7, 165),
    clear: (k, c) => c[0],
    gap: 16,
  },
  // 7 车走了，人群合上，只剩一缕烟
  { dur: 4, t: [4.9, 8.4], iso: (k) => ({ x: mix2(-18, 0, ease(k)), y: mix2(24, -20, ease(k)), z: 1 }), end: 1 },
];

function drawIso(s, k, cars, t) {
  const v = s.iso(k, cars),
    { w, h } = lens;
  // 借用街景的画法：主角当成漂移车，另外两台额外加进去
  const d = cars[0];
  Object.assign(drift, { on: true, x: d.x, y: d.y, a: d.a, slip: d.s, c: d.c, v: d.v, brake: true });
  drift.trail = Array.from({ length: 22 }, (_, i) => {
    const c = onRoute(t - i * 0.02),
      C = Math.cos(c.a),
      S = Math.sin(c.a);
    return [-1, 1].map((m) => [c.x - C * 15 - S * 5 * m, c.y - S * 15 + C * 5 * m]);
  });
  film.extra = cars.slice(1);
  puffs.length = 0;
  for (const p of smokeAt(t)) puffs.push({ ...p, t: 0, life: 1, a: p.a * 1.25 });
  shoot(film.g, CX + v.x, CY + v.y, Math.round(w / v.z), Math.round(h / v.z), renderCity);
}
function drawLens(cars, t) {
  const g = film.g,
    { w, h } = lens;
  // 夜空
  const hz = Math.max(2, Math.round(lens.hz));
  ['#0e0b26', '#171036', '#261a52', '#3a2468'].forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, Math.floor((hz * i) / 4), w, Math.ceil(hz / 4) + 2);
  });
  drawScreen(st.t);
  drawWalls(g);
  // 等红灯的车也在路上
  const parked = [];
  for (const l of lanes)
    for (const c of l.cars) {
      const [x, y] = midOf(l, c),
        p = seeAt(x, y, 4);
      if (p.d > 10 && p.d < 330 && Math.abs(p.s - w / 2) < w * 0.7)
        parked.push({ x, y, a: angleOf(l), c: c.c, t: c.t, d: p.d });
    }
  parked.sort((a, b) => a.d - b.d).length = Math.min(parked.length, 9);
  drawGround3(g, cars, t);
  const list = [];
  for (const c of [...parked, ...cars]) list.push({ d: seeAt(c.x, c.y, 0).d, c, hero: !c.d });
  const F = lens.f;
  for (const p of film.crowd) {
    const q = seeAt(p.x, p.y, 0);
    if (q.d < 3.4 || q.d > 260 || q.s < -90 || q.s > w + 90) continue;
    let d = q.d;
    // 和主角车的前后关系按车身算，不按中心算
    for (const c of cars) {
      const o = seeAt(c.x, c.y, 0).d;
      if (Math.abs(o - d) > 20) continue;
      const C = Math.cos(c.a),
        S = Math.sin(c.a),
        to = (X, Y) => [(X - c.x) * C + (Y - c.y) * S, -(X - c.x) * S + (Y - c.y) * C],
        [u, v] = to(p.x, p.y),
        [a, b] = to(lens.x, lens.y),
        front = (u > 14 && a > 14) || (u < -14 && a < -14) || (v > 6.5 && b > 6.5) || (v < -6.5 && b < -6.5);
      if (front && d > o) d = o - 0.05;
      else if (!front && d < o) d = o + 0.05;
    }
    list.push({ d, p, q });
  }
  for (const m of smokeAt(t)) list.push({ d: seeAt(m.x, m.y, m.z).d, m });
  for (const m of smokeAt(t, true)) list.push({ d: seeAt(m.x, m.y, m.z).d, m });
  // 路灯、信号灯的杆子
  for (const l of LAMPS) {
    const d = seeAt(l.x, l.y, 0).d;
    if (d > 6) list.push({ d, l });
  }
  list.sort((a, b) => b.d - a.d);
  for (const o of list) {
    if (o.d < 1.5) continue;
    if (o.c) {
      drawCar3(g, o.c);
      drawFlares(g, o.c);
    } else if (o.p) {
      const { p, q } = o,
        lit3 = cars.some((c) => {
          const dx = p.x - c.x,
            dy = p.y - c.y,
            u = dx * Math.cos(c.a) + dy * Math.sin(c.a),
            v = -dx * Math.sin(c.a) + dy * Math.cos(c.a);
          return u > 8 && u < 70 && Math.abs(v) < 8 + u * 0.4;
        }),
        tone = q.d < 17 ? 'near' : lit3 ? 'lit' : 'far',
        pose = p.leap ? 'leap' : p.watch && p.id % 5 === 0 ? 'phone' : Math.floor(p.ph) & 1 ? 'a' : 'b',
        im = folk(p.id % LOOKS.length, pose, tone),
        z = (F / q.d / 6) * (p.kid ? 0.72 : 1) * 0.86,
        W = Math.max(2, Math.round(60 * z)),
        H = Math.max(3, Math.round(96 * z)),
        flip = p.id & 1,
        up = p.leap ? Math.round(1.2 * (F / q.d)) : 0;
      if (q.d > 14) {
        g.globalAlpha = 0.18;
        g.save();
        g.translate(0, q.q * 2);
        g.scale(1, -1);
        g.drawImage(im, Math.round(q.s - W / 2), Math.round(q.q - H), W, H);
        g.restore();
        g.globalAlpha = 1;
      }
      if (flip) {
        g.save();
        g.translate(Math.round(q.s), 0);
        g.scale(-1, 1);
        g.drawImage(im, -W >> 1, Math.round(q.q - H - up), W, H);
        g.restore();
      } else g.drawImage(im, Math.round(q.s - W / 2), Math.round(q.q - H - up), W, H);
    } else if (o.m) {
      const q = seeAt(o.m.x, o.m.y, o.m.z),
        r = Math.min(70, (o.m.r * F) / q.d);
      if (q.s < -r || q.s > w + r) continue;
      g.globalAlpha = o.m.a * clamp((q.d - 8) / 50, 0.05, 1);
      g.fillStyle = o.m.c;
      if (r < 1.2) g.fillRect(q.s | 0, q.q | 0, Math.max(1, Math.round(r * 1.4)), Math.max(1, Math.round(r * 1.4)));
      else
        for (let y = -Math.floor(r); y <= r; y++) {
          const n = Math.sqrt(r * r - y * y) | 0;
          g.fillRect(Math.round(q.s) - n, Math.round(q.q) + y, n * 2 + 1, 1);
        }
      g.globalAlpha = 1;
    } else {
      const a = seeAt(o.l.x, o.l.y, 30),
        b = seeAt(o.l.x, o.l.y, 0),
        n = Math.max(1, Math.round((F / o.d) * 0.7));
      g.fillStyle = '#2c2748';
      g.fillRect(Math.round(a.s), a.q, n, b.q - a.q);
      if (lit('lamps')) flare(g, o.l.x, o.l.y, 31, 0.8, '#ffd9a0', 0.7);
    }
  }
  finishFrame(g, t, 1);
}

function drawFilm() {
  const s = SHOTS[film.i],
    k = clamp(film.k / s.dur, 0, 1),
    t = mix2(s.t[0], s.t[1], k),
    cars = carsAt(t),
    g = film.g,
    { w, h } = lens;
  film.t = t;
  film.rate = (s.t[1] - s.t[0]) / s.dur;
  if (s.lens) s.lens(k, cars, t);
  moveCrowd(t, cars, s.clear && { ...s.clear(k, cars), w: s.gap || 9 });
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (s.iso) drawIso(s, k, cars, t);
  else drawLens(cars, t);
  // 切镜头的一瞬闪一下；最后慢慢黑掉
  if (film.k < 0.07 && film.i) {
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.fillRect(0, 0, w, h);
  }
  const dark = s.end ? clamp((k - 0.72) / 0.28, 0, 1) : film.i === 0 ? clamp(1 - k * 5, 0, 1) : 0;
  if (dark) {
    g.fillStyle = `rgba(4,3,12,${dark})`;
    g.fillRect(0, 0, w, h);
  }
  // 引擎声跟着主角走
  Object.assign(drift, { on: true, x: cars[0].x, y: cars[0].y, slip: cars[0].s, v: cars[0].v });
}

// ---------- 开拍、收工 ----------
function sizeFilm() {
  const a = clamp(innerWidth / innerHeight, 0.72, 9) > 1.2 ? 2.1 : 0.8;
  lens.w = Math.round((a > 1.2 ? 320 : 208) * film.scale);
  lens.h = Math.round(lens.w / a);
  film.g.canvas.width = lens.w;
  film.g.canvas.height = lens.h;
  film.g.imageSmoothingEnabled = false;
  const k = Math.min(innerWidth / lens.w, innerHeight / lens.h);
  film.g.canvas.style.width = Math.round(lens.w * k) + 'px';
  film.g.canvas.style.height = Math.round(lens.h * k) + 'px';
  dpr = window.devicePixelRatio || 1;
  cam.k = Math.max(1, Math.floor(Math.min((innerWidth * dpr) / lens.w, (innerHeight * dpr) / lens.h)));
  resize();
}
function startFilm() {
  if (film.on || game.on || room.on) return;
  buildRoute();
  buildWalls();
  film.g ||= (() => {
    const g = $('fcan').getContext('2d', { willReadFrequently: true });
    return g;
  })();
  film.keep = { people: people.slice(), sig: { ...sig }, cam: { ...cam }, drift: { ...drift } };
  castCrowd();
  // 趁黑场把要用的人和车都画好，开拍后不卡
  for (let n = 0; n < LOOKS.length; n++)
    for (const p of ['a', 'b', 'leap', 'phone']) for (const o of ['far', 'lit', 'near']) folk(n, p, o);
  for (const l of lanes) for (const c of l.cars.slice(0, 2)) carGrid(c.t, c.c);
  for (const c of CAST) carGrid('coupe', c.c);
  people.splice(0, people.length, ...film.crowd);
  Object.assign(sig, { phase: 'walk', t: 1 });
  Object.assign(film, { on: true, i: 0, k: 0, tick: 0, extra: [] });
  document.body.classList.add('filming');
  $('film').hidden = false;
  sizeFilm();
  sayFilm();
  drawFilm();
}
function sayFilm() {
  const s = SHOTS[film.i].say || '';
  $('fsay').textContent = s;
  $('fsay').classList.toggle('on', !!s);
}
function endFilm() {
  if (!film.on) return;
  film.on = false;
  film.extra = [];
  const k = film.keep;
  people.splice(0, people.length, ...k.people);
  Object.assign(sig, k.sig);
  Object.assign(drift, { on: false, want: false, slip: 0, trail: [], w: null, c: k.drift.c });
  if (sig.phase === 'drift') setPhase('clear');
  puffs.length = 0;
  Object.assign(cam, k.cam);
  resize();
  $('film').hidden = true;
  document.body.classList.remove('filming');
}
// 每秒 24 格，电影的速度，手机也跑得动
function stepFilm(dt) {
  st.t += dt;
  film.k += dt;
  if (film.k >= SHOTS[film.i].dur) {
    film.k -= SHOTS[film.i].dur;
    if (++film.i >= SHOTS.length) {
      film.i = SHOTS.length - 1;
      endFilm();
      toast('收工！这条过了', 'note');
      return;
    }
    sayFilm();
    film.tick = 0;
    if (sound.on) rumble(0.5, 160, 0.9, 0.005);
  }
  if ((film.tick -= dt) > 0) return;
  film.tick = Math.max(film.tick + 1 / 24, 0);
  const a = performance.now();
  drawFilm();
  film.cost += (performance.now() - a - film.cost) * 0.15;
  // 跟不上就把画面画小一点，像素更粗，但不卡
  if (film.cost > 34 && film.scale > 0.6) {
    film.scale -= 0.2;
    film.cost = 20;
    sizeFilm();
    drawFilm();
  }
}

// ---------- 配乐：原创的一小段，沉鼓、低音，加一点三味线似的拨弦 ----------
const score = { next: 0, beat: 0, out: null, tone: null };
const PICKS = [76, 0, 0, 77, 0, 76, 72, 0, 71, 0, 0, 69, 0, 71, 0, 0];
const BASS = [40, 40, 41, 38];
function stepScore() {
  const a = sound.ctx,
    now = a.currentTime;
  if (!score.out) {
    if (!film.on) return;
    score.out = a.createGain();
    score.tone = a.createBiquadFilter();
    score.tone.type = 'lowpass';
    score.out.gain.value = 0;
    score.out.connect(score.tone).connect(sound.out);
  }
  const last = film.on && SHOTS[film.i].end;
  score.out.gain.setTargetAtTime(film.on ? (last ? 0.25 : 0.9) * mix.music : 0, now, last ? 1 : 0.1);
  // 慢镜头时音乐像沉到水里
  score.tone.frequency.setTargetAtTime(film.on && film.rate < 0.45 ? 620 : 5200, now, 0.12);
  if (!film.on) {
    score.next = score.beat = 0;
    return;
  }
  if (score.next < now) score.next = now + 0.08;
  const S = 60 / 98 / 4; // 十六分音符
  while (score.next < now + 0.25) {
    const b = score.beat++,
      t = score.next,
      k = b % 16,
      bar = Math.floor(b / 16),
      o = score.out;
    if (bar > 0) {
      if (k === 0 || k === 6 || k === 10) {
        drum('kick', t, o);
        pluck(hz(BASS[bar % 4] - 12), t, 0.42, 0.5, 'sine', o);
      }
      if (k === 4 || k === 12) drum('snare', t, o);
      if (k % 2 === 0 || (bar & 1 && k > 12)) drum('hat', t, o);
    } else if (k % 4 === 0) pluck(hz(28), t, 0.6, 0.5, 'sine', o);
    const n = PICKS[(k + (bar & 1 ? 5 : 0)) % 16];
    if (n) {
      pluck(hz(n - 12), t, 0.28, 0.13, 'sawtooth', o);
      pluck(hz(n), t, 0.12, 0.06, 'square', o);
    }
    score.next += S;
  }
}
function initFilm() {
  $('cine').onclick = () => fade(startFilm);
  $('fskip').onclick = () => fade(endFilm);
  $('film').addEventListener('click', (e) => e.target.id !== 'fskip' && $('fskip').classList.toggle('on'));
  addEventListener('resize', () => film.on && sizeFilm());
  addEventListener('keydown', (e) => film.on && e.key === 'Escape' && endFilm());
}

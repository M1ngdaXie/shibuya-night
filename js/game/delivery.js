// 涩谷：漂移送外卖

// 自己开车：漂移送外卖
const ARENA = 215; // 封路范围

const MENU = ['ramen', 'sushi', 'onigiri', 'tako'];

const START_TIME = 35;

const iconC = {};

for (const k of MENU) {
  const { p, a } = ICON[k],
    g = canvas(16, a.length + 2);
  for (const pass of [0, 1])
    a.forEach((r, j) =>
      [...r].forEach((c, i) => {
        if (!p[c]) return;
        if (pass) {
          g.fillStyle = p[c];
          g.fillRect(i + 1, j + 1, 1, 1);
        } else {
          g.fillStyle = '#120c26';
          g.fillRect(i, j, 3, 3);
        }
      }),
    );
  iconC[k] = g.canvas;
}

function newTarget() {
  for (let i = 0; i < 60; i++) {
    const far = Math.random() < 0.5 ? rnd(20, 185) : -rnd(20, 140),
      off = pick([-1, 1]) * rnd(20, 66);
    const [x, y] = Math.random() < 0.5 ? [far, off] : [off, far];
    if (Math.hypot(x - game.x, y - game.y) > 110 || i === 59) {
      game.target = { x, y, k: MENU[game.n % MENU.length], t: 0 };
      return;
    }
  }
}

function hit(nx, ny, depth) {
  const q = game,
    vn = q.vx * nx + q.vy * ny;
  q.x += nx * depth;
  q.y += ny * depth;
  if (vn >= 0) return;
  q.vx -= vn * 1.3 * nx;
  q.vy -= vn * 1.3 * ny;
  if (vn < -45) {
    q.vx *= 0.75;
    q.vy *= 0.75;
    q.shake = Math.min(1, -vn / 120);
    sound.thud();
    for (let i = 0; i < 14; i++)
      puff(q.x - nx * 10, q.y - ny * 10, 4, {
        r: 0.5,
        g: 0,
        life: rnd(0.2, 0.5),
        vx: nx * 50 + rnd(-60, 60),
        vy: ny * 50 + rnd(-60, 60),
        vz: rnd(20, 60),
        fall: 160,
        c: pick(['#ffd23f', '#ff7a2f', '#fff']),
        a: 1,
      });
    if (q.combo > 30) pop('MISS', '#ff4f6a');
    q.combo = 0;
    q.hold = 0;
  }
}

// 街机式漂移手感：速度拆成前进 vf 和侧滑 vl，抓地力决定侧滑消失得多快
function driveCar(i, dt, wet) {
  const q = game;
  q.steer += (i.s - q.steer) * Math.min(1, dt * (i.s ? 20 : 26));
  const C = Math.cos(q.a),
    S = Math.sin(q.a);
  let vf = q.vx * C + q.vy * S,
    vl = -q.vx * S + q.vy * C;
  const sp = Math.hypot(vf, vl),
    slip = sp > 25 ? Math.abs(Math.atan2(vl, Math.abs(vf))) : 0,
    sliding = i.h || (slip > 0.42 && (i.s || i.g));
  if (i.g) vf += 165 * dt;
  if (i.r) vf -= (vf > 0 ? 260 : 90) * dt;
  if (i.h) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 75 * dt);
  vf *= Math.exp(-dt * (i.g ? 0.82 : 1.3));
  vf = Math.max(vf, -60);
  const grip = (i.h ? 2.3 : sliding ? 3.3 : 10.5) * (1 - wet * 0.22),
    was = Math.abs(vl);
  vl *= Math.exp(-grip * dt);
  if (i.g) vf += (was - Math.abs(vl)) * 0.55; // 侧滑的动能一部分转回前进
  q.vx = vf * C - vl * S;
  q.vy = vf * S + vl * C;
  const counter = q.steer * vl > 0 && slip > 0.2 ? 1.35 : 1; // 反打方向回正得更快
  q.a += q.steer * (i.h ? 4.3 : sliding ? 3.2 : 3.7) * counter * clamp(vf / 30, -1, 1) * dt;
  q.x += q.vx * dt;
  q.y += q.vy * dt;
  return { slip, sp, good: slip > 0.3 && sp > 55 && vf > 0 };
}

// 用车身四角检测路沿和路障
function collideCurbs() {
  const q = game,
    C = Math.cos(q.a),
    S = Math.sin(q.a);
  for (const u of [-14, 14])
    for (const v of [-6, 6]) {
      const x = q.x + C * u - S * v,
        y = q.y + S * u + C * v,
        ax = Math.abs(x),
        ay = Math.abs(y),
        sx = Math.sign(x),
        sy = Math.sign(y);
      if (ax > ARENA) hit(-sx, 0, ax - ARENA);
      else if (ay > ARENA) hit(0, -sy, ay - ARENA);
      else if (ax > R - 1 && ay > R - 1) ax - R < ay - R ? hit(-sx, 0, ax - R + 1) : hit(0, -sy, ay - R + 1);
    }
}

function deliver(good) {
  const q = game,
    t = q.target;
  const m = good || q.combo ? multi() : 1,
    v = 200 * m,
    add = Math.max(1.2, 5 - q.n * 0.2);
  q.score += v;
  q.time = Math.min(60, q.time + add);
  q.n++;
  q.calm = 0;
  pop('+' + v, '#ffd23f');
  sound.ding(m);
  for (let k = 0; k < 22; k++)
    puff(t.x, t.y, 6, {
      r: 0.6,
      g: 0,
      life: rnd(0.4, 0.9),
      vx: rnd(-60, 60),
      vy: rnd(-60, 60),
      vz: rnd(30, 70),
      fall: 120,
      c: pick(NEON),
      a: 1,
    });
  newTarget();
}

function stepDelivery(dt, wet) {
  const q = game;
  const i = beginStep(dt);
  q.target.t += dt;
  if (q.state === 'over') i.h = true;
  const { slip, sp, good } = driveCar(i, dt, wet);
  collideCurbs();
  if (q.state === 'play') {
    q.time -= dt;
    if (good) {
      q.calm = 0;
      q.hold += dt;
      q.combo += sp * Math.min(1, slip) * dt * 0.9;
    } else if (q.combo && (q.calm += dt) > 0.9) bank();
    if (Math.hypot(q.target.x - q.x, q.target.y - q.y) < 24) deliver(good);
    if (q.time <= 0) timeUp();
  }
  Object.assign(drift, {
    x: q.x,
    y: q.y,
    a: q.a,
    v: sp,
    slip: good ? Math.min(1, slip * 1.4) : 0,
    brake: !!(i.h || i.r),
  });
}

function followCam(dt) {
  const q = game,
    tx = CX + q.x - q.y + (q.vx - q.vy) * 0.22,
    ty = CY + (q.x + q.y) / 2 + (q.vx + q.vy) * 0.11 - 12,
    f = 1 - Math.exp(-dt * 4);
  cam.x += (tx - cam.x) * f;
  cam.y += (ty - cam.y) * f;
  cam.vx = cam.vy = 0;
  if (q.shake) {
    cam.x += rnd(-4, 4) * q.shake;
    cam.y += rnd(-4, 4) * q.shake;
  }
}

// 地面上的目标光圈，画在人车下面
function drawTarget(g, ox, oy) {
  const q = game;
  if (!q.on || q.map !== 'city' || q.state === 'over') return;
  const t = q.target,
    s = (t.x - t.y + ox) | 0,
    y = ((t.x + t.y) / 2 + oy) | 0;
  g.fillStyle = '#ffd23f';
  for (const k of [0, 0.5]) {
    const e = (st.t * 0.8 + k) % 1,
      r = 10 + e * 20;
    g.globalAlpha = 0.9 * (1 - e);
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * Math.PI * 2;
      g.fillRect((s + Math.cos(a) * r) | 0, (y + (Math.sin(a) * r) / 2) | 0, 2, 1);
    }
  }
  g.globalAlpha = 0.22;
  for (let i = -11; i <= 11; i++) {
    const w = Math.sqrt(484 - i * i * 4) | 0;
    g.fillRect(s - w, y + i, w * 2, 1);
  }
  g.globalAlpha = 1;
}

function barriers() {
  const L = [];
  for (const d of [-1, 1])
    for (let o = -73; o <= 73; o += 29)
      for (const ax of [0, 1]) {
        const p = d * (ARENA + 5),
          b = ax ? { x0: p - 1, x1: p + 2, y0: o - 11, y1: o + 11 } : { x0: o - 11, x1: o + 11, y0: p - 1, y1: p + 2 },
          f = ax ? 'r' : 'l';
        L.push({
          d: p + o,
          x: ax ? p : o,
          y: ax ? o : p,
          f() {
            face(b, f, 2, 0, 2, 4, '#8a8cab');
            face(b, f, 18, 0, 2, 4, '#8a8cab');
            box(b, 4, 6, '#fff', '#f4f0ff', '#f4f0ff');
            for (let u = 0; u < 22; u += 6) face(b, f, u, 4, 3, 6, '#ff5a2f');
            if (((st.t * 2 + o * 0.1) | 0) & 1) face(b, f, 10, 10, 2, 2, '#ffd23f');
            else face(b, f, 10, 10, 2, 2, '#7a4a20');
          },
        });
      }
  return L;
}

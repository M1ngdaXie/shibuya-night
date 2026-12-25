// 暴走：绿灯、人走到路中央，三台车冲进来绕着路口漂移，人群四散奔逃，车走了人再慢慢回来
const rush = { on: false, t: 0, rate: 1, extra: [], cars: [], umb: [], panic: false, beams: 0 };
const RUSH_CARS = [
  { c: { ...COUPES[1], n: '#ff9a4a' }, lag: 0 },
  { c: { ...COUPES[10], n: '#ff4f9a' }, lag: 0.62 },
  { c: COUPES[0], lag: 1.24 },
];
const LEAD_IN = 7.4; // 从绿灯到第一台车冲进路口
let rushRoute = null;

// 路线：从左上方直冲进来，横着车身扫过路中央，从左下方甩出去。每个点记下到达的时间
function buildRushRoute() {
  if (rushRoute) return;
  const P = [],
    add = (x, y, s) => P.push({ x, y, s });
  for (let x = -1900; x <= -118; x += 4) add(x, 0, 0);
  const at = P.length - 1,
    A = [
      [-118, 0],
      [-22, -20],
      [44, 14],
      [4, 150],
    ];
  // 一个大弯：进弯就甩起来，出弯才收正
  for (let i = 1; i <= 90; i++) {
    const t = i / 90,
      u = 1 - t,
      k = (j) => u ** 3 * A[0][j] + 3 * u * u * t * A[1][j] + 3 * u * t * t * A[2][j] + t ** 3 * A[3][j],
      up = clamp(t / 0.2, 0, 1),
      down = clamp((1 - t) / 0.24, 0, 1);
    add(k(0), k(1), up * up * (3 - 2 * up) * down * down * (3 - 2 * down));
  }
  for (let y = 154; y < 1000; y += 4) add(4, y, 0);
  let v = 240;
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 2)],
      b = P[Math.min(P.length - 1, i + 2)];
    p.h = Math.atan2(b.y - a.y, b.x - a.x);
    p.t = 0;
    p.v = v;
    if (!i) return;
    const q = P[i - 1],
      slow = p.s > 0.04;
    v += ((slow ? 158 : i < P.length / 2 ? 240 : 270) - v) * (slow ? 0.12 : 0.03);
    p.v = v;
    p.t = q.t + Math.hypot(p.x - q.x, p.y - q.y) / v;
  });
  const zero = P[at].t;
  for (const p of P) p.t -= zero;
  rushRoute = P;
}
function onRush(t) {
  const P = rushRoute;
  let a = 0,
    b = P.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (P[m].t <= t) a = m;
    else b = m;
  }
  const p = P[a],
    q = P[b],
    k = clamp((t - p.t) / (q.t - p.t), 0, 1),
    s = p.s + (q.s - p.s) * k,
    h = p.h + (mod(q.h - p.h + Math.PI, Math.PI * 2) - Math.PI) * k;
  return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, slip: s, h, a: h + s * 0.95, v: q.v };
}

function startRush() {
  if (rush.on || drift.on || game.on || room.on) return;
  buildRushRoute();
  forceSignal('auto');
  drift.want = false;
  Object.assign(rush, { on: true, t: -LEAD_IN, rate: 1, panic: false, umb: [], cam: null });
  rush.cars = RUSH_CARS.map((k) => ({ ...k, trail: [], w: null, ...onRush(-LEAD_IN - k.lag) }));
  // 人比平时多一倍，而且都赶着过马路
  for (let i = 0; i < 430; i++) {
    const p = newPerson();
    [p.x, p.y] = spot(p.c);
    Object.assign(p, { extra: 1, st: 'wait', path: [], wait: rnd(0, 2.6) });
    people.push(p);
  }
  for (const p of people) if (p.st === 'wait') p.wait = Math.min(p.wait, rnd(0, 2.4));
  setPhase('walk');
}

// ---------- 人 ----------
const nearCar = (x, y) => {
  let best = null,
    bd = 1e9;
  for (const c of rush.cars) {
    const d = Math.hypot(c.x - x, c.y - y);
    if (d < bd) ((bd = d), (best = c));
  }
  return [best, bd];
};
function scare(p) {
  const onRoad = Math.abs(p.x) < R + 2 || Math.abs(p.y) < R + 2;
  if (!onRoad) {
    // 已经在人行道上的人停下来看
    if (p.st === 'cross' || Math.random() < 0.7) Object.assign(p, { st: 'wait', path: [], wait: rnd(9, 15) });
    return;
  }
  if (Math.abs(p.x) > 150 || Math.abs(p.y) > 150) return;
  Object.assign(p, {
    st: 'panic',
    path: [],
    // 离车冲进来的那边越近，反应越早
    shock: rnd(0, 0.4) + clamp((p.x + 120) / 240, 0, 1) * 0.5,
    // 少数人吓呆了，车到跟前才跳开
    stun: Math.random() < 0.16,
    run: rnd(56, 92),
    wob: rnd(6),
    bang: rnd(0.8, 1.5),
    // 多数人收了伞跑，少数举着伞跑，个别人直接扔了
    keep: Math.random() < 0.22,
    toss: Math.random() < 0.09,
  });
  p.c = CORNERS.findIndex(([a, b]) => a === (p.x < 0 ? -1 : 1) && b === (p.y < 0 ? -1 : 1));
  p.goal = spot(p.c);
}
function stepPanic(p, dt) {
  p.bang -= dt;
  const [c, d] = nearCar(p.x, p.y);
  if ((p.shock -= dt) > 0) return;
  if (p.stun && d > 34) return;
  p.stun = false;
  if (p.toss && p.open > 0.6) {
    p.toss = false;
    // 伞都顾不上了
    rush.umb.push({
      x: p.x,
      y: p.y,
      z: 6,
      vx: rnd(-14, 14),
      vy: rnd(-14, 14),
      vz: rnd(10, 26),
      c: p.um,
      a: rnd(6),
      spin: rnd(-9, 9),
    });
    p.lost = 1;
  }
  let dx = p.goal[0] - p.x,
    dy = p.goal[1] - p.y;
  const far = Math.hypot(dx, dy);
  if (far > 0.1) ((dx /= far), (dy /= far));
  let v = far < 3 ? 0 : p.run;
  if (d < 29) {
    // 车就在旁边：先躲车，再想着往哪跑
    const k = (29 - d) / 29,
      ax = (p.x - c.x) / (d || 1),
      ay = (p.y - c.y) / (d || 1);
    dx = dx * (1 - k) + ax * k * 1.6;
    dy = dy * (1 - k) + ay * k * 1.6;
    v = Math.max(v, 70) * (1 + k * 0.7);
  }
  const wob = Math.sin(rush.t * 9 + p.wob) * 0.22;
  p.x += (dx - dy * wob) * v * dt;
  p.y += (dy + dx * wob) * v * dt;
  p.ph += v * dt * 0.2;
  dodge(p);
  if (far < 3 && Math.hypot(p.x, p.y) > R) Object.assign(p, { st: 'wait', wait: rnd(7, 13) });
}
// 不管怎样，人都不会进到车身里
function dodge(p) {
  for (let n = 0; n < 3; n++) {
    let ok = true;
    for (const c of rush.cars) {
      const dx = p.x - c.x,
        dy = p.y - c.y,
        C = Math.cos(c.a),
        S = Math.sin(c.a),
        u = dx * C + dy * S,
        v = -dx * S + dy * C,
        a = 18 - Math.abs(u),
        b = 9.6 - Math.abs(v);
      if (a <= 0 || b <= 0) continue;
      ok = false;
      const [mu, mv] = n && a < b ? [Math.sign(u || 1) * a, 0] : [0, Math.sign(v || 1) * b];
      p.x += mu * C - mv * S;
      p.y += mu * S + mv * C;
    }
    if (ok) return;
  }
}

// ---------- 每一步 ----------
function stepRush(dt, wet) {
  // 散场后，临时来的人走出画面就不再回来
  if (!rush.on) {
    if (rush.umb.length) stepUmbrellas(dt);
    return;
  }
  const was = rush.t;
  rush.t += dt;
  const t = rush.t,
    past = (x) => was < x && t >= x;
  // 冲进人群的那一下放慢，让你看清楚
  rush.rate = t > -0.3 && t < 2.5 ? (t < 1.5 ? 0.45 : 0.7) : 1;
  // 警报之前：人不只走斑马线，斜着穿、绕着走，把整个路口铺满
  if (!rush.panic)
    for (const p of people)
      if (p.st === 'cross' && !p.mid) {
        p.mid = 1;
        const a = rnd(-66, 66),
          b = rnd(-66, 66);
        if (p.path.length > 1) {
          p.path.splice(1, 0, [a, b]);
          p.legs = 3;
        }
      }
  if (past(-1.05)) {
    rush.panic = true;
    setPhase('rush');
    for (const p of people) scare(p);
    if (sound.on)
      for (const [f, d] of [
        [392, 0],
        [494, 0],
        [392, 0.34],
        [494, 0.34],
      ])
        sound.tone(f, sound.ctx.currentTime + d, 0.26, 0.09); // 喇叭
  }
  for (let i = rush.cars.length - 1; i >= 0; i--) {
    const c = rush.cars[i];
    Object.assign(c, onRush(t - c.lag));
    // 烟、胎痕、尾灯拖影和单车漂移用同一套，轮流代入
    Object.assign(drift, {
      on: true,
      x: c.x,
      y: c.y,
      a: c.a,
      slip: c.slip,
      v: c.v,
      c: c.c,
      trail: c.trail,
      w: c.w,
      brake: true,
    });
    driftEffects(dt, wet);
    c.trail = drift.trail;
    c.w = drift.w;
  }
  rush.extra = rush.cars.slice(1);
  // 车动完以后，身边的人不管在干什么都得让开，愣住的也一样
  for (const p of people) if (nearCar(p.x, p.y)[1] < 24) dodge(p);
  stepUmbrellas(dt);
  if (rush.cars.at(-1).y > 640 || t > 40) endRush();
}
function endRush() {
  Object.assign(rush, { on: false, panic: false, rate: 1, extra: [], cars: [] });
  Object.assign(drift, { on: false, want: false, slip: 0, trail: [], w: null });
  // 惊魂未定，过一会儿再接着走
  for (const p of people) {
    p.bang = 0;
    p.mid = 0;
    p.keep = true;
    if (p.st === 'panic') Object.assign(p, { st: 'cross', legs: 1, path: [spot(p.c)] });
    if (p.st === 'wait') p.wait = rnd(0.5, 4);
  }
  if (game.on) return;
  sig.next = 'walk';
  setPhase('clear');
}
function stepUmbrellas(dt) {
  for (const u of rush.umb) {
    u.t = (u.t || 0) + dt;
    u.z += u.vz * dt;
    u.vz -= 60 * dt;
    u.x += u.vx * dt;
    u.y += u.vy * dt;
    if (u.z <= 0) {
      u.z = 0;
      u.vz = 0;
      u.vx *= 1 - dt * 5;
      u.vy *= 1 - dt * 5;
      u.spin *= 1 - dt * 3;
    }
    u.a += u.spin * dt;
    // 被车带起来
    for (const c of rush.cars)
      if (u.z < 1 && Math.hypot(c.x - u.x, c.y - u.y) < 15)
        Object.assign(u, {
          vz: rnd(24, 46),
          vx: Math.cos(c.h) * 60 + rnd(-40, 40),
          vy: Math.sin(c.h) * 60 + rnd(-40, 40),
          spin: rnd(-14, 14),
        });
  }
  rush.umb = rush.umb.filter((u) => u.t < 26);
}
// 掉在地上的伞：翻过来的小半圆，慢慢打转
function drawUmbrella(g, u, ox, oy) {
  const s = Math.round(u.x - u.y) + ox,
    q = Math.round((u.x + u.y) / 2 - u.z) + oy,
    [c, d] = u.c,
    side = Math.cos(u.a) > 0 ? 1 : -1,
    up = Math.sin(u.a) > 0;
  g.globalAlpha = Math.min(1, (26 - u.t) / 3);
  g.fillStyle = 'rgba(5,3,20,.4)';
  g.fillRect(s - 6, Math.round((u.x + u.y) / 2) + oy + 1, 12, 1);
  const r = (col, x, y, w, h = 1) => ((g.fillStyle = col), g.fillRect(s + x, q + y, w, h));
  if (up) {
    // 翻过来：看得见伞骨
    r(d, -7, -3, 15, 2);
    r(d, -5, -1, 11);
    r(d, -3, 0, 7);
    r(c, -7, -3, 15);
    r('#d8d4e8', 0, -6, 1, 5);
    r('#d8d4e8', side > 0 ? 0 : -1, -7, 2);
  } else {
    r(c, -2, -5, 5);
    r(c, -5, -4, 11);
    r(c, -7, -3, 15, 2);
    r(d, 2, -4, 4);
    r(d, 3, -3, 5, 2);
    for (const x of [-7, -3, 1, 5]) r(d, x, -1, 2);
    r('#d8d4e8', side * 7, -1, 3);
  }
  g.globalAlpha = 1;
}
// 镜头：始终俯视，稳稳罩住路口，跟着头车轻轻偏一点
function rushCam(dt) {
  if (!rush.on) return false;
  if (!rush.cam) {
    rush.cam = 1;
    const W = innerWidth * dpr,
      k = clamp(Math.round(Math.min(W / 400, (innerHeight * dpr) / 270)), minK, 8);
    if (k !== cam.k) ((cam.k = k), resize());
  }
  const c = rush.cars[0],
    k = Math.abs(c.x) < 200 && Math.abs(c.y) < 200 ? 0.22 : 0,
    f = 1 - Math.exp(-dt * 2.4);
  cam.x += (CX + (c.x - c.y) * k - cam.x) * f;
  cam.y += (CY - 14 + ((c.x + c.y) / 2) * k - cam.y) * f;
  cam.vx = cam.vy = 0;
  return true;
}

// 漂移车：自动路线、胎痕、尾灯拖影

// 路口漂移：路线、车身侧滑、轮胎烟、胎痕、尾灯拖影
const drift = { on: false, d: 0, v: 0, x: 0, y: 0, a: 0, slip: 0, c: COUPES[0], path: null, trail: [], auto: 0 };

const skid = canvas(WW, WH);

function makePath() {
  const pts = [],
    add = (x, y, s) => pts.push({ x, y, s });
  const bez = (a, b, c, d, s0, s1) => {
    for (let i = 1; i <= 40; i++) {
      const t = i / 40,
        u = 1 - t,
        k = (j) => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j];
      add(k(0), k(1), s0 + (s1 - s0) * t * t * (3 - 2 * t));
    }
  };
  const r = 48,
    turns = 1 + (Math.random() < 0.5);
  for (let x = -600; x <= -118; x += 6) add(x, 0, 0);
  bez([-118, 0], [-62, 6], [-44, -r], [0, -r], 0, 1);
  for (let k = 1; k <= 90 * turns + 22; k++) {
    const t = -Math.PI / 2 + (k / 90) * Math.PI * 2;
    add(Math.cos(t) * r, Math.sin(t) * r, 1);
  }
  const e = pts.at(-1);
  bez([e.x, e.y], [r, 45], [0, 62], [0, 120], 1, 0);
  for (let y = 126; y < 620; y += 6) add(0, y, 0);
  // 随机换个方向进场
  const sx = pick([1, -1]),
    sy = pick([1, -1]),
    sw = Math.random() < 0.5;
  let d = 0,
    p = null;
  for (const q of pts) {
    let x = q.x * sx,
      y = q.y * sy;
    if (sw) [x, y] = [y, x];
    q.x = x;
    q.y = y;
    if (p) d += Math.hypot(x - p.x, y - p.y);
    q.d = d;
    p = q;
  }
  pts.turn = sx * sy * (sw ? -1 : 1);
  return pts;
}

function startDrift() {
  Object.assign(drift, { on: true, d: 0, v: 230, i: 0, slip: 0, path: makePath(), c: pick(COUPES), trail: [] });
}

function requestDrift() {
  if (drift.on || rush.on || sig.phase === 'drift') return;
  forceSignal('auto');
  drift.want = true;
  if (sig.phase === 'x' || sig.phase === 'y') setPhase('clear');
  if (sig.phase === 'clear') sig.next = 'drift';
  if (sig.phase === 'walk') sig.t = Math.max(sig.t, 9); // 让行人灯提前闪烁收尾
}

// 沿预先算好的路线自动漂移
function followPath(dt) {
  const D = drift;
  const P0 = D.path;
  while (D.i < P0.length - 2 && P0[D.i + 1].d < D.d) D.i++;
  const p = P0[D.i],
    q = P0[D.i + 1],
    k = clamp((D.d - p.d) / (q.d - p.d), 0, 1);
  D.x = p.x + (q.x - p.x) * k;
  D.y = p.y + (q.y - p.y) * k;
  D.slip = p.s;
  const look = P0[Math.min(P0.length - 1, D.i + 3)],
    back = P0[Math.max(0, D.i - 2)],
    h = Math.atan2(look.y - back.y, look.x - back.x);
  D.a = h + P0.turn * p.s * 0.82; // 车头朝弯心，车尾甩出去
  const want = p.s > 0.05 ? 118 : D.i < P0.length / 2 ? 230 : 270;
  D.v += clamp(want - D.v, -330 * dt, 130 * dt);
  D.d += D.v * dt;
  D.brake = true;
  if (p.s < 0.4 && D.i > P0.length / 2 && D.v < 220) flame(dt);
  if (D.i >= P0.length - 2) {
    D.on = false;
    D.want = false;
    D.trail = [];
  }
}

function markSkid([a, b], [x, y]) {
  skid.fillStyle = 'rgba(8,5,18,.5)';
  const n = Math.ceil(Math.hypot(x - a, y - b));
  for (let i = 0; i < n; i++) {
    const u = a + ((x - a) * i) / n,
      v = b + ((y - b) * i) / n;
    skid.fillRect(Math.round(u - v + CX), Math.round((u + v) / 2 + CY), 2, 1);
  }
}

function wheelSmoke(x, y, C, S, dt, wet) {
  if (Math.random() < dt * 60)
    puff(x + rnd(-2, 2), y + rnd(-2, 2), 1, {
      vx: -C * 14 + rnd(-10, 10),
      vy: -S * 14 + rnd(-10, 10),
      g: rnd(7, 12),
      life: rnd(1.1, 2.1),
      a: 0.42 - wet * 0.1,
      c: Math.random() < 0.3 ? drift.c.n : wet > 0.5 ? '#bcd4ff' : '#d8d0ee',
    });
  if (wet > 0.3 && Math.random() < dt * 90 * wet)
    puff(x, y, 2, {
      r: 0.5,
      g: 0,
      life: 0.45,
      vx: -C * 40 + rnd(-30, 30),
      vy: -S * 40 + rnd(-30, 30),
      vz: rnd(20, 50),
      fall: 130,
      c: '#dff0ff',
      a: 0.8,
    });
}

// 尾灯拖影、胎痕和轮胎烟。自动漂移和自己开都用这一套
function driftEffects(dt, wet) {
  const D = drift,
    C = Math.cos(D.a),
    S = Math.sin(D.a);
  D.trail.unshift([-1, 1].map((m) => [D.x - C * 15 - S * 5 * m, D.y - S * 15 + C * 5 * m]));
  if (D.trail.length > 26) D.trail.pop();
  if (D.slip > 0.25)
    for (const m of [-1, 1]) {
      const x = D.x - C * 9 - S * 6 * m,
        y = D.y - S * 9 + C * 6 * m;
      if (D.w?.[m]) markSkid(D.w[m], [x, y]);
      (D.w ||= {})[m] = [x, y];
      wheelSmoke(x, y, C, S, dt, wet);
    }
  else D.w = null;
}

function fadeSkids(dt) {
  const D = drift;
  D.fade = (D.fade || 0) + dt; // 胎痕慢慢淡掉
  if (D.fade > 1.5) {
    D.fade = 0;
    skid.globalCompositeOperation = 'destination-out';
    skid.fillStyle = 'rgba(0,0,0,.035)';
    skid.fillRect(0, 0, WW, WH);
    skid.globalCompositeOperation = 'source-over';
  }
}

function stepDrift(dt, wet) {
  if (rush.on) stepRush(dt, wet);
  else {
    stepRush(dt, wet);
    if (drift.on && !game.on) followPath(dt);
    if (drift.on) driftEffects(dt, wet);
  }
  stepPuffs(dt);
  if (game.map === 'city') emitSteam(dt);
  fadeSkids(dt);
}

function drawTrail(g, ox, oy, trail = drift.trail) {
  // 尾灯拖影
  trail.forEach((t, i, A) => {
    if (!i) return;
    g.globalAlpha = 0.75 * (1 - i / A.length);
    g.fillStyle = '#ff2f4a';
    t.forEach(([x, y], m) => {
      const [a, b] = A[i - 1][m],
        n = Math.ceil(Math.hypot(x - a, y - b));
      for (let k = 0; k < n; k++) {
        const u = a + ((x - a) * k) / n,
          v = b + ((y - b) * k) / n;
        g.fillRect(Math.round(u - v) + ox, Math.round((u + v) / 2) + oy - 4, 1, i < 9 ? 2 : 1);
      }
    });
  });
  g.globalAlpha = 1;
}

// 首都高驾驶：车流、贴身超车、检查点、镜头

const hw = { t: 0, off: 13, v: 0, yaw: 0, lat: 0, cars: [], cp: CP, sec: null, tun: 0, scrape: 0 };

function pickCar() {
  const r = Math.random(),
    t = r < 0.22 ? 'coupe' : r < 0.4 ? 'taxi' : r < 0.62 ? 'sedan' : r < 0.8 ? 'van' : r < 0.93 ? 'truck' : 'bus';
  return {
    k: t,
    c: { coupe: pick(COUPES), taxi: pick(TAXIS), sedan: pick(SEDANS), van: pick(VANS), truck: TRUCK, bus: BUS }[t],
    len: CARLEN[t],
  };
}

function spawnTraffic(t) {
  if (heat.block && Math.abs(t - heat.block.t) < 260) return; // 路障附近不放车
  const lane = rnd(4) | 0,
    near = hw.cars.filter((c) => Math.abs(c.t - t) < 85);
  if (near.length > 1 || near.some((c) => c.lane === lane)) return; // 永远留出能钻过去的空当
  hw.cars.push({
    ...pickCar(),
    t,
    lane,
    off: LANES[lane],
    v0: rnd(95, 145) - lane * 5,
    v: 120,
    turn: 0,
    hit: 0,
    wait: rnd(2, 9),
  });
}

function resetHw() {
  Object.assign(hw, { t: 200, off: 13, v: 90, yaw: 0, lat: 0, cars: [], cp: 200 + CP, sec: null, tun: 0, scrape: 0 });
  for (let t = 480; t < 1100; t += 75) spawnTraffic(t);
  const [x, y] = pos(hw.t, hw.off);
  Object.assign(game, {
    state: 'ready',
    x,
    y,
    a: headAt(hw.t),
    vx: 0,
    vy: 0,
    score: 0,
    time: 25,
    n: 0,
    combo: 0,
    hold: 0,
    calm: 0,
    steer: 0,
    shake: 0,
    pops: [],
    dist: 0,
  });
  Object.assign(drift, { on: true, x, y, a: game.a, v: 0, slip: 0, trail: [], w: null, brake: false });
  resetHeat();
  game.busted = false;
  setCar(game.car);
  puffs.length = 0;
  hw.duel = null;
  if (hw.foe) startDuel();
  camHw(1);
}

function spark(n, side) {
  const C = Math.cos(game.a),
    S = Math.sin(game.a);
  while (n--)
    puff(game.x - S * 7 * side, game.y + C * 7 * side, 4, {
      r: 0.5,
      g: 0,
      life: rnd(0.2, 0.5),
      vx: C * hw.v * 0.5 + rnd(-50, 50),
      vy: S * hw.v * 0.5 + rnd(-50, 50),
      vz: rnd(15, 55),
      fall: 160,
      c: pick(['#ffd23f', '#ff7a2f', '#fff']),
      a: 1,
    });
}

function crashHw(k) {
  game.shake = k;
  if (game.combo > 30) pop('MISS', '#ff4f6a');
  game.combo = 0;
  game.hold = 0;
  sound.thud();
}

// 油门、转向和位移。L 是道路参数 t 与实际长度的换算
function hwMove(i, dt, wet, L) {
  const q = game,
    H = hw;
  q.steer += (i.s - q.steer) * Math.min(1, dt * 18);
  const top = 262 + (multi() - 1) * 12,
    curve = ddX(H.t) / L ** 3;
  if (q.state === 'ready') H.v = 90;
  else if (i.r) H.v = Math.max(q.state === 'over' ? 0 : 40, H.v - 260 * dt);
  else if (i.g) H.v += (top - H.v) * (H.v > top ? 1 : 0.85) * dt;
  else H.v *= Math.exp(-0.3 * dt);
  if (i.h) H.v -= H.v * 0.16 * dt;
  H.yaw += (q.steer * (i.h ? 0.78 : 0.4) - H.yaw) * (1 - Math.exp(-dt * (i.h ? 8 : 12)));
  const want = H.v * Math.sin(H.yaw) * (i.h ? 0.8 : 1);
  H.lat += (want - H.lat) * (1 - Math.exp(-dt * (i.h ? 7 : 14) * (1 - wet * 0.3)));
  H.off += (H.lat - curve * H.v * H.v * 0.34) * dt; // 弯道会把车往外甩
  H.t += (H.v * Math.cos(H.yaw) * dt) / L;
}

// 擦到或撞上护栏
function hwRails(dt) {
  const H = hw;
  if (Math.abs(H.off) > 50) {
    const s = Math.sign(H.off);
    if (H.lat * s > 62 && !H.scrape) {
      crashHw(0.6);
      H.v *= 0.8;
    }
    H.off = 50 * s;
    H.lat = Math.min(0, H.lat * s) * s;
    H.v -= Math.max(0, H.v - 130) * 1.1 * dt;
    H.scrape = 0.3;
    if (Math.random() < dt * 50) spark(2, s);
  } else H.scrape = Math.max(0, H.scrape - dt);
}

// 一辆普通车：跟车、变道
function stepTrafficCar(c, dt, L) {
  const H = hw;
  const d = c.t - H.t;
  let v = c.v0;
  for (const o of H.cars)
    if (o !== c && Math.abs(o.off - c.off) < 16 && o.t > c.t && o.t - c.t < 75) v = Math.min(v, o.v * 0.97);
  c.v += clamp(v - c.v, -140 * dt, 60 * dt);
  c.t += (c.v * dt) / L;
  c.hit = Math.max(0, c.hit - dt);
  if ((c.wait -= dt) < 0) {
    c.wait = rnd(3, 9);
    const l = clamp(c.lane + pick([-1, 1]), 0, 3);
    if (
      l !== c.lane &&
      c.k !== 'bus' &&
      !(d > -40 && d < 200) &&
      !H.cars.some((o) => o !== c && Math.abs(LANES[l] - o.off) < 20 && Math.abs(o.t - c.t) < 85)
    ) {
      c.lane = l;
    }
  }
  const m = LANES[c.lane] - c.off;
  c.turn = Math.abs(m) > 2 ? Math.sign(m) : 0;
  c.off += clamp(m, -20 * dt, 20 * dt);
  return d;
}

// 玩家撞上普通车。d 前后距离，e 左右距离
function hitTraffic(c, d, e, reach, L) {
  const H = hw;
  c.hit = 1.2;
  crashHw(1);
  spark(16, Math.sign(e) || 1);
  if (Math.abs(e) < 9) {
    if (d > 0) {
      H.v = Math.min(H.v, c.v * 0.7);
      c.v += 70;
      H.t = Math.min(H.t, c.t - reach / L);
    } else {
      H.v += 30;
      c.v *= 0.6;
    }
  } else {
    H.v *= 0.8;
    H.lat = -Math.sign(e) * 60;
    H.off -= Math.sign(e) * 3;
  }
  c.near = 1;
}

function closePass(c, e) {
  const q = game;
  c.near = 1;
  q.combo += 60 + (24 - Math.abs(e)) * 6;
  q.hold += 0.8;
  q.calm = 0;
  pop('CLOSE', '#3fe0ff');
  sound.whoosh();
}

function stepTraffic(dt, L) {
  const q = game,
    H = hw;
  for (const c of H.cars) {
    const d = stepTrafficCar(c, dt, L),
      e = c.off - H.off,
      reach = ((c.len + 30) / 2) * 0.93;
    if (q.state !== 'over' && !c.hit && Math.abs(d * L) < reach && Math.abs(e) < 13.5) hitTraffic(c, d, e, reach, L);
    if (d < 0 && c.d0 > 0 && !c.near && q.state === 'play' && Math.abs(e) < 24 && H.v - c.v > 40) closePass(c, e);
    c.d0 = d;
  }
}

function recycleTraffic(dt) {
  const H = hw;
  H.cars = H.cars.filter((c) => c.t > H.t - 420 && c.t < H.t + 1500);
  if (H.cars.length < Math.min(17, 10 + game.n * 0.7) && Math.random() < dt * 9) spawnTraffic(H.t + rnd(620, 1000));
}

function passCheckpoint() {
  const q = game,
    { x, y } = q;
  const add = Math.max(6.5, 10 - q.n * 0.3);
  q.n++;
  q.time = Math.min(60, q.time + add);
  hw.cp += CP;
  pop('+' + Math.round(add) + 'S', '#ffd23f');
  sound.ding(2);
  for (let k = 0; k < 20; k++)
    puff(x + rnd(-30, 30), y + rnd(-30, 30), 20, {
      r: 0.6,
      g: 0,
      life: rnd(0.5, 1),
      vx: q.vx * 0.7 + rnd(-60, 60),
      vy: q.vy * 0.7 + rnd(-60, 60),
      vz: rnd(10, 50),
      fall: 100,
      c: pick(NEON),
      a: 1,
    });
}

function hwScoring(dt, slip, drifting) {
  const q = game,
    H = hw;
  q.time -= dt;
  q.dist += H.v * dt;
  q.score += H.v * dt * (heat.on ? 0.2 : 0.1);
  if (drifting) {
    q.combo += H.v * slip * dt * 0.55;
    q.hold += dt * 0.45;
    q.calm = 0;
  } else if (q.combo && (q.calm += dt) > 2.4) bank();
  if (H.t > H.cp) passCheckpoint();
  if (q.time <= 0) timeUp();
}

function stepHw(dt, wet) {
  const q = game,
    H = hw,
    i = beginStep(dt),
    L = Math.hypot(1, dX(H.t));
  if (q.state !== 'play') Object.assign(i, { r: q.state === 'over', h: 0 });
  hwMove(i, dt, wet, L);
  hwRails(dt);
  stepTraffic(dt, L);
  if (hw.duel) stepDuel(dt, L);
  else stepCops(dt, L);
  recycleTraffic(dt);

  const [x, y] = pos(H.t, H.off),
    th = headAt(H.t),
    slip = Math.abs(H.yaw),
    drifting = i.h && slip > 0.4 && H.v > 120;
  Object.assign(q, { x, y, a: th + H.yaw * 1.2, vx: Math.cos(th) * H.v, vy: Math.sin(th) * H.v });
  if (q.state === 'play') hwScoring(dt, slip, drifting);

  const s = secAt(H.t);
  if (s !== H.sec && q.state !== 'ready') {
    H.sec = s;
    if (!hw.duel) toast(s.n);
  }
  H.tun += ((s.k === 'tunnel') - H.tun) * Math.min(1, dt * 5);
  Object.assign(drift, {
    x,
    y,
    a: q.a,
    v: H.v,
    slip: drifting ? Math.min(1, slip * 1.3) : 0,
    brake: !!(i.h || i.r),
  });
}

function camHw(dt) {
  const lead = Math.min(150, view.w * 0.24) * (0.45 + hw.v / 420),
    [x, y] = pos(hw.t + lead, hw.off * 0.35),
    f = 1 - Math.exp(-dt * 7);
  if (dt === 1) {
    cam.x = x - y;
    cam.y = (x + y) / 2;
  }
  // 跟随时先补上车速带来的位移，避免高速时镜头落后
  cam.x += (game.vx - game.vy) * dt * (dt < 1) + (x - y - cam.x) * f;
  cam.y += ((game.vx + game.vy) / 2) * dt * (dt < 1) + ((x + y) / 2 - cam.y) * f;
  if (game.shake) {
    cam.x += rnd(-4, 4) * game.shake;
    cam.y += rnd(-4, 4) * game.shake;
  }
}

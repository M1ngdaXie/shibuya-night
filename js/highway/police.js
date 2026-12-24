// 警车追逐：追击、夹击、路障、被捕

// 警车追逐：追击、夹击、路障、被捕
const heat = {
  lv: 0,
  on: false,
  cd: 0,
  cops: [],
  left: 0,
  bust: 0,
  far: 0,
  down: 0,
  block: null,
  blockT: 0,
  spawnT: 0,
};

const COP = { a: '#f4f4fb', b: '#17162a' };

function resetHeat() {
  Object.assign(heat, {
    lv: 0,
    on: false,
    cd: 3,
    cops: [],
    left: 0,
    bust: 0,
    far: 0,
    down: 0,
    block: null,
    blockT: 0,
    spawnT: 0,
  });
}

function startChase() {
  const h = heat;
  h.lv = Math.min(5, h.lv + 1);
  h.on = true;
  h.left = h.lv + 1;
  h.far = 0;
  h.spawnT = 0;
  h.blockT = 7;
  toast(h.lv === 1 ? '警车来了，别减速！' : `通缉升级，${h.left} 辆警车`, 'cop');
}

function endChase() {
  const h = heat,
    v = 500 * h.lv;
  h.on = false;
  h.cd = 10;
  h.cops = h.cops.filter((c) => c.dead);
  h.bust = 0;
  game.score += v;
  game.time = Math.min(60, game.time + 3);
  pop('+' + v, '#ffd23f');
  toast('甩掉了！加 3 秒');
  sound.ding(4);
}

const blocked = (b, off, m = 19) => b && LANES.some((l, i) => !b.gap.includes(i) && Math.abs(l - off) < m);

function wreck(c, credit) {
  if (c.dead) return;
  c.dead = 1;
  c.spin = pick([-1, 1]) * rnd(7, 11);
  heat.down += credit;
  const [x, y] = pos(c.t, c.off);
  for (let i = 0; i < 26; i++)
    puff(x, y, 5, {
      r: 0.6,
      g: 0,
      life: rnd(0.3, 0.8),
      vx: game.vx * 0.6 + rnd(-80, 80),
      vy: game.vy * 0.6 + rnd(-80, 80),
      vz: rnd(20, 80),
      fall: 160,
      c: pick(['#ffd23f', '#ff7a2f', '#fff', '#ff3b4e']),
      a: 1,
    });
  if (credit) {
    const v = 300 * multi();
    game.score += v;
    game.time = Math.min(60, game.time + 1);
    game.hold += 0.8;
    game.calm = 0;
    pop('DOWN +' + v, '#ff9a3f');
    game.shake = Math.max(game.shake, 0.4);
    sound.thud();
  }
}

function spawnCop() {
  const h = heat,
    H = hw;
  h.left--;
  h.spawnT = 2.2;
  h.cops.push({
    t: H.t - 330,
    off: pick(LANES),
    v: H.v + 40,
    lat: 0,
    side: h.cops.length & 1 ? 1 : -1,
    ram: rnd(1, 2.5),
    stun: 0,
    a: 0,
    push: 0,
  });
}

// 前方路障：2 星留两条车道，3 星起只留一条
function placeBlock() {
  const h = heat,
    H = hw;
  const i = rnd(h.lv > 2 ? 4 : 3) | 0,
    gap = h.lv > 2 ? [i] : [i, i + 1];
  h.block = { t: H.t + 1000, gap };
  H.cars = H.cars.filter((c) => c.t < H.t + 560);
  for (const c of H.cars) if (c.t > H.t + 150) c.lane = pick(gap);
  toast('前方路障，走绿色箭头', 'cop');
}

// 决定何时增援、何时设路障、何时算甩掉
function directChase(dt) {
  const h = heat,
    H = hw,
    alive = h.cops.filter((c) => !c.dead);
  if (h.left && alive.length < Math.min(3, h.lv) && (h.spawnT -= dt) < 0) spawnCop();
  if (!h.left && !alive.length) endChase();
  else if (alive.length && alive.every((c) => c.t < H.t - 300)) {
    if ((h.far += dt) > 2.5) endChase();
  } else h.far = 0;
  if (h.on && h.lv >= 2 && !h.block && (h.blockT -= dt) < 0 && Math.abs(H.cp - H.t - 1000) > 220) placeBlock();
}

// 玩家经过路障
function stepBlock() {
  const h = heat,
    H = hw,
    q = game,
    b = h.block;
  if (!b) return;
  const d = b.t - H.t;
  if (!b.done && d < 8) {
    b.done = 1;
    if (q.state !== 'over') {
      if (blocked(b, H.off)) {
        b.hit = 1;
        crashHw(1);
        H.v *= 0.3;
        spark(26, 1);
      } else {
        q.combo += 250;
        q.hold += 1.6;
        q.calm = 0;
        pop('NICE', '#4dffb8');
        sound.whoosh();
      }
    }
  }
  if (d < -500) {
    h.block = null;
    h.blockT = rnd(9, 13);
  }
}

// 报废的警车打着转滑行、冒烟
function stepWreck(c, dt, L) {
  c.v *= Math.exp(-1.6 * dt);
  c.t += (c.v * dt) / L;
  c.spin *= Math.exp(-1.2 * dt);
  c.a += c.spin * dt;
  c.off = clamp(c.off + c.lat * dt, -50, 50);
  c.lat *= Math.exp(-3 * dt);
  if (Math.random() < dt * 12) {
    const [x, y] = pos(c.t, c.off);
    puff(x, y, 6, { r: 2, g: 5, life: 1.3, a: 0.4, c: '#6a6480', vz: 14 });
  }
}

function copSpeed(c, d, dt) {
  const H = hw,
    cap = 282 + heat.lv * 8; // 警车极速有限，倍率高就能跑掉
  c.stun = Math.max(0, c.stun - dt);
  c.ram -= dt;
  let v = d < -20 ? H.v + 28 + Math.min(70, -d * 0.22) : d > 14 ? H.v - 45 : H.v;
  if (game.state === 'over') v = H.v * 0.9;
  v = Math.min(v, cap);
  c.v += clamp(v - c.v, -240 * dt, 130 * dt);
}

// 想去的横向位置：先咬住车尾，再贴到侧面，途中躲开车流
function copTarget(c, d, dt, L) {
  const h = heat,
    H = hw,
    b = h.block;
  let want = d < -70 ? H.off : clamp(H.off + c.side * 25, -46, 46);
  if (Math.abs(want - H.off) < 17) {
    c.side *= -1;
    want = clamp(H.off + c.side * 25, -46, 46);
  }
  if (d > -20 && d < 20 && c.ram < 0) {
    want = H.off;
    if (c.ram < -0.45) c.ram = rnd(1.6, 3);
  }
  for (const o of h.cops)
    if (o !== c && !o.dead && Math.abs(o.t - c.t) < 36 && Math.abs(o.off - c.off) < 20)
      want += Math.sign(c.off - o.off || c.side) * 14;
  const look = 120 + h.lv * 16;
  for (const o of H.cars) {
    const g = o.t - c.t;
    if (g > -20 && g < look && Math.abs(o.off - want) < 19) {
      const l = o.off - 24,
        r = o.off + 24;
      want = r > 50 || (l > -50 && Math.abs(l - c.off) < Math.abs(r - c.off)) ? l : r;
    }
  }
  // 前面有车挡着就点刹，等级越高反应越快
  for (const o of H.cars) {
    const g = (o.t - c.t) * L;
    if (g > 0 && g < 58 + h.lv * 9 && Math.abs(o.off - c.off) < 15)
      c.v += (Math.min(c.v, o.v + 25) - c.v) * Math.min(1, dt * (3.2 + h.lv * 0.9));
  }
  if (b && b.t > c.t && b.t - c.t < 330) want = LANES[b.gap[0]];
  return want;
}

function copMove(c, want, dt, L) {
  if (c.stun) c.lat *= Math.exp(-1.5 * dt);
  else c.lat += (clamp((want - c.off) * 5, -95, 95) - c.lat) * Math.min(1, dt * 8);
  c.off += c.lat * dt;
  c.t += (c.v * dt) / L;
  c.a = clamp(c.lat / 260, -0.4, 0.4);
}

// 与玩家接触：侧面互相挤，后面顶一下，都不算撞车
function copContact(c, d, e, dt, L) {
  const h = heat,
    H = hw,
    q = game;
  const s = Math.sign(e) || 1;
  if (Math.abs(d * L) > 22) {
    if (d < 0) {
      c.v = Math.min(c.v, H.v - 25);
      H.v += 12 * dt * 10;
    } else {
      H.v = Math.min(H.v, c.v);
      c.v += 60 * dt * 10;
    }
  } else if (!c.push) {
    const mine = H.lat * s,
      his = -c.lat * s;
    c.push = 0.35;
    spark(8, s);
    q.shake = Math.max(q.shake, 0.35);
    sound.thud();
    if (mine > 45 && mine >= his * 0.7) {
      c.lat = s * (120 + mine * 0.6);
      c.stun = 0.7;
      H.lat *= 0.3;
    } else {
      H.lat -= s * (70 + h.lv * 9);
      c.lat = s * 35;
      H.v *= 0.97;
    }
  }
  const gap = 15 - Math.abs(e);
  H.off = clamp(H.off - s * gap * 0.4, -50, 50);
  c.off += s * gap * 0.6;
}

// 警车自己撞上普通车或路障
function copHazards(c, L) {
  const H = hw,
    b = heat.block;
  for (const o of H.cars)
    if (Math.abs((o.t - c.t) * L) < ((o.len + 30) / 2) * 0.9 && Math.abs(o.off - c.off) < 13) {
      if (c.v - o.v < 60 && !c.stun) {
        c.v = Math.min(c.v, o.v - 10);
        continue;
      }
      o.hit = 1;
      o.v += 40;
      wreck(c, 1);
      break;
    }
  if (!c.dead && b && Math.abs(b.t - c.t) < 10 && blocked(b, c.off, 17)) {
    wreck(c, 1);
    b.hit = 1;
  }
}

// 处理一辆警车，返回它是否就在玩家身边
function stepCop(c, dt, L) {
  if (c.dead) {
    stepWreck(c, dt, L);
    return false;
  }
  const d = c.t - hw.t,
    e = c.off - hw.off;
  copSpeed(c, d, dt);
  copMove(c, copTarget(c, d, dt, L), dt, L);
  if (game.state !== 'over' && Math.abs(d * L) < 28 && Math.abs(e) < 15) copContact(c, d, e, dt, L);
  c.push = Math.max(0, c.push - dt);
  if (Math.abs(c.off) > 50) {
    const hard = c.stun && Math.abs(c.lat) > 60;
    c.off = 50 * Math.sign(c.off);
    if (hard) {
      wreck(c, 1);
      return false;
    }
    c.lat = 0;
  }
  if (d > -210) copHazards(c, L);
  return !c.dead && Math.abs(d) < 85;
}

function stepCops(dt, L) {
  const h = heat,
    q = game,
    play = q.state === 'play';
  if (play && !h.on && q.n >= 1 && (h.cd -= dt) < 0) startChase();
  if (h.on && play) directChase(dt);
  stepBlock();
  let near = false;
  for (const c of h.cops) if (stepCop(c, dt, L)) near = true;
  h.cops = h.cops.filter((c) => c.t > hw.t - 520);
  if (!play) return;
  h.bust = clamp(h.bust + (near && hw.v < 165 ? dt * 0.55 : -dt * 0.3), 0, 1);
  if (h.bust >= 1) {
    q.busted = true;
    bank();
    endRound();
  }
}

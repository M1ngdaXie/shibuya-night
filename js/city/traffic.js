// 路口车流

const lanes = [];

for (const ax of ['x', 'y'])
  for (const dir of [1, -1])
    for (const o of [21, 63]) {
      const off = ax === 'x' ? -dir * o : dir * o; // 日本靠左行驶
      lanes.push({ ax, dir, off, cars: [], wait: rnd(2) });
    }

function newCar(s) {
  const r = Math.random(),
    t = r < 0.46 ? 'coupe' : r < 0.62 ? 'taxi' : r < 0.76 ? 'sedan' : r < 0.88 ? 'van' : r < 0.94 ? 'truck' : 'bus';
  const c = { coupe: pick(COUPES), taxi: pick(TAXIS), sedan: pick(SEDANS), van: pick(VANS), truck: TRUCK, bus: BUS }[t];
  return {
    s,
    t,
    c,
    len: CARLEN[t],
    neon: t === 'truck' || (t === 'coupe' && Math.random() < 0.7) ? c.n : null,
    v: 62,
    vmax: t === 'coupe' ? rnd(68, 86) : rnd(54, 72),
    brake: 0,
  };
}

for (const l of lanes)
  for (let s = -R - 34 - rnd(14); s > -520; s -= rnd(50, 170)) {
    const c = newCar(s);
    c.v = 0;
    if (l.cars.length) s = c.s = Math.min(c.s, l.cars.at(-1).s - l.cars.at(-1).len - 8);
    l.cars.push(c);
  }

function stepCars(dt, wet) {
  for (const l of lanes) {
    const stop = game.on ? -ARENA - 18 : -R - 35,
      green = sig.phase === l.ax;
    let ahead = Infinity;
    for (const c of l.cars) {
      let d = ahead - c.s;
      const red = stop - c.s;
      if (!green && red > -1 && (red > (c.v * c.v) / 260 || c.v < 5)) d = Math.min(d, red);
      const want = Math.min(c.vmax * (1 - wet * 0.15), Math.sqrt(Math.max(0, d - 0.5) * 2 * 75));
      const dv = want - c.v;
      c.brake = dv < -2 || c.v < 2 ? 0.25 : Math.max(0, c.brake - dt);
      c.v += clamp(dv, -260 * dt, 42 * dt);
      c.s += Math.max(0, c.v) * dt;
      ahead = c.s - c.len - 7;
    }
    if (l.cars.length && l.cars[0].s - l.cars[0].len > 600) l.cars.shift();
    l.wait -= dt;
    const last = l.cars.at(-1);
    if (l.wait < 0 && (!last || last.s - last.len > -560)) {
      l.cars.push(newCar(-580));
      l.wait = rnd(1.2, 4.5);
    }
  }
}

function carBox(l, c) {
  const a = Math.round(l.dir > 0 ? c.s - c.len : -c.s),
    e = a + c.len,
    w = c.len > 40 ? 8 : 7;
  return l.ax === 'x' ? { x0: a, x1: e, y0: l.off - w, y1: l.off + w } : { y0: a, y1: e, x0: l.off - w, x1: l.off + w };
}

// 车头或车尾朝向镜头的那个面
const lightFace = (l) => (l.ax === 'x' ? 'r' : 'l');

const angleOf = (l) => (l.ax === 'x' ? (l.dir > 0 ? 0 : Math.PI) : (l.dir * Math.PI) / 2);

const midOf = (l, c) => {
  const m = l.dir * (c.s - c.len / 2);
  return l.ax === 'x' ? [m, l.off] : [l.off, m];
};

function drawCar(l, c, ox, oy) {
  const [x, y] = midOf(l, c);
  drawCarAt(P.g, c.t, c.c, c.brake > 0, x, y, angleOf(l), ox, oy);
}

// 车灯打在湿地面上的长条反光
function carReflect(l, c) {
  const b = carBox(l, c),
    f = lightFace(l),
    w = c.len > 40 ? 16 : 14,
    col = l.dir > 0 ? '#ffeeb0' : c.brake ? '#ff2f4a' : '#8a1a38';
  for (const [h, a] of [
    [8, 0.7],
    [18, 0.45],
    [30, 0.25],
  ]) {
    P.g.globalAlpha = a;
    face(b, f, 1, 2, 3, h, col);
    face(b, f, w - 4, 2, 3, h, col);
  }
  P.g.globalAlpha = 1;
}

function carGlow(g, l, c, ox, oy) {
  if (c.neon) {
    const [x, y] = midOf(l, c);
    neonAt(g, c.neon, x, y, ox, oy, 0.75);
  }
  const d = l.dir,
    hx = l.ax === 'x' ? d * (c.s + 13) : l.off,
    hy = l.ax === 'x' ? l.off : d * (c.s + 13);
  g.globalAlpha = 0.55;
  g.drawImage(beam, (hx - hy + ox - 26) | 0, ((hx + hy) / 2 + oy - 14) | 0);
  if (c.brake) {
    const tx = l.ax === 'x' ? d * (c.s - c.len) : l.off,
      ty = l.ax === 'x' ? l.off : d * (c.s - c.len);
    g.globalAlpha = 0.5;
    g.drawImage(tail, (tx - ty + ox - 13) | 0, ((tx + ty) / 2 + oy - 10) | 0);
  }
  g.globalAlpha = 1;
}

const beam = mkGlow(52, 28, '#ffe6a0'),
  tail = mkGlow(26, 20, '#ff2f4a');

// 电影镜头：贴着地面的透视摄影机。墙面用街景的真实立面，车是体素光线投射，人是立牌
// 世界坐标和街景一样；镜头朝 yaw 看，右手边是 +90°
const lens = { w: 320, h: 134, g: null, x: 0, y: 0, z: 5, yaw: Math.PI, f: 230, hz: 70, roll: 0 };
const swCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  return g;
};

// ---------- 立面：把等距画好的楼拆成一张张平面贴图 ----------
let walls = null;
function buildWalls() {
  if (walls) return;
  walls = [];
  const all = [...blds.map((b) => [b, () => drawBuilding(b)]), [HERO, drawHero]],
    // drawBuilding 会顺手登记光晕和闪烁招牌，拆贴图时不该再登记一遍
    keep = [glows.length, flickers.length, beacons.length, STEAM.length];
  for (const [b, draw] of all) {
    const lx = b.x1 - b.x0,
      ly = b.y1 - b.y0,
      t = swCanvas(lx + ly + 60, b.h + ((lx + ly) >> 1) + 60),
      ox = 30 + b.y1 - b.x0,
      oy = b.h + 30 - ((b.x0 + b.y0) >> 1);
    use(t, ox, oy);
    draw();
    const unfold = (side, n) => {
      const w = swCanvas(n, b.h);
      for (let i = 0; i < n; i++) {
        const x = side === 'l' ? b.x0 + i : b.x1,
          y = side === 'l' ? b.y1 : b.y1 - i;
        w.drawImage(t.canvas, x - y + ox, Math.floor((x + y) / 2) + oy - b.h, 1, b.h, i, 0, 1, b.h);
      }
      return w;
    };
    const L = unfold('l', lx),
      Q = unfold('r', ly),
      z = zoneOf(b.x0, b.y0);
    if (b === HERO) Object.assign(walls, { heroL: L, heroR: Q });
    // 背面没画过，借对面的用
    walls.push(
      { ax: 'x', at: b.y1, a: b.x0, b: b.x1, h: b.h, t: L, z },
      { ax: 'x', at: b.y0, a: b.x0, b: b.x1, h: b.h, t: L, z, flip: 1 },
      { ax: 'y', at: b.x1, a: b.y0, b: b.y1, h: b.h, t: Q, z, flip: 1 },
      { ax: 'y', at: b.x0, a: b.y0, b: b.y1, h: b.h, t: Q, z },
    );
  }
  glows.length = keep[0];
  flickers.length = keep[1];
  beacons.length = keep[2];
  STEAM.length = keep[3];
}

// ---------- 车：先把公式车身填进格子，再逐像素投射 ----------
const VX = 3; // 每个单位切成几格
const grids = new Map();
function carGrid(t, c) {
  const id = t + c.a + c.b;
  if (grids.has(id)) return grids.get(id);
  const L = CARLEN[t],
    W = t === 'bus' || t === 'truck' ? 16 : 14,
    H = CARTOP[t] + 1,
    nx = L * VX,
    ny = W * VX,
    nz = H * VX,
    d = new Uint8Array(nx * ny * nz),
    pal = [null],
    look = new Map();
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const m = voxel(t, c, true, (i + 0.5) / VX - L / 2, (j + 0.5) / VX - W / 2, (k + 0.5) / VX);
        if (!m) continue;
        if (!look.has(m)) {
          const lamp = m[0] === '!',
            r = rgb(lamp ? m.slice(1) : m);
          look.set(m, pal.length);
          pal.push({
            r: r[0],
            g: r[1],
            b: r[2],
            lamp,
            glass: m === GLASS || m === GLINT,
            paint: m === c.a || m === c.b,
          });
        }
        d[(k * ny + j) * nx + i] = look.get(m);
      }
  const o = { L, W, H, nx, ny, nz, d, pal };
  grids.set(id, o);
  return o;
}
let carBuf = null;
// 返回画面上的范围和一张贴图；看不见就返回 null
function castCar(car) {
  const G3 = carGrid(car.t || 'coupe', car.c),
    { w, h, f, hz } = lens,
    cy = Math.cos(lens.yaw),
    sy = Math.sin(lens.yaw),
    C = Math.cos(car.a),
    S = Math.sin(car.a);
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9,
    near = false,
    seen = false;
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      for (const z of [0, G3.H]) {
        const u = (a * G3.L) / 2,
          v = (b * G3.W) / 2,
          dx = car.x + u * C - v * S - lens.x,
          dy = car.y + u * S + v * C - lens.y,
          d = dx * cy + dy * sy;
        if (d < 1.2) {
          near = true;
          continue;
        }
        seen = true;
        const s = w / 2 + (f * (-dx * sy + dy * cy)) / d,
          q = hz + (f * (lens.z - z)) / d;
        x0 = Math.min(x0, s);
        x1 = Math.max(x1, s);
        y0 = Math.min(y0, q);
        y1 = Math.max(y1, q);
      }
  if (!seen) return null;
  if (near) ((x0 = 0), (x1 = w), (y0 = 0), (y1 = h));
  x0 = Math.max(0, Math.floor(x0));
  y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(w, Math.ceil(x1));
  y1 = Math.min(h, Math.ceil(y1));
  const bw = x1 - x0,
    bh = y1 - y0;
  if (bw < 1 || bh < 1) return null;
  if (!carBuf || carBuf.canvas.width < w || carBuf.canvas.height < h) carBuf = swCanvas(w, h);
  const im = carBuf.createImageData(bw, bh),
    out = im.data,
    // 镜头在车身坐标里的位置
    ex = lens.x - car.x,
    ey = lens.y - car.y,
    eu = (ex * C + ey * S + G3.L / 2) * VX,
    ev = (-ex * S + ey * C + G3.W / 2) * VX,
    ez = (lens.z - (car.lift || 0)) * VX,
    { nx, ny, nz, d: D, pal } = G3,
    slide = (car.x + car.y) * 0.11;
  for (let py = 0; py < bh; py++) {
    const rz = (hz - (py + y0 + 0.5)) / f;
    for (let px = 0; px < bw; px++) {
      const l = (px + x0 + 0.5 - w / 2) / f,
        wx = cy - sy * l,
        wy = sy + cy * l,
        ru = wx * C + wy * S,
        rv = -wx * S + wy * C;
      // 进出格子的距离
      let t0 = 0.4 * VX,
        t1 = 1e9,
        ax = 0;
      for (let k = 0; k < 3; k++) {
        const o = k === 0 ? eu : k === 1 ? ev : ez,
          r = k === 0 ? ru : k === 1 ? rv : rz,
          n = k === 0 ? nx : k === 1 ? ny : nz;
        if (Math.abs(r) < 1e-6) {
          if (o < 0 || o >= n) t1 = -1;
          continue;
        }
        const a = (r > 0 ? -o : n - o) / r,
          b = (r > 0 ? n - o : -o) / r;
        if (a > t0) ((t0 = a), (ax = k));
        if (b < t1) t1 = b;
      }
      if (t0 >= t1) continue;
      const e = t0 + 1e-4;
      let i = Math.floor(eu + ru * e),
        j = Math.floor(ev + rv * e),
        k = Math.floor(ez + rz * e);
      const si = ru > 0 ? 1 : -1,
        sj = rv > 0 ? 1 : -1,
        sk = rz > 0 ? 1 : -1,
        di = Math.abs(1 / ru),
        dj = Math.abs(1 / rv),
        dk = Math.abs(1 / rz);
      let ti = ((ru > 0 ? i + 1 : i) - eu) / ru,
        tj = ((rv > 0 ? j + 1 : j) - ev) / rv,
        tk = ((rz > 0 ? k + 1 : k) - ez) / rz;
      for (let n = 0; n < 260; n++) {
        if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) break;
        const m = D[(k * ny + j) * nx + i];
        if (m) {
          const p = pal[m],
            q = (py * bw + px) * 4;
          let r = p.r,
            g = p.g,
            b = p.b;
          if (!p.lamp) {
            // 顶面映夜空，侧面映两边的霓虹
            const nu = ax === 0 ? -si : 0,
              nv = ax === 1 ? -sj : 0,
              nX = nu * C - nv * S,
              nY = nu * S + nv * C,
              north = Math.max(0, -(nX + nY) * 0.7),
              south = Math.max(0, (nX + nY) * 0.7),
              kk = ax === 2 ? (sk < 0 ? 1.05 : 0.25) : 0.46 + north * 0.34 + south * 0.16;
            r = r * kk + north * 14 + (ax === 2 ? 4 : 0);
            g = g * kk + north * 14 + 5;
            b = b * kk + north * 22 + south * 12 + 9;
            if (p.glass || p.paint) {
              // 倒影条纹随着车移动滑过车身
              const s = noise(i * 0.07 + slide, (ax === 2 ? j * 0.16 : k * 0.3) + ax * 7 + slide * 0.4),
                a = p.glass ? 0.8 : 0.42;
              if (s > 0.6) {
                const v = s > 0.72 ? 1 : 0.5;
                r += 110 * a * v;
                g += 150 * a * v;
                b += 175 * a * v;
              }
            }
          }
          out[q] = r;
          out[q + 1] = g;
          out[q + 2] = b;
          out[q + 3] = 255;
          break;
        }
        if (ti < tj && ti < tk) ((i += si), (ti += di), (ax = 0));
        else if (tj < tk) ((j += sj), (tj += dj), (ax = 1));
        else ((k += sk), (tk += dk), (ax = 2));
      }
    }
  }
  carBuf.clearRect(0, 0, w, h);
  carBuf.putImageData(im, 0, 0);
  return { x: x0, y: y0, w: bw, h: bh };
}

// ---------- 人：背影和剪影，不画五官，靠轮廓和霓虹勾边 ----------
// 60×96，脚在 (30, 94)。先用圆滑的形状画，再收成硬边像素，最后左边勾一道光
// 冬夜的人群几乎都穿深色，偶尔有一件浅的
const DARKS = ['#23262f', '#1c1f28', '#2b2e36', '#1f2a36', '#302a2c', '#252030', '#1a2428', '#34363c'],
  LIGHTS = ['#cfc8b8', '#b98a3c', '#a88a68', '#e4e6ea', '#7a3038', '#4a6a80'];
const LOOKS = Array.from({ length: 34 }, (_, i) => ({
  coat: i % 6 === 0 ? LIGHTS[(i / 6) | 0] : DARKS[i % DARKS.length],
  leg: pick(['#16181f', '#1c2230', '#22252c', '#2a3a4c', '#3a3630']),
  hair: pick(['#141014', '#1c1518', '#241a18', '#38281f']),
  um: pick(UMB),
  bare: i % 8 === 0,
  long: i % 3 === 0,
  hairLong: i % 2,
  bag: i % 5,
  rim: pick(['#7fc4cc', '#9fd4dc', '#ffc890', '#8aa8c8']),
}));
const folkCache = new Map();
function folk(n, pose, tone) {
  const wetNow = st.rain > 0.1,
    id = n + pose + tone + wetNow;
  let c = folkCache.get(id);
  if (c) return c;
  const L = LOOKS[n],
    g = swCanvas(60, 96),
    { poly, oval, line } = posterTools(g),
    umb = wetNow && !L.bare && pose !== 'phone',
    leap = pose === 'leap',
    run = pose.startsWith('run'),
    dim = { far: 0.8, lit: LIGHTS.includes(L.coat) ? 0.95 : 1.35, near: 0.32 }[tone],
    q = (h, k = 1) => {
      const [r, a, b] = rgb(h).map((v) => clamp(v * dim * k, 0, 255) | 0);
      return `rgb(${r},${a},${Math.min(255, b + 6)})`;
    };
  // 往旁边扑：整个人斜出去
  if (run) {
    g.translate(26, 94);
    g.rotate(0.36);
    g.translate(-30, -94);
  }
  // 腿：迈步时一前一后
  const leg = (hx, kx, ky, fx, fy, k) => {
    poly(q(L.leg, k), hx - 4, 60, hx + 4, 60, kx + 3, ky, fx + 2.4, fy - 3, fx - 2.4, fy - 3, kx - 3, ky);
    poly(q('#d8d4e8', 0.7 * k), fx - 3, fy - 4, fx + 3, fy - 4, fx + 5, fy, fx - 3, fy);
  };
  if (leap) {
    leg(34, 40, 72, 48, 82, 0.8);
    leg(27, 21, 74, 13, 86, 1);
  } else if (pose === 'run2') {
    leg(33, 34, 76, 24, 88, 0.8);
    leg(27, 38, 72, 36, 90, 1);
  } else if (run) {
    leg(33, 43, 70, 40, 84, 0.8);
    leg(27, 20, 78, 6, 88, 1);
  } else if (pose === 'a') {
    leg(33, 36, 76, 40, 92, 0.75);
    leg(27, 25, 77, 20, 93, 1);
  } else if (pose === 'b') {
    leg(33, 32, 76, 30, 91, 0.75);
    leg(27, 28, 77, 31, 94, 1);
  } else {
    leg(33, 33.5, 77, 34, 94, 0.8);
    leg(27, 26.5, 77, 26, 94, 1);
  }
  const X = leap ? 3 : 0,
    hem = L.long ? 75 : 63;
  // 手臂
  const arm = (a, k) => {
    line(q(L.coat, k), 5.4, ...a);
    const [hx, hy] = a.slice(-2);
    oval(q('#f2c09a', k), hx, hy, 2.2);
  };
  if (run) {
    arm(pose === 'run' ? [39, 38, 48, 46, 54, 40] : [39, 38, 42, 50, 50, 54], 0.8);
    arm(pose === 'run' ? [21, 38, 13, 48, 8, 42] : [21, 38, 20, 50, 28, 54], 1);
  } else if (leap) {
    arm([39 + X, 38, 47 + X, 34, 50 + X, 24], 0.75);
    if (!umb) arm([21 + X, 38, 12 + X, 36, 8 + X, 26], 1);
  } else if (pose === 'phone') arm([39, 38, 43, 34, 38, 22], 0.8);
  else arm([39.5, 38, 42, 50, 41, 60], 0.75);
  if (!leap && !run && !umb) arm([20.5, 38, 18, 50, 19, 60], 1);
  // 外套：肩、收腰、下摆
  poly(q(L.coat), 20 + X, 38, 26 + X, 33, 34 + X, 33, 40 + X, 38, 39 + X, 52, 41, hem, 19, hem, 21 + X, 52);
  poly(q(L.coat, 0.72), 32 + X, 33, 34 + X, 33, 40 + X, 38, 39 + X, 52, 41, hem, 33, hem);
  line(q(L.coat, 0.6), 1, 30 + X, 40, 30, hem);
  if (L.bag === 1) {
    poly(q('#3a3f5e', 1.2), 23 + X, 38, 37 + X, 38, 38 + X, 57, 22 + X, 57);
    poly(q('#59608a', 1.2), 24 + X, 47, 36 + X, 47, 36 + X, 55, 24 + X, 55);
  } else if (L.bag === 2) {
    line(q('#e8dcc4', 0.8), 1.4, 22 + X, 36, 42, 62);
    poly(q('#e8dcc4', 0.9), 38, 58, 48, 58, 49, 72, 37, 72);
  }
  // 头：脖子、后脑勺、发型
  poly(q('#f2c09a', 0.75), 27.5 + X, 28, 32.5 + X, 28, 33 + X, 35, 27 + X, 35);
  oval(q('#f2c09a', 0.8), 30 + X, 23, 5.4, 6.6);
  oval(q(L.hair, 1.15), 30 + X, 21.5, 6.6, 7);
  if (L.hairLong) poly(q(L.hair, 1.15), 23.4 + X, 21, 36.6 + X, 21, 37.4 + X, 38, 33 + X, 41, 26 + X, 41, 22.6 + X, 37);
  else poly(q(L.hair, 1.15), 23.6 + X, 21, 36.4 + X, 21, 35 + X, 28.5, 25 + X, 28.5);
  if (pose === 'phone') {
    poly('#0c0c16', 32, 12, 42, 12, 42, 20, 32, 20);
    if (tone !== 'near') poly('#a8e4ff', 33, 13, 41, 13, 41, 19, 33, 19);
  }
  if (umb) {
    const u = leap ? 5 : 1,
      clear = L.um[2] && tone !== 'near';
    line(q('#b8b8cc'), 1.3, 29 + u, 5, 27 + X, 44);
    line(q(L.coat), 5, 21 + X, 38, 20 + X, 48, 26 + X, 43);
    oval(q('#f2c09a'), 27 + X, 43, 2.2);
    const im = g.getImageData(0, 0, 60, 96);
    g.globalAlpha = clear ? 0.62 : 1;
    g.fillStyle = q(L.um[0], 0.95);
    g.beginPath();
    g.moveTo(2 + u, 16);
    g.bezierCurveTo(6 + u, 0, 50 + u, 0, 55 + u, 16);
    for (let k = 4; k > 0; k--) g.quadraticCurveTo(2 + u + (k - 0.5) * 13.2, 12.5, 2 + u + (k - 1) * 13.2, 16);
    g.fill();
    g.globalAlpha = 1;
    for (const x of [15.2, 28.4, 41.6]) line(q(L.um[1]), 1, 28.5 + u, 3, x + u, 15);
    if (clear) {
      // 透明伞后面看得到头发，但伞面本身要留住
      const now = g.getImageData(0, 0, 60, 96);
      for (let k = 3; k < now.data.length; k += 4) if (now.data[k] > 90) now.data[k] = Math.max(170, im.data[k]);
      g.putImageData(now, 0, 0);
    }
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  // 硬边和勾边
  const im = g.getImageData(0, 0, 60, 96),
    d = im.data,
    rim = rgb(L.rim),
    solid = (x, y) => x >= 0 && x < 60 && y >= 0 && d[(y * 60 + x) * 4 + 3] > 110,
    glow = { far: 0.42, lit: 0.8, near: 0.3 }[tone],
    edge = [];
  for (let y = 0; y < 96; y++)
    for (let x = 0; x < 60; x++)
      if (solid(x, y) && (!solid(x - 1, y) || !solid(x - 2, y) || !solid(x, y - 1))) edge.push((y * 60 + x) * 4);
  for (let k = 3; k < d.length; k += 4) d[k] = d[k] > 200 ? 255 : d[k] > 110 ? 175 : 0;
  for (const k of edge) for (let m = 0; m < 3; m++) d[k + m] = d[k + m] * (1 - glow * 0.5) + rim[m] * glow * 0.62;
  g.putImageData(im, 0, 0);
  c = g.canvas;
  folkCache.set(id, c);
  return c;
}

// ---------- 一帧 ----------
const seeAt = (x, y, z) => {
  const dx = x - lens.x,
    dy = y - lens.y,
    c = Math.cos(lens.yaw),
    s = Math.sin(lens.yaw),
    d = dx * c + dy * s;
  return { d, s: lens.w / 2 + (lens.f * (-dx * s + dy * c)) / d, q: lens.hz + (lens.f * (lens.z - z)) / d };
};
const foot = new Float32Array(1024);
function drawWalls(g) {
  const { w, f, hz, z: cz } = lens,
    C = Math.cos(lens.yaw),
    S = Math.sin(lens.yaw);
  // 大屏幕的画面贴到主楼上
  walls.heroL.drawImage(screen.canvas, 0, 0, SCR.w, SCR.h, 84 - SCR.w, HERO.h - SCR.v - SCR.h, SCR.w, SCR.h);
  walls.heroR.drawImage(screen.canvas, SCR.w, 0, SCR.w, SCR.h, 0, HERO.h - SCR.v - SCR.h, SCR.w, SCR.h);
  // 先扔掉背对镜头、在身后或太远的墙
  const seen = walls.filter((k) => {
    const o = k.ax === 'x' ? lens.y : lens.x,
      side = k.ax === 'x' ? (k.flip ? o < k.at : o > k.at) : k.flip ? o > k.at : o < k.at;
    if (!side) return false;
    const e = [k.a, k.b].map((u) => (k.ax === 'x' ? seeAt(u, k.at, 0) : seeAt(k.at, u, 0)));
    if (e[0].d < 3 && e[1].d < 3) return false;
    if (Math.min(e[0].d, e[1].d) > 900) return false;
    return e[0].d < 3 || e[1].d < 3 || (Math.max(e[0].s, e[1].s) > 0 && Math.min(e[0].s, e[1].s) < w);
  });
  for (let px = 0; px < w; px++) {
    const l = (px + 0.5 - w / 2) / f,
      rx = C - S * l,
      ry = S + C * l,
      hits = [];
    for (const k of seen) {
      const r = k.ax === 'x' ? ry : rx,
        o = k.ax === 'x' ? lens.y : lens.x;
      if (Math.abs(r) < 1e-5) continue;
      const d = (k.at - o) / r;
      if (d < 3 || d > 900) continue;
      const u = k.ax === 'x' ? lens.x + rx * d : lens.y + ry * d;
      if (u >= k.a && u < k.b) hits.push([d, k, k.flip ? k.b - u : u - k.a]);
    }
    hits.sort((a, b) => b[0] - a[0]);
    // 这一列最近的墙脚在哪一行，地面从那里开始
    foot[px] = hits.length ? hz + (f * cz) / hits.at(-1)[0] : hz;
    for (const [d, k, u] of hits) {
      const top = hz + (f * (cz - k.h)) / d,
        bot = hz + (f * cz) / d,
        n = k.t.canvas.width,
        on = lit(k.z);
      if (!on) {
        g.fillStyle = '#0b0a18';
        g.fillRect(px, top, 1, bot - top + 1);
        g.globalAlpha = 0.16;
      }
      g.drawImage(k.t.canvas, clamp(u | 0, 0, n - 1), 0, 1, k.h, px, top, 1, bot - top + 0.6);
      g.globalAlpha = 1;
      const fog = clamp((d - 130) / 760, 0, 0.72);
      if (fog > 0.03) {
        g.fillStyle = `rgba(12,30,42,${fog})`;
        g.fillRect(px, top, 1, bot - top + 1);
      }
    }
  }
}
// 地面：斑马线是算出来的，再叠上倒影和车灯
function drawGround3(g, cars, t) {
  const { w, h, f, hz, z: cz } = lens,
    top = Math.max(0, Math.ceil(hz) + 1);
  if (top >= h) return;
  const up = g.getImageData(0, 0, w, h),
    src = up.data,
    im = g.createImageData(w, h - top),
    d = im.data,
    C = Math.cos(lens.yaw),
    S = Math.sin(lens.yaw),
    wet = 0.3,
    beams = cars.map((c) => ({ x: c.x, y: c.y, C: Math.cos(c.a), S: Math.sin(c.a), n: rgb(c.c.n || '#ff4f9a') }));
  for (let py = top; py < h; py++) {
    const D = (f * cz) / (py + 0.5 - hz),
      fog = clamp((D - 150) / 600, 0, 0.7);
    for (let px = 0; px < w; px++) {
      const e0 = ((py - top) * w + px) * 4;
      if (py < foot[px]) {
        const q = (py * w + px) * 4;
        d[e0] = src[q];
        d[e0 + 1] = src[q + 1];
        d[e0 + 2] = src[q + 2];
        d[e0 + 3] = 255;
        continue;
      }
      const l = (px + 0.5 - w / 2) / f,
        x = lens.x + D * (C - S * l),
        y = lens.y + D * (S + C * l),
        k = ((py - top) * w + px) * 4,
        ax = Math.abs(x),
        ay = Math.abs(y),
        fine = D < 70 ? hash(Math.floor(x * 3), Math.floor(y * 3)) : 0.5,
        n = noise(x / 13, y / 13) * 14 + fine * 7;
      let r = 13 + n * 0.6,
        a = 20 + n * 0.7,
        b = 28 + n * 0.8,
        m = wet * (0.45 + noise(x / 11 + 9, y / 11) * 0.8);
      if (ax < R || ay < R) {
        if (zebra(x, y)) {
          const v = 118 + n * 1.6 - (fine > 0.9 ? 40 : 0);
          r = v;
          a = v - 3;
          b = v + 24;
          m *= 0.6;
        } else if (ax > R + 24 || ay > R + 24) {
          // 车道线、停止线
          const along = ax < R ? ay : ax,
            o = ax < R ? ax : ay;
          if (
            (o > 0.5 && o < 1.5) ||
            (Math.abs(o - 42) < 0.7 && along % 24 < 13) ||
            (along > R + 29 && along < R + 33)
          ) {
            r = 128 + n;
            a = 132 + n;
            b = 140 + n;
          }
        }
      } else {
        const e = (Math.floor(x / 6) + Math.floor(y / 6)) & 1 ? 8 : 0;
        r = 34 + n * 0.6 + e;
        a = 38 + n * 0.6 + e;
        b = 46 + n * 0.6 + e;
      }
      // 倒影：把上半个画面翻下来，越近抖得越厉害
      const wob = Math.round(Math.sin(y * 0.9 + x * 0.6 + t * 5) * (0.6 + 26 / (D + 8))),
        sx = clamp(px + wob, 0, w - 1),
        sy = clamp(Math.round(2 * foot[px] - py), 0, h - 1),
        q = (sy * w + sx) * 4;
      r += src[q] * m;
      a += src[q + 1] * m;
      b += src[q + 2] * m;
      for (const c of beams) {
        const dx = x - c.x,
          dy = y - c.y,
          u = dx * c.C + dy * c.S,
          v = -dx * c.S + dy * c.C;
        if (u > 13 && u < 120) {
          // 两道车灯
          const s = 5 + (u - 13) * 0.32,
            e = 1 - Math.abs(v) / s;
          if (e > 0) {
            const o = e * (1 - (u - 13) / 107) ** 1.6 * 150;
            r += o;
            a += o * 0.88;
            b += o * 0.62;
          }
        }
        const near = 1 - Math.hypot(u / 25, v / 15);
        if (near > 0) {
          r += c.n[0] * near * 0.16;
          a += c.n[1] * near * 0.16;
          b += c.n[2] * near * 0.16;
        }
        if (Math.abs(u) < 14.5 && Math.abs(v) < 6.6) ((r *= 0.22), (a *= 0.22), (b *= 0.25));
      }
      d[k] = r + (12 - r) * fog;
      d[k + 1] = a + (30 - a) * fog;
      d[k + 2] = b + (42 - b) * fog;
      d[k + 3] = 255;
    }
  }
  g.putImageData(im, 0, top);
}
const big3 = (s) => (s >= 1 ? 1.3 : s * 0.7);
// 车灯眩光：一个亮心，加一道横贯画面的拉丝
function flare(g, x, y, z, d0, c, size) {
  const p = seeAt(x, y, z);
  if (p.d < 2 || p.s < -60 || p.s > lens.w + 60) return;
  const k = clamp((size * 60) / p.d, big3(size), 9) * d0;
  if (k < 0.15) return;
  g.globalCompositeOperation = 'lighter';
  light(g, p.s, p.q, clamp(Math.round((k * 7) / 4) * 4, 4, 60), c, clamp(0.5 + d0 * 0.5, 0, 1));
  g.fillStyle = c;
  const n = Math.round(k * 16);
  for (let i = 0; i < 4; i++) {
    g.globalAlpha = 0.2;
    g.fillRect(p.s - n * (1 - i * 0.22), p.q, n * 2 * (1 - i * 0.22), 1);
  }
  g.globalAlpha = 1;
  g.fillStyle = '#fff';
  g.fillRect(Math.round(p.s - k * 0.6), Math.round(p.q - k * 0.4), Math.max(1, k * 1.2), Math.max(1, k * 0.8));
  g.globalCompositeOperation = 'source-over';
}
function drawCar3(g, car) {
  const r = castCar(car);
  if (!r) return;
  // 湿地上的倒影
  const foot = Math.min(lens.h, r.y + r.h);
  if (foot < lens.h) {
    g.save();
    g.globalAlpha = 0.16;
    g.translate(0, foot * 2 - 2);
    g.scale(1, -1);
    g.drawImage(carBuf.canvas, 0, 0, r.w, r.h, r.x, r.y, r.w, r.h);
    g.restore();
  }
  g.drawImage(carBuf.canvas, 0, 0, r.w, r.h, r.x, r.y, r.w, r.h);
}
function drawFlares(g, car, big = 1) {
  const C = Math.cos(car.a),
    S = Math.sin(car.a),
    L = CARLEN[car.t || 'coupe'] / 2,
    to = [lens.x - car.x, lens.y - car.y],
    len = Math.hypot(...to) || 1,
    face = (to[0] * C + to[1] * S) / len; // 1 车头正对镜头，-1 车尾
  for (const m of [-1, 1]) {
    const p = (u, v) => [car.x + u * C - v * S, car.y + u * S + v * C];
    if (face > 0.15) flare(g, ...p(L + 0.5, m * 4.6), 3.6, face ** 1.4 * (big < 1 ? 0.6 : 1), '#ffe9b8', big);
    if (face < -0.1) flare(g, ...p(-L - 0.5, m * 4.6), 4, (-face) ** 1.2 * 0.8, '#ff2f4a', 0.7 * big);
  }
}
let bloomA = null;
// 电影的收尾：高光溢出、调色
function finishFrame(g) {
  const { w, h } = lens,
    bw = w >> 2,
    bh = h >> 2;
  if (!bloomA || bloomA.canvas.width !== bw || bloomA.canvas.height !== bh) bloomA = swCanvas(bw, bh);
  const b = bloomA;
  b.imageSmoothingEnabled = true;
  b.globalCompositeOperation = 'source-over';
  b.drawImage(g.canvas, 0, 0, bw, bh);
  b.globalCompositeOperation = 'multiply'; // 自己乘自己，只留下亮的
  b.drawImage(b.canvas, 0, 0);
  g.imageSmoothingEnabled = true;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.42;
  g.drawImage(b.canvas, 0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  g.imageSmoothingEnabled = false;
  gradeFrame(g);
  g.globalAlpha = 1;
}

// 调色：暗部压下去并偏青，亮部留住暖色，四角暗一点
const curve = [
  [1.3, 1.0, 1],
  [1.14, 1.02, 6],
  [1.2, 0.94, 10],
].map(([p, k, lift]) =>
  Uint8ClampedArray.from({ length: 256 }, (_, i) => lift * (1 - i / 255) + (i / 255) ** p * 255 * k),
);
function gradeFrame(g) {
  const { w, h } = lens,
    im = g.getImageData(0, 0, w, h),
    d = im.data;
  for (let y = 0, k = 0; y < h; y++) {
    const v = ((y / h - 0.5) * 2) ** 2 * 0.2;
    for (let x = 0; x < w; x++, k += 4) {
      const e = 1.32 - v - ((x / w - 0.5) * 2) ** 2 * 0.26,
        r = d[k],
        a = d[k + 1],
        b = d[k + 2],
        // 紫色往青色收一收
        m = (r + a + b) / 3,
        q = b > a && r > a ? 0.3 : 0.08;
      d[k] = curve[0][(r + (m - r) * q) * e > 255 ? 255 : ((r + (m - r) * q) * e) | 0];
      d[k + 1] = curve[1][(a + (m - a) * q) * e > 255 ? 255 : ((a + (m - a) * q) * e) | 0];
      d[k + 2] = curve[2][(b + (m - b) * q) * e > 255 ? 255 : ((b + (m - b) * q) * e) | 0];
    }
  }
  g.putImageData(im, 0, 0);
}
// 横着抹一把：摇镜头时背景糊成一道道，跟着拍的车还是清楚的
let smearC = null;
function smear(g, px) {
  const { w, h } = lens;
  if (!smearC || smearC.canvas.width !== w || smearC.canvas.height !== h) smearC = swCanvas(w, h);
  smearC.drawImage(g.canvas, 0, 0);
  const n = Math.round(px / 2),
    step = Math.max(1, n / 7);
  let k = 1;
  for (let i = -n; i <= n; i += step) {
    g.globalAlpha = 1 / ++k;
    g.drawImage(smearC.canvas, Math.round(i), 0);
  }
  g.globalAlpha = 1;
}

// ---------- 布景：缠着暖灯的树、路边的矮柱 ----------
const XTREES = [
  [-150, -101],
  [-101, -150],
  [150, -101],
  [101, -150],
  [-101, 150],
  [-150, 101],
  [112, 112],
  [160, 104],
  [104, 160],
  [-240, -101],
  [-240, 101],
  [-101, -240],
  [101, -240],
];
const POSTS = [];
for (const a of [-1, 1])
  for (const b of [-1, 1])
    for (let k = 0; k < 6; k++) POSTS.push([a * (R + 5), b * (R + 34 + k * 13)], [a * (R + 34 + k * 13), b * (R + 5)]);
const treeC = [];
function xmasTree(n) {
  if (treeC[n]) return treeC[n];
  const g = swCanvas(110, 130),
    dots = [];
  const grow = (x, y, a, len, w, k) => {
    const X = x + Math.cos(a) * len,
      Y = y + Math.sin(a) * len;
    g.strokeStyle = '#2a1c18';
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
    for (let i = 0; i < len; i += k ? 2.6 : 3.4)
      dots.push([x + ((X - x) * i) / len + rnd(-w / 2, w / 2), y + ((Y - y) * i) / len]);
    if (k > 4) return;
    for (let i = 0, m = k < 2 ? 3 : 2; i < m; i++)
      grow(X, Y, a + (i - (m - 1) / 2) * rnd(0.55, 0.85) + rnd(-0.14, 0.14), len * rnd(0.66, 0.84), w * 0.62, k + 1);
  };
  grow(55, 129, -Math.PI / 2, 30, 7, 0);
  for (const [x, y] of dots) {
    g.fillStyle = pick(['#ffb45a', '#ffd08a', '#ff9a4a', '#fff0c8']);
    g.fillRect(x | 0, y | 0, 1, 1);
  }
  return (treeC[n] = g.canvas);
}

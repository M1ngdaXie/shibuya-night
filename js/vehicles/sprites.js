// 把汽车投影成像素图并缓存
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const ANG = 48,
  sprites = new Map();
const PAINTS = new Map(),
  RGB = new Map();

// 某款车在 u 处多高、在 (u, z) 处多宽、(u, v, z) 是不是实心
function bodyOf(M) {
  const L = M.L || 15,
    W = M.W || 7,
    p = M.pr,
    [wz, wu, arch] = M.wing || [0, 0, 0];
  const height = (u) => {
    if (u <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++)
      if (u <= p[i][0]) return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (u - p[i - 1][0])) / (p[i][0] - p[i - 1][0] || 1);
    return p[p.length - 1][1];
  };
  // 高度查得最多，先按 1/20 单位算成表
  const table = Float32Array.from({ length: L * 40 + 41 }, (_, i) => height(i / 20 - L - 0.5)),
    tall = (u) => table[clamp(Math.round((u + L + 0.5) * 20), 0, table.length - 1)];
  const wide = (u, z) => {
    let w = W;
    if (z > M.belt && !M.big) w -= 0.6 + (z - M.belt) * 0.22;
    if (u > L - 6) w -= ((u - L + 6) / 6) ** 2 * (M.nose || 0);
    if (u < 5 - L) w -= ((5 - L - u) / 5) ** 2 * (M.back || 0);
    return Math.abs(u) > L - 0.9 ? w - 0.8 : w;
  };
  // 尾翼：两根支架撑一块板，板面可以带弧度
  const wing = (u, v, z) => {
    if (!M.wing || Math.abs(u - wu) > 1.5) return 0;
    const av = Math.abs(v),
      y = wz - arch * (av / 7) ** 2;
    if (av < 7 && z > y - 1.1 && z < y) return 2;
    return av > 4.2 && av < 5.6 && z < y && Math.abs(u - wu) < 0.9 && z > 6 ? 1 : 0;
  };
  const extra = (u, v, z) => {
    const av = Math.abs(v);
    if (M.sign && z > 13 && z < 15.4 && Math.abs(u + 1.4) < 1.7 && av < 3) return 3;
    if (M.bar && z > 13 && z < 15 && Math.abs(u + 1.4) < 1.6 && av < 5.6) return 4;
    return wing(u, v, z);
  };
  const solid = (u, v, z) => {
    if (Math.abs(u) > L) return false;
    const av = Math.abs(v);
    if (av > W) return false;
    if (z <= tall(u) && av <= wide(u, z)) return z > 1.2 || (av > W - 2.6 && M.wx.some((x) => Math.abs(u - x) < 2));
    return extra(u, v, z) > 0;
  };
  // 最高点，视线从这里开始往下找
  M.top = Math.max(wz, M.sign || M.bar ? 15.4 : 0, ...p.map((o) => o[1])) + 0.1;
  return { L, W, tall, wide, extra, solid };
}
const BODIES = new Map();

// 一辆车一个角度：每个像素取中心和四角共五个点，出现最多的颜色获胜，边缘就不会有毛刺
function castCar(t, c, angle, hw, up, w, h) {
  const M = SHAPES[t === 'coupe' ? c.m : t];
  if (!BODIES.has(M)) BODIES.set(M, bodyOf(M));
  const { L, W, tall, wide, extra, solid } = BODIES.get(M),
    C = Math.cos(angle),
    S = Math.sin(angle),
    top = M.top,
    wr = M.wr || 2.8;
  for (const k of [c.a, c.b]) if (!PAINTS.has(k)) PAINTS.set(k, paintOf(k));
  const r = PAINTS.get(c.a),
    r2 = PAINTS.get(c.b),
    rim = rimOf(c.r || '#c8c4dc');
  const color = (u, v, z, pu, pv, pz, brake) => {
    const e = extra(u, v, z),
      H = tall(u),
      above = z > H - 0.01;
    if (above && e === 3) return pz > 15.4 ? '#fffbe0' : z < 13.8 ? UNDER : '#8fe4ea';
    if (above && e === 4)
      return Math.abs(v) < 1.2 ? '#e8ecff' : brake === v > 0 ? '#ff4058' : brake ? '#5a1c50' : '#a82040';
    if (above && e === 2) {
      const flat = pz > z && z > M.wing[0] - M.wing[2] * (v / 7) ** 2 - 0.3;
      return flat ? (Math.abs(v) > 6.2 ? r[4] : r[3]) : r[1];
    }
    if (above && e === 1) return c.m === 'evo' ? c.b : UNDER;
    const jump = Math.abs(tall(pu) - H) > 2.5,
      f = Math.abs(pu) > L || (jump && Math.abs(pv) <= wide(pu, pz)) ? 'e' : pz > tall(pu) ? 't' : 's';
    const nx = f === 's' ? -Math.sign(v) * S : Math.sign(u) * C,
      ny = f === 's' ? Math.sign(v) * C : Math.sign(u) * S,
      k = ny >= nx - 0.1 ? 2 : 1; // 朝左下的面亮，朝右下的面暗
    if (f === 's')
      for (const x of M.wx) {
        const p = wheelPaint(u - x, z, wr, rim);
        if (p) return p === 'arch' ? (M.panda ? r2 : r)[0] : p;
      }
    if (t === 'bus') return busPaint(f, c, r, r2, u, v, z, k, brake);
    if (t === 'truck') return truckPaint(f, c, r, r2, u, v, z, k, brake);
    if (f === 't') return topPaint(M, c, r, r2, u, v, H, (tall(u + 0.3) - tall(u - 0.3)) / 0.6);
    return f === 's' ? sidePaint(M, c, r, r2, u, v, z, H, k, brake) : endPaint(M, c, M.panda && z < 5.4 ? r2 : r, u, v, z, k, brake);
  };
  const out = [new Uint8ClampedArray(w * h * 4), new Uint8ClampedArray(w * h * 4)],
    STEP = 0.55;
  // 离中心越近越算数
  const SPOTS = [
    [0.5, 0.5, 1.4],
    [0.2, 0.25, 1],
    [0.8, 0.25, 1],
    [0.2, 0.75, 1],
    [0.8, 0.75, 1],
  ];
  for (let py = 0; py < h; py++)
    for (let px = 0; px < w; px++) {
      const n0 = new Map(),
        n1 = new Map();
      let hits = 0;
      for (const [a, b, k] of SPOTS) {
        const s = px - hw + a,
          q = 2 * (py - up + b),
          // 视线上的点：u = u0 + z·du，v = v0 + z·dv
          u0 = ((q + s) / 2) * C + ((q - s) / 2) * S,
          v0 = (-(q + s) / 2) * S + ((q - s) / 2) * C,
          du = C + S,
          dv = C - S;
        // 先算出视线穿过车身外框的那一段
        let z1 = top,
          z0 = 0;
        for (const [o, d, m] of [
          [u0, du, L],
          [v0, dv, W],
        ]) {
          if (Math.abs(d) < 1e-6) {
            if (Math.abs(o) > m) z1 = -1;
            continue;
          }
          const p = (-m - o) / d,
            e = (m - o) / d;
          z1 = Math.min(z1, Math.max(p, e));
          z0 = Math.max(z0, Math.min(p, e));
        }
        if (z1 <= z0) continue;
        let far = z1 + 0.05,
          hit = -1;
        for (let z = z1 - 0.02; z > z0; z -= STEP) {
          if (solid(u0 + z * du, v0 + z * dv, z)) {
            hit = z;
            break;
          }
          far = z;
        }
        if (hit < 0) continue;
        for (let i = 0; i < 5; i++) {
          const m = (far + hit) / 2;
          if (solid(u0 + m * du, v0 + m * dv, m)) hit = m;
          else far = m;
        }
        hits++;
        const A = [u0 + hit * du, v0 + hit * dv, hit, u0 + far * du, v0 + far * dv, far],
          x = color(...A, false),
          y = x === FACE.red || (M.bar && hit > 13) ? color(...A, true) : x;
        n0.set(x, (n0.get(x) || 0) + k);
        n1.set(y, (n1.get(y) || 0) + k);
      }
      if (hits < 3) continue;
      [n0, n1].forEach((m, i) => {
        let best = 0,
          col;
        for (const [x, n] of m) if (n > best) ((best = n), (col = x));
        if (!RGB.has(col)) RGB.set(col, rgb(col));
        const k = (py * w + px) * 4;
        out[i].set(RGB.get(col), k);
        out[i][k + 3] = 255;
      });
    }
  return out;
}

function carSprite(t, c, brake, angle) {
  const n = mod(Math.round((angle / (Math.PI * 2)) * ANG), ANG),
    id = t + (c.m || '') + c.a + c.b + n;
  let sp = sprites.get(id);
  if (!sp) {
    const L = CARLEN[t],
      hw = Math.ceil(L * 0.75 + 8),
      up = Math.ceil(L * 0.4 + CARTOP[t] + 6),
      w = hw * 2,
      h = up + Math.ceil(L * 0.4 + 7),
      a = (n / ANG) * Math.PI * 2,
      C = Math.cos(a),
      S = Math.sin(a);
    // 亮不亮刹车灯只差几个像素，两张一起画
    sp = castCar(t, c, a, hw, up, w, h).map((d) => {
      tintData(d, w, h, 0.2);
      // 空着的地方补上车底的影子
      for (let py = 0; py < h; py++)
        for (let px = 0; px < w; px++) {
          const k = (py * w + px) * 4;
          if (d[k + 3]) continue;
          const s = px - hw + 0.5,
            q = 2 * (py - up - 1),
            x = (q + s) / 2,
            y = (q - s) / 2;
          if (Math.abs(x * C + y * S) < L / 2 + 1 && Math.abs(-x * S + y * C) < 8.5) d.set([8, 4, 24, 128], k);
        }
      const g = canvas(w, h);
      g.putImageData(new ImageData(d, w, h), 0, 0);
      return { c: g.canvas, x: hw, y: up };
    });
    sprites.set(id, sp);
  }
  return sp[brake ? 1 : 0];
}

// 提前画好要用的角度：排着队每帧画一张，不会卡住；急着用的当场画
const warming = [];
function warmCar(c, gap = 1) {
  for (let n = 0; n < ANG; n += gap) warming.push([c, n]);
}
function stepWarm() {
  const o = warming.shift();
  if (o) carSprite('coupe', o[0], false, (o[1] / ANG) * Math.PI * 2);
}

function drawCarAt(g, t, c, brake, x, y, a, ox, oy) {
  const p = carSprite(t, c, brake, a);
  g.drawImage(p.c, Math.round(x - y) + ox - p.x, Math.round((x + y) / 2) + oy - p.y);
}

// 底盘霓虹
const neonC = new Map();

function neonAt(g, col, x, y, ox, oy, k) {
  if (!neonC.has(col)) neonC.set(col, mkGlow(76, 42, col));
  g.globalAlpha = k;
  g.drawImage(neonC.get(col), Math.round(x - y) + ox - 38, Math.round((x + y) / 2) + oy - 20);
  g.globalAlpha = 1;
}

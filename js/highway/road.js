// 首都高道路：曲线、坐标换算、路面图块

// 地图二：首都高夜奔。道路无限延伸，沿途循环经过 C1 环线、隧道、彩虹大桥、湾岸线
// 道路坐标：t 沿路前进，off 横向偏移（右为正）。画面上朝右上方行驶
const HW = 60,
  DROP = 56,
  LANES = [-39, -13, 13, 39],
  TILE = 160,
  CP = 2400;

const SECS = [
  { k: 'city', n: '首都高 C1 环线', len: 2500 },
  { k: 'tunnel', n: '地下隧道', len: 1100 },
  { k: 'bridge', n: '彩虹大桥', len: 2300 },
  { k: 'bay', n: '湾岸线', len: 2300 },
];

const LOOP = SECS.reduce((a, s) => a + s.len, 0);

let acc = 0;

for (const s of SECS) {
  s.a = acc;
  acc += s.len;
}

const secAt = (t) => {
  const m = mod(t, LOOP);
  return SECS.find((s) => m < s.a + s.len);
};

const cX = (t) => 230 * Math.sin(t / 340) + 150 * Math.sin(t / 910 + 1);

const dX = (t) => 0.6765 * Math.cos(t / 340) + 0.1648 * Math.cos(t / 910 + 1);

const ddX = (t) => -0.00199 * Math.sin(t / 340) - 0.000181 * Math.sin(t / 910 + 1);

function pos(t, off) {
  const d = dX(t),
    L = Math.hypot(1, d);
  return [cX(t) + off / L, -t + (off * d) / L];
}

const headAt = (t) => Math.atan2(-1, dX(t));

// ---------- 路面图块：逐像素反算，按需生成并缓存 ----------
const tiles = new Map(),
  pool = [];

function lowColor(sec, x, y, h) {
  // 高架下面
  if (sec === 'city') {
    const a = mod(x, 92),
      b = mod(y, 92),
      road = a < 16 || b < 16;
    if (road)
      return h > 0.985
        ? [255, 210, 130]
        : h > 0.972
          ? [255, 70, 90]
          : Math.abs((a < 16 ? a : b) - 8) < 0.6
            ? [96, 88, 120]
            : [30, 27, 52];
    const n = hash(Math.floor(x / 92), Math.floor(y / 92)) * 14;
    return mod(a, 19) < 2 || mod(b, 23) < 2
      ? [28 + n, 25 + n, 56 + n]
      : h > 0.985
        ? [200, 150, 90]
        : [40 + n, 35 + n, 74 + n];
  }
  const w = noise((x - y) / 22, (x + y) / 5) + noise((x - y) / 7, (x + y) / 3) * 0.5,
    g = noise((x - y) / 15, 3); // 海面
  if (w > 1.17) return g > 0.62 ? [200, 110, 150] : g > 0.42 ? [90, 170, 210] : [90, 104, 170];
  return [13 + w * 14, 20 + w * 18, 52 + w * 26];
}

function makeTile(ix, iy) {
  const T = pool.pop() || { low: canvas(TILE, TILE), deck: canvas(TILE, TILE), front: canvas(TILE, TILE) };
  const A = T.low.createImageData(TILE, TILE),
    D = T.deck.createImageData(TILE, TILE),
    F = T.front.createImageData(TILE, TILE);
  const put = (I, k, c, m = 1) => {
    I.data[k] = c[0] * m;
    I.data[k + 1] = c[1] * m;
    I.data[k + 2] = c[2] * m;
    I.data[k + 3] = 255;
  };
  // 预先算好这一块用到的道路曲线
  const X0 = ix * TILE,
    Y0 = iy * TILE,
    t0 = Math.floor((X0 - 2 * (Y0 + TILE)) / 2) - 170,
    N = (TILE * 1.5 + 340) | 0;
  const cs = new Float64Array(N),
    ds = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    cs[i] = cX(t0 + i);
    ds[i] = dX(t0 + i);
  }
  let hasF = false;
  const above = (x, y, h, z) => lowColor('city', x + z, y + z, h).map((v) => v * 0.5); // 隧道上方的街区，压暗
  for (let py = 0, k = 0; py < TILE; py++)
    for (let px = 0; px < TILE; px++, k += 4) {
      const s = X0 + px,
        q = (Y0 + py) * 2,
        x = (q + s) / 2,
        y = (q - s) / 2,
        h = hash(s, Y0 + py);
      let t = -y,
        d = 0,
        L = 1,
        o = 0;
      for (let n = 0; n < 3; n++) {
        const i = clamp(Math.round(t - t0), 0, N - 1),
          f = t - t0 - i;
        d = ds[i];
        L = Math.sqrt(1 + d * d);
        const dx = x - cs[i] - d * f,
          dy = y + t;
        o = (dx + dy * d) / L;
        t += (dx * d - dy) / (L * L);
      }
      const kz = (1 + d) / L,
        sec = secAt(t).k,
        tun = sec === 'tunnel',
        WL = tun ? 44 : 7,
        hi = o + 7 * kz;
      put(A, k, lowColor(sec, x - DROP, y - DROP, h));
      if (Math.abs(o - DROP * kz) < HW) {
        A.data[k] *= 0.45;
        A.data[k + 1] *= 0.45;
        A.data[k + 2] *= 0.5;
      }
      if (hi >= HW) {
        // 靠镜头一侧的护栏与桥身
        const z = (HW + 3 - o) / kz;
        let c = null;
        if (tun) c = hi < HW + 3 ? [150, 92, 60] : hi < HW + 6 ? [58, 48, 74] : above(x, y, h, 7);
        else if (hi < HW + 3) c = [176, 172, 206];
        else if (z > -10)
          c =
            z > 1
              ? mod(t, 40) < 1.5
                ? [60, 56, 92]
                : [96, 92, 134]
              : z > -1
                ? sec === 'bridge'
                  ? mod(t, 12) < 5
                    ? [170, 240, 255]
                    : [80, 100, 160]
                  : [58, 54, 90]
                : [46, 42, 76];
        if (c) {
          put(F, k, c);
          put(D, k, c);
          hasF = true;
        }
      } else if (o > -HW) {
        // 路面
        const n = noise(s / 30, (Y0 + py) / 15) * 8 + (h > 0.94 ? 6 : h < 0.06 ? -5 : 0),
          ao = Math.abs(o);
        let c = [34 + n, 33 + n, 58 + n];
        if (ao > 53 && ao < 54.6) c = [206, 204, 226];
        else if ((Math.abs(o) < 0.8 || Math.abs(ao - 26) < 0.8) && mod(t, 36) < 16) c = [196, 194, 220];
        else if (ao > 54.6) c = [44 + n, 41 + n, 68 + n];
        else if (mod(t, 180) < 2) c = [24, 22, 42]; // 伸缩缝
        if (tun) {
          const g = 0.75 + 0.4 * Math.cos((mod(t, 48) / 48) * Math.PI * 2);
          c = [c[0] * 1.35 + 34 * g, c[1] * 1.05 + 16 * g, c[2] * 0.72];
        }
        put(D, k, c);
      } else {
        // 远侧护栏 / 隧道墙
        const z = (-HW - o) / kz;
        if (z < WL) {
          let c = z > WL - 1.2 ? [176, 172, 206] : mod(t, 40) < 1.5 ? [70, 66, 104] : [116, 111, 152];
          if (tun)
            c =
              z > 34 && z < 38
                ? mod(t, 24) < 17
                  ? [255, 214, 140]
                  : [150, 84, 50]
                : z < 12
                  ? [122, 70, 52]
                  : mod(t, 60) < 2 || Math.abs(z - 22) < 0.7
                    ? [110, 62, 48]
                    : [172, 106, 66];
          else if (z > 2 && z < 4 && mod(t, 20) < 2) c = [255, 150, 60];
          put(D, k, c);
        } else if (tun) put(D, k, z < WL + 5 ? [96, 84, 112] : above(x, y, h, WL));
      }
    }
  T.low.putImageData(A, 0, 0);
  T.deck.putImageData(D, 0, 0);
  T.front.putImageData(F, 0, 0);
  T.hasF = hasF;
  return T;
}

function tileAt(ix, iy) {
  const k = ix + ',' + iy;
  let T = tiles.get(k);
  if (T) {
    tiles.delete(k);
    tiles.set(k, T);
    return T;
  }
  if (tiles.size > 90) {
    const [a, b] = tiles.entries().next().value;
    tiles.delete(a);
    pool.push(b);
  }
  T = makeTile(ix, iy);
  tiles.set(k, T);
  return T;
}

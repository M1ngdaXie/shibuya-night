// 家具的画法：统一的色阶、木纹、棱边高光和彩色轮廓。items.js 里的家具都靠它
// 每条色阶从暗到亮六级：暗部偏紫红，亮部偏暖黄，不用同一个颜色加黑加白
const TONE = {
  wood: ['#5a2a3a', '#8a4238', '#b5653c', '#d98f4a', '#f2b968', '#ffdf98'],
  walnut: ['#43243a', '#6b3a3e', '#8f5444', '#b0734f', '#cf9763', '#ecbf85'],
  mint: ['#3d5a72', '#5b8a90', '#86b8a6', '#b5dcbc', '#dcf2d0', '#fbffe8'],
  red: ['#5c1f3c', '#8f2f42', '#c04a48', '#e2705a', '#f79a78', '#ffc8a0'],
  card: ['#5e3640', '#8f5a48', '#b9824e', '#dcab66', '#f3cc88', '#ffe9b8'],
  cream: ['#6a5068', '#a08484', '#cdb49c', '#ecd9b8', '#fbf0d4', '#fffdf0'],
  ink: ['#1d1430', '#2e2142', '#453358', '#63507a', '#8f86a8', '#d3e6ee'],
  blue: ['#2f2c5c', '#435290', '#6280b0', '#86a8c8', '#b0cfdc', '#e0f0ee'],
  sage: ['#2f3a4e', '#4a6460', '#6f8f74', '#98b588', '#c3d6a4', '#ecf2cc'],
  leaf: ['#1f3a48', '#2f5e50', '#4a8a54', '#7cb562', '#b4d878', '#e8f4a8'],
  brass: ['#5e3038', '#94582e', '#c98a34', '#edbb4c', '#fbe08a', '#fffbd6'],
  steel: ['#343456', '#565c7e', '#8089a4', '#aab6c4', '#d0dce0', '#f6fcfa'],
  orange: ['#8a3030', '#c4502c', '#ee7e2e', '#ffa83e', '#ffd070', '#fff0b8'],
};
const deeper = (r) => r.map((_, i) => r[Math.max(0, i - 1)]); // 整体暗一级，给桌腿这类在下面的东西

const dot1 = (s, q, c) => {
  if (!c) return;
  P.g.fillStyle = c;
  P.g.fillRect(s, q, 1, 1);
};
const bar = (s, q, w, h, c) => {
  P.g.fillStyle = c;
  P.g.fillRect(s, q, w, h);
};

// 三个朝向的面，颜色由 fn 逐像素决定，返回空就不画。u 从左到右，v 从下往上
function inkL(x, y, z, w, h, fn) {
  for (let u = 0; u < w; u++) {
    const [s, q] = at(x + u, y, z);
    for (let v = 0; v < h; v++) dot1(s, q - 1 - v, fn(u, v));
  }
}
function inkR(x, y1, z, w, h, fn) {
  for (let u = 0; u < w; u++) {
    const [s, q] = at(x, y1 - u, z);
    for (let v = 0; v < h; v++) dot1(s, q - 1 - v, fn(u, v));
  }
}
function inkT(x0, y0, x1, y1, z, fn) {
  for (let s = x0 - y1; s < x1 - y0; s++) {
    const a = Math.max(x0, y0 + s),
      b = Math.min(x1, y1 + s),
      t0 = Math.floor(a - s / 2),
      t1 = Math.max(t0 + 1, Math.floor(b - s / 2));
    for (let t = t0; t < t1; t++) {
      const x = clamp(t + 0.5 + (s + 0.5) / 2, x0, x1 - 0.01),
        y = clamp(t + 0.5 - (s + 0.5) / 2, y0, y1 - 0.01);
      dot1(s + P.ox, t - z + P.oy, fn(x - x0, y - y0));
    }
  }
}

// 木纹：每块板之间有缝，板上有断口和深浅不一的纹路。len 多长断一次，pw 板宽
const grain =
  (r, b, len = 30, seed = 1, pw = 5) =>
  (u, v) => {
    const p = Math.floor(v / pw);
    if (Math.floor(v) % pw === 0 || Math.floor(u) === (p * 17 + seed * 11) % len) return r[b - 1];
    const n = noise(u / 7 + seed * 13 + p * 31, v * 1.1 + p * 5);
    return r[b + (n > 0.7 ? -1 : n < 0.2 ? 1 : 0)];
  };
const across = (fn) => (a, b) => fn(b, a); // 换个方向

// 带棱的方块：顶面前沿和正中的竖棱有高光，下沿压暗
function crate(x, y, z, w, d, h, r, o = {}) {
  const l = o.l || (() => r[3]),
    R = o.r || (() => r[2]),
    t = o.t || (() => r[4]),
    thick = h > 3;
  inkL(x, y + d, z, w, h, (u, v) => (thick && v === h - 1 ? r[4] : (h > 5 && !v) || (thick && !u) ? r[2] : l(u, v)));
  inkR(x + w, y + d, z, d, h, (u, v) =>
    thick && v === h - 1 ? r[3] : h > 5 && !v ? r[1] : thick && !u ? r[4] : thick && u === d - 1 ? r[1] : R(u, v),
  );
  inkT(x, y, x + w, y + d, z + h, (a, b) => (a > w - 1.3 || b > d - 1.3 ? r[5] : t(a, b)));
}

// 圆柱：光从左边来，右侧暗，最右一列有一点反光。top(a, b) 给顶面上色，a、b 从 -1 到 1
function keg(x, y, z, h, w, r, top, side) {
  const [s, q] = at(x, y, z);
  for (let i = -w; i < w; i++) {
    const e = (i + 0.5) / w,
      k = Math.round(Math.sqrt(1 - e * e) * w * 0.5),
      c = e < -0.75 ? 2 : e < -0.35 ? 4 : e < 0.3 ? 3 : e < 0.8 ? 2 : 1;
    for (let v = 0; v < h; v++) {
      const base = v ? r[c] : r[Math.max(0, c - 1)];
      dot1(s + i, q + k - 1 - v, (side && side(e, v, c)) || base);
    }
    for (let j = -k; j < Math.max(k, 1 - k); j++) {
      const f = (j + 0.5) / (w * 0.5),
        edge = e * e + f * f > (w > 4 ? 0.62 : 0.5);
      dot1(s + i, q - h + j, edge || !top ? r[j < 0 ? 4 : 5] : typeof top === 'string' ? top : top(e, f));
    }
  }
  return [s, q];
}

// 竖着放的一排书：宽窄、高矮、颜色都不同，左边亮右边暗，粗一点的有烫金
const SPINES = ['red', 'cream', 'mint', 'wood', 'blue', 'sage', 'red', 'walnut', 'cream', 'brass'];
function shelfOf(w, h, seed, thin) {
  const cols = [];
  for (let n = 0; cols.length < w; n++) {
    const bw = thin ? 1 + (hash(seed, n) > 0.75) : 1 + ((hash(seed, n) * 3.2) | 0),
      bh = h - 1 - ((hash(seed + 9, n) * (thin ? 2 : 4)) | 0),
      r = TONE[SPINES[(hash(n, seed) * SPINES.length) | 0]],
      gold = hash(n, seed + 3) > 0.45;
    if (!thin && cols.length && hash(seed + 5, n) > 0.9) cols.push(null); // 抽走了一本
    for (let i = 0; i < bw; i++) cols.push({ i, bw, bh, r, gold });
  }
  return (u, v) => {
    const b = cols[u];
    if (!b || v >= b.bh) return TONE.wood[v >= h - 2 ? 0 : v > h - 5 ? 0 : 1];
    if (v === b.bh - 1) return b.r[4];
    if (b.bw > 1 && b.gold && (v === b.bh - 3 || v === 2)) return TONE.brass[4];
    if (b.bw > 2 && b.i === 1 && v > 4 && v < b.bh - 4) return b.r[4];
    return b.r[b.bw === 1 ? 2 + (hash(u, seed) > 0.5) : b.i === 0 ? 3 : b.i === b.bw - 1 ? 1 : 2];
  };
}

// 平放的一摞书：朝左是书脊，朝右露出书页
function pile(x, y, z, n, seed) {
  for (let i = 0; i < n; i++) {
    const r = TONE[SPINES[(hash(i, seed) * SPINES.length) | 0]],
      dx = (hash(seed, i) * 3) | 0,
      dy = (hash(i + 3, seed) * 2) | 0,
      zz = z + i * 2;
    inkL(x + dx, y + dy + 8, zz, 10, 2, (u, v) => (v ? (u === 2 || u === 7 ? TONE.brass[4] : r[3]) : r[2]));
    inkR(x + dx + 10, y + dy + 8, zz, 8, 2, (u, v) => (!u ? r[2] : v ? TONE.cream[4] : TONE.cream[2]));
    inkT(x + dx, y + dy, x + dx + 10, y + dy + 8, zz + 2, (a, b) =>
      a > 8.8 || b > 6.8 ? r[4] : a > 2 && a < 7.5 && b > 2 && b < 5 ? (b < 3.2 ? TONE.cream[4] : r[2]) : r[3],
    );
  }
}

// 彩色轮廓：取旁边像素的颜色压暗、偏紫，比统一的黑线柔和
function tintLine(g, k = 0.34) {
  const { width: w, height: h } = g.canvas,
    im = g.getImageData(0, 0, w, h),
    s = im.data,
    o = new Uint8ClampedArray(s);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (s[i + 3] > 120) continue;
      let best = -1,
        low = 999;
      for (const [dx, dy] of [
        [0, -1],
        [1, 0],
        [-1, 0],
        [0, 1],
      ]) {
        const X = x + dx,
          Y = y + dy,
          n = (Y * w + X) * 4;
        if (X < 0 || Y < 0 || X >= w || Y >= h || s[n + 3] <= 200) continue;
        const l = s[n] + s[n + 1] + s[n + 2];
        if (l < low) ((low = l), (best = n));
      }
      if (best < 0) continue;
      o[i] = s[best] * k + 42 * (1 - k);
      o[i + 1] = s[best + 1] * k * 0.85 + 18 * (1 - k);
      o[i + 2] = s[best + 2] * k + 52 * (1 - k);
      o[i + 3] = 255;
    }
  s.set(o);
  g.putImageData(im, 0, 0);
}
// 给一张小图加内描边：最外一圈压暗，叶子叠在一起也分得开
function tintLineOn(im) {
  const g = im.getContext('2d'),
    { width: w, height: h } = im,
    d = g.getImageData(0, 0, w, h),
    a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d.data[(y * w + x) * 4 + 3] > 0,
    rim = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) if (a(x, y) && (!a(x, y + 1) || !a(x + 1, y))) rim.push((y * w + x) * 4);
  for (const i of rim) for (let k = 0; k < 3; k++) d.data[i + k] = d.data[i + k] * 0.5 + [31, 40, 72][k] * 0.5;
  g.putImageData(d, 0, 0);
}

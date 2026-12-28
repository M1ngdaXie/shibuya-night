// 窗边：隔着起雾的玻璃看涩谷。手指能擦开雾、画画，手里的泡面也会冒热气
const glass = {
  on: false,
  t: 0,
  w: 1,
  h: 1,
  k: 3,
  food: null,
  wait: 0,
  left: 0,
  sip: 0,
  breath: 0,
  walkers: [],
  cars: [],
  drips: [],
  beads: [],
  grow: 0,
  last: null,
};
let gg = null;
const gScene = canvas(1, 1),
  gBack = canvas(1, 1),
  gFog = canvas(1, 1),
  gSmall = canvas(1, 1),
  gMix = canvas(1, 1);
const CROWD = [
  ['#2a2430', '#4a4458', '#c8a070', '#a07c50', '#3a3444', '#2a2430'],
  ['#6b4030', '#96603f', '#3c4460', '#2a3048', '#22243a', '#181828'],
  ['#8a5a34', '#b8804a', '#ff7a9c', '#d2547a', '#4a5a8c', '#38456c'],
  ['#1e1a2c', '#3e3858', '#5fc9a0', '#3f9c7a', '#3d3a66', '#2c2a4c'],
  ['#d8a860', '#f4d090', '#5fb8e8', '#3a8cc0', '#2c2a44', '#1e1c30'],
  ['#3d2a3a', '#6a4a62', '#d65a4a', '#aa3c34', '#3a2430', '#28181f'],
  ['#c65a8a', '#f08ab4', '#2a2c38', '#1c1e28', '#2f3f6a', '#22304f'],
  ['#e8e4f0', '#ffffff', '#8f7be0', '#6c58bc', '#4a3c80', '#362a60'],
];
CROWD.forEach(([h, H, o, O, p, P2], i) => (OUTFITS['c' + i] = { h, H, j: h, o, O, y: '#fff4e0', p, P: P2 }));
const BROLLY = ['#e8f4ff', '#ff5f7e', '#3f6ab0', '#ffd23f', '#5fc9a0', '#2a2c44', '#e8f4ff', '#c86ad0'];

function sizeGlass() {
  const W = innerWidth,
    H = innerHeight,
    k = Math.max(2, Math.round(Math.min(W / 210, H / 165))),
    w = Math.ceil(W / k),
    h = Math.ceil(H / k);
  Object.assign(glass, { w, h, k });
  const e = $('gcan');
  e.width = w;
  e.height = h;
  e.style.width = w * k + 'px';
  e.style.height = h * k + 'px';
  gg = e.getContext('2d');
  gg.imageSmoothingEnabled = false;
  for (const c of [gScene, gBack, gFog, gMix]) {
    c.canvas.width = w;
    c.canvas.height = h;
    c.imageSmoothingEnabled = false;
  }
  gSmall.canvas.width = Math.ceil(w / 9);
  gSmall.canvas.height = Math.ceil(h / 9);
  glass.hy = Math.round(h * 0.5); // 地平线
  paintBackdrop();
  refog();
}
// 起雾：下面浓，上面淡
function refog(a = 1) {
  const { w, h } = glass,
    g = gFog;
  g.globalCompositeOperation = 'source-over';
  for (let y = 0; y < h; y += 2) {
    g.fillStyle = `rgba(255,255,255,${a * clamp(0.9 + (y / h) * 0.2, 0, 1)})`;
    g.fillRect(0, y, w, 2);
  }
}
// 不动的远景：天空、楼群、霓虹招牌
function paintBackdrop() {
  const g = gBack,
    f = art(g),
    { w, h, hy } = glass,
    on = lit('w');
  ['#120f2e', '#1a1640', '#261c54', '#3a2566', '#542f74', '#743a7c'].forEach((c, i) =>
    f(c, 0, Math.floor((i * hy) / 6), w, Math.ceil(hy / 6) + 1),
  );
  const block = (x, b, tall, c, e, s) => {
    f(c, x, hy - tall, b, tall);
    f(e, x, hy - tall, b, 1);
    f(e, x, hy - tall, 1, tall);
    for (let y = hy - tall + 4; y < hy - 8; y += 5)
      for (let u = 3; u < b - 3; u += 4)
        if (hash(u + s * 31, y) > (on ? 0.5 : 0.95))
          f(hash(y, u + s) > 0.72 ? '#a8e4ff' : hash(u, y) > 0.5 ? '#ffd58a' : '#f29e5c', x + u, y, 2, 3);
  };
  for (let i = 0, x = -6; x < w; i++) {
    const b = 16 + hash(i, 201) * 16;
    block(x | 0, b | 0, (hy * (0.45 + hash(i, 202) * 0.4)) | 0, '#221c4a', '#322a62', i);
    x += b - 2;
  }
  // 近处两排楼，路从中间通向远方
  const c = w / 2;
  glass.signs = [];
  for (const side of [-1, 1])
    for (let i = 3; i >= 0; i--) {
      const b = Math.round(w * (0.1 + (3 - i) * 0.045)),
        inner = w * (0.09 + (3 - i) * 0.085),
        x = Math.round(side < 0 ? c - inner - b : c + inner),
        tall = Math.min(hy - 3, Math.round(hy * (0.55 + (3 - i) * 0.12 + hash(i, side + 5) * 0.1)));
      block(x, b, tall, i & 1 ? '#1c1740' : '#251e50', '#3c3270', i * 7 + side);
      // 竖招牌
      const words = [
          ['ラーメン', '#ff4f6a'],
          ['カラオケ', '#3fe0ff'],
          ['ホテル', '#ff9ad0'],
          ['スシ', '#ffd23f'],
          ['タコヤキ', '#ff9a3f'],
          ['ゲーム', '#4dffb8'],
          ['コーヒー', '#ffb84a'],
          ['ビール', '#a46bff'],
        ],
        [s, col] = words[(i * 2 + (side > 0 ? 1 : 0)) % 8],
        sx = side < 0 ? x + b - 11 : x + 1,
        sy = hy - tall + 8;
      glass.signs.push({ x: sx, y: sy, s, c: col, n: i * 3 + side });
      // 横灯箱和一楼的店
      f(on ? '#fff0c8' : '#2a2850', x + 1, hy - 9, b - 2, 9);
      for (let u = 2; u < b - 3; u += 4)
        f(on ? ['#ff7a5f', '#ffd23f', '#5fc9a0', '#6ab0ff'][(u + i) & 3] : '#22204a', x + u, hy - 6, 3, 5);
      f(on ? col : '#2a2850', x + 1, hy - 13, b - 2, 4);
    }
  // 路面
  for (let y = hy; y < h; y++) {
    const k = (y - hy) / (h - hy);
    f(`rgb(${34 + k * 14},${31 + k * 12},${62 + k * 16})`, 0, y, w, 1);
    if (y === hy) f('#5a5484', 0, y, w, 1);
  }
  // 斑马线：近大远小
  const zone = (a, b, col) => {
    for (let y = hy + Math.round((h - hy) * a); y < hy + (h - hy) * b; y++) {
      const z = (y - hy) / (h - hy);
      for (let i = -14; i < 14; i++) {
        const x0 = c + (i + 0.02) * z * w * 0.2,
          x1 = c + (i + 0.56) * z * w * 0.2;
        if (x1 > 0 && x0 < w) f(col, Math.round(x0), y, Math.round(x1) - Math.round(x0), 1);
      }
    }
  };
  zone(0.1, 0.17, '#8f8ab4');
  zone(0.3, 0.52, '#b0aace');
  // 近处的人行道
  const cy = hy + Math.round((h - hy) * 0.66);
  f('#6a6490', 0, cy, w, 2);
  f('#3e3966', 0, cy + 2, w, h - cy);
  for (let y = cy + 5; y < h; y += 6) f('#4a4474', 0, y, w, 1);
  glass.lit = on;
}
function drawBrolly(g, x, y, r, c) {
  for (let i = 0; i < r; i++) {
    const w = Math.round(Math.sqrt(r * r - (r - i) ** 2) * 1.12);
    g.fillStyle = c;
    g.fillRect(x - w, y + i, w * 2 + 1, 1);
    g.fillStyle = 'rgba(20,10,50,.25)';
    g.fillRect(x + (w >> 1), y + i, w - (w >> 1) + 1, 1);
    g.fillStyle = 'rgba(255,255,255,.4)';
    g.fillRect(x - (w >> 1), y + i, 1, 1);
  }
}
function drawWalker(g, p) {
  const { w, h, hy } = glass,
    y = Math.round(hy + (h - hy) * p.z),
    k = p.z > 0.55 ? 2 : 1,
    x = Math.round(p.x),
    f = Math.floor(p.ph) % 4,
    im = humanSprite('c' + p.o, ['a', 'stand', 'b', 'stand'][f], p.back, p.way < 0, false),
    H = im.height * k,
    top = y - H + (f & 1 ? 0 : k);
  // 湿地上的倒影
  g.globalAlpha = 0.22;
  g.save();
  g.translate(0, y * 2);
  g.scale(1, -1);
  g.drawImage(im, 0, 0, im.width, im.height, x - 8 * k, top, im.width * k, H);
  g.restore();
  g.globalAlpha = 1;
  g.drawImage(im, 0, 0, im.width, im.height, x - 8 * k, top, im.width * k, H);
  if (p.umb && st.rain > 0.04) {
    g.fillStyle = '#d8dcec';
    g.fillRect(x + 6 * k * p.way, top - 5 * k, k, 20 * k);
    drawBrolly(g, x + 2 * k * p.way, top - 8 * k, 12 * k, BROLLY[p.u]);
  } else if (xmas() && p.u % 3 === 0) g.drawImage(HAT, x - 5 * k, top - 4 * k, 9 * k, 7 * k);
}
function drawSideCar(g, c) {
  const { h, hy } = glass,
    y = Math.round(hy + (h - hy) * c.z),
    x = Math.round(c.x),
    d = c.way,
    f = (k, a, b, w, hh) => {
      g.fillStyle = k;
      g.fillRect(d > 0 ? x + a : x - a - w, y + b, w, hh);
    };
  f('rgba(6,4,24,.5)', -34, -1, 68, 3);
  if (c.k === 'taxi' || c.k === 'car') {
    f(c.c, -32, -14, 64, 10);
    f(c.c, -20, -23, 34, 10);
    f('rgba(255,255,255,.3)', -20, -23, 34, 1);
    f('rgba(255,255,255,.25)', -32, -14, 64, 1);
    f('rgba(10,5,40,.3)', -32, -7, 64, 3);
    f('#8fc4e4', -17, -21, 13, 7);
    f('#8fc4e4', -2, -21, 13, 7);
    f('#3a2a3a', 4, -19, 4, 5);
    if (c.k === 'taxi') (f('#fff4b0', -6, -27, 10, 4), f('#e8303f', -30, -11, 60, 2));
  } else {
    // 巴士
    f(c.c, -46, -36, 92, 32);
    f('#fff4e4', -46, -24, 92, 3);
    for (let i = 0; i < 6; i++) {
      f('#ffeeb8', -42 + i * 15, -34, 12, 9);
      if (i % 2) f('#4a3a58', -39 + i * 15, -31, 5, 6);
    }
  }
  const L = c.k === 'bus' ? 46 : 32;
  for (const a of [-L + 8, L - 18]) (f('#12101e', a, -7, 10, 8), f('#8a90a8', a + 3, -4, 4, 3));
  f('#fff8d8', L - 3, -12, 4, 4);
  f('#ff3b4e', -L, -12, 3, 4);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    g.globalAlpha = 0.1;
    f('#fff0c0', L, -12 + (i >> 1), 12 + i * 7, 3 + i);
  }
  g.globalAlpha = 0.25;
  f('#ff3b4e', -L - 2, 2, 7, 12);
  f('#fff0c0', L - 6, 2, 9, 14);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
function paintScene() {
  const g = gScene,
    { w, h, hy, t } = glass,
    f = art(g);
  if (glass.lit !== lit('w')) paintBackdrop();
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.drawImage(gBack.canvas, 0, 0);
  // 正中的大屏幕，放的就是路口那块屏上的画面
  drawScreen(st.t);
  const bw = Math.round(w * 0.17),
    bh = Math.round(hy * 0.3),
    bx = Math.round(w / 2 - bw / 2),
    by = Math.round(hy * 0.42);
  f('#1a1538', bx - 4, by - 8, bw + 8, hy - by + 8);
  f('#3c3270', bx - 4, by - 8, bw + 8, 1);
  f('#0c0a1c', bx - 1, by - 1, bw + 2, bh + 2);
  g.drawImage(screen.canvas, 0, 0, SCR.w, SCR.h, bx, by, bw, bh);
  for (let y = by + bh + 5; y < hy - 4; y += 5)
    for (let x = bx; x < bx + bw - 2; x += 4) if (lit('n') && hash(x, y) > 0.4) f('#ffd58a', x, y, 2, 3);
  for (const s of glass.signs) {
    const on = lit('w') && !(Math.sin(t * 1.1 + s.n * 2) > 0.95 && Math.sin(t * 37) > 0),
      H = s.s.length * 9 + 4;
    f('#0e0b22', s.x, s.y, 11, H);
    f(on ? s.c : '#35305c', s.x, s.y, 11, 1);
    f(on ? s.c : '#35305c', s.x, s.y + H - 1, 11, 1);
    g.fillStyle = on ? s.c : '#35305c';
    [...s.s].forEach((c, n) => {
      const K = KANA[c];
      for (let i = 0; i < 49; i++)
        if (K?.[i] === '#') g.fillRect(s.x + 2 + (i % 7), s.y + 3 + n * 9 + ((i / 7) | 0), 1, 1);
    });
    if (on) {
      g.globalCompositeOperation = 'lighter';
      light(g, s.x + 5, s.y + H / 2, 22, s.c, 0.35);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
  }
  // 倒影：把上半边翻下来，一行一行晃
  g.globalCompositeOperation = 'lighter';
  const n = Math.min(h - hy, hy);
  for (let y = 0; y < n; y += 1) {
    g.globalAlpha = 0.42 * (1 - y / n) ** 1.4 * (0.35 + st.wet * 0.65);
    g.drawImage(
      g.canvas,
      0,
      hy - 1 - Math.floor(y * 0.92),
      w,
      1,
      Math.round(Math.sin(y * 0.5 + t * 3.2) * (1 + y * 0.03)),
      hy + y,
      w,
      1,
    );
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  const all = [
    ...glass.walkers.map((p) => [p.z, () => drawWalker(g, p)]),
    ...glass.cars.map((c) => [c.z, () => drawSideCar(g, c)]),
  ];
  all.sort((a, b) => a[0] - b[0]);
  let wet = false;
  for (const [z, fn] of all) {
    if (z > 0.6 && !wet) ((wet = true), sky(0.6));
    fn();
  }
  sky(1);
  function sky(k) {
    if (st.rain < 0.02) return;
    if (xmas()) {
      if (k === 1) drawSnow(g, st.rain * 0.6, { x: 0, y: 0, w, h });
      return;
    }
    g.fillStyle = '#c4dcff';
    for (let i = 0; i < st.rain * 170 * k; i++) {
      const v = 260 + hash(i, 3) * 160;
      g.globalAlpha = 0.16 + hash(i, 4) * 0.3;
      g.fillRect(mod(hash(i, 1) * w - t * 30, w) | 0, mod(hash(i, 2) * h + t * v, h) | 0, 1, (4 + hash(i, 5) * 8) | 0);
    }
    for (let i = 0; i < st.rain * 70 * k; i++) {
      const q = t * 2.4 + hash(i, 6) * 9,
        m = Math.floor(q),
        e = q - m,
        x = (hash(i, m) * w) | 0,
        y = (hy + 6 + hash(m, i) * (h - hy)) | 0;
      g.globalAlpha = 0.6 * (1 - e);
      const r = 1 + ((e * 4) | 0);
      g.fillRect(x - r, y, 1, 1);
      g.fillRect(x + r, y, 1, 1);
      g.fillRect(x - r + 1, y + 1, r * 2 - 1, 1);
    }
    g.globalAlpha = 1;
  }
}

// ---------- 雾 ----------
function wipe(x0, y0, x1, y1, r = 5) {
  const g = gFog,
    n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.5));
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n,
      y = y0 + ((y1 - y0) * i) / n;
    for (let q = -r; q <= r; q++) {
      const k = Math.sqrt(r * r - q * q);
      g.fillRect(Math.round(x - k), Math.round(y + q), Math.round(k * 2), 1);
    }
  }
  g.globalCompositeOperation = 'source-over';
}
function stepFog(dt) {
  const { w, h } = glass;
  // 慢慢又蒙上一层
  if ((glass.grow += dt) > 0.5) {
    glass.grow = 0;
    gFog.fillStyle = `rgba(255,255,255,${0.007 + (glass.food ? 0.004 : 0)})`;
    gFog.fillRect(0, 0, w, h);
  }
  if (glass.breath > 0) {
    glass.breath -= dt;
    const r = (1 - glass.breath) * Math.min(w, h) * 0.42,
      k = gFog.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, Math.max(1, r));
    k.addColorStop(0, 'rgba(255,255,255,.16)');
    k.addColorStop(1, 'rgba(255,255,255,0)');
    gFog.fillStyle = k;
    gFog.fillRect(0, 0, w, h);
  }
  // 擦过的地方会聚成水珠往下淌
  for (const d of glass.drips) {
    if ((d.wait -= dt) > 0) continue;
    const y = d.y;
    d.y += d.v * dt * (0.4 + Math.abs(Math.sin(d.y * 0.21 + d.s)) * 1.2);
    d.x += Math.sin(d.y * 0.3 + d.s) * 0.12;
    wipe(d.x, y, d.x, d.y, 1);
    d.len -= d.y - y;
  }
  glass.drips = glass.drips.filter((d) => d.len > 0 && d.y < h);
  // 外面的雨珠
  if (!xmas() && glass.beads.length < 30 + st.rain * 90 && Math.random() < dt * (4 + st.rain * 40))
    glass.beads.push({ x: rnd(w), y: rnd(h * 0.8), r: rnd() < 0.25 ? 2 : 1, v: 0, life: rnd(3, 14) });
  for (const b of glass.beads) {
    if ((b.life -= dt) < 0 && !b.v) b.v = rnd(20, 60);
    b.y += b.v * dt;
  }
  glass.beads = glass.beads.filter((b) => b.y < h);
}

// ---------- 桌上的吃的 ----------
const noodleTime = 24; // 等多久（真实秒数），显示成三分钟
function nextFood() {
  const id = takeFromBag(edible);
  Object.assign(glass, { food: id, left: id ? 5 : 0, wait: id && isCup(id) ? noodleTime : 0, sip: 0 });
  if (!id) return glassSay('桌上空空的。去货架上拿点吃的再来');
  if (isCup(id)) {
    rumble(2.4, 1300, 0.2, 0.4, 'bandpass');
    glassSay(`撕开盖子，冲上热水。${goodName(id)}，等三分钟`);
  } else glassSay(`打开了${goodName(id)}`);
}
function eatFood() {
  const id = glass.food;
  if (!id) return nextFood();
  if (glass.wait > 0) return glassSay(pick(['还没好。先看会儿雨', '盖子缝里冒出一缕香味', '再等等，面还是硬的']));
  glass.left--;
  glass.sip = 0.5;
  const drink = ['bottle', 'can', 'carton'].includes(GOODS[id]?.[0]);
  if (isCup(id) || id === 'soba') rumble(0.5, 2300, 0.2, 0.1, 'bandpass');
  else if (drink) for (let i = 0; i < 3; i++) rumble(0.09, 380, 0.7, 0.02, 'lowpass', i * 0.17);
  else for (let i = 0; i < 3; i++) rumble(0.05, 2800, 0.16, 0.004, 'bandpass', i * 0.13);
  if (glass.left > 0)
    return glassSay(
      pick(
        isCup(id)
          ? ['吸溜——', '好烫！', '汤也很好喝', '眼镜都起雾了']
          : drink
            ? ['咕嘟咕嘟', '啊——', '一口下去，整个人都松了']
            : ['好吃', '嗯，就是这个味道', '不知不觉又咬了一口'],
      ),
    );
  glassSay(isCup(id) ? '连汤都喝完了。身上暖暖的' : `${goodName(id)}吃完了`);
  glass.food = null;
}
function drawFood(g) {
  const { w, h, t } = glass,
    top = h - deskH(),
    k = 3,
    x = Math.round(w / 2 - (w > 300 ? 60 : 44)),
    y = top + 14 - GOOD_H * k + (glass.sip > 0 ? -Math.round(Math.sin(glass.sip * 6.28) * 6) : 0),
    id = glass.food;
  if (!id) return;
  const im = goodSprite(id),
    cut =
      isCup(id) || ['bottle', 'can', 'carton'].includes(GOODS[id]?.[0]) || id === 'oden'
        ? 0
        : ((5 - glass.left) * GOOD_H) / 7;
  g.fillStyle = 'rgba(40,20,30,.3)';
  g.fillRect(x + 6, top + 12, GOOD_W * k - 10, 4);
  // 能咬的东西从上往下变少
  g.drawImage(im, 0, cut, GOOD_W, GOOD_H - cut, x, y + cut * k, GOOD_W * k, (GOOD_H - cut) * k);
  if (isCup(id)) {
    const ry = y + (GOODS[id][0] === 'bowl' ? 15 : 9) * k;
    if (glass.wait > 0) {
      // 盖子上压着筷子
      g.fillStyle = '#e8c890';
      g.fillRect(x - 4, ry - 3, GOOD_W * k + 6, 3);
      g.fillStyle = '#c9a060';
      g.fillRect(x - 4, ry - 1, GOOD_W * k + 6, 1);
    } else {
      g.fillStyle = '#c97a2f';
      g.fillRect(x + 10, ry, GOOD_W * k - 20, 5);
      g.fillStyle = '#ffe08a';
      for (let i = 0; i < 9; i++) g.fillRect(x + 11 + i * 3.6, ry + (i & 1), 3, 2);
      g.fillStyle = '#e8c890';
      for (const a of [0, 5]) for (let i = 0; i < 24; i++) g.fillRect(x + 34 + a + i * 0.5, ry - 2 - i, 2, 1);
    }
  }
  if (isCup(id) || id === 'oden' || id === 'coffee') {
    g.fillStyle = '#ffffff';
    const thin = glass.wait > 0 ? 0.5 : 1;
    for (let i = 0; i < 26; i++) {
      const p = (t * 0.32 + i / 26) % 1;
      g.globalAlpha = 0.3 * (1 - p) * thin;
      const r = 2 + p * 6;
      g.fillRect(x + 26 + (hash(i, 2) - 0.5) * 28 + Math.sin(p * 6 + i) * 6 - r / 2, y + 26 - p * 70, r, r);
    }
    g.globalAlpha = 1;
  }
}
const deskH = () => Math.max(30, Math.round(glass.h * 0.19));
function glassSay(s) {
  $('gmsg').textContent = s;
  glass.said = glass.t;
}

function renderGlass() {
  const { w, h, t } = glass;
  paintScene();
  // 雾的后面是一片化开的光
  gSmall.imageSmoothingEnabled = true;
  gSmall.globalAlpha = 1;
  gSmall.drawImage(gScene.canvas, 0, 0, gSmall.canvas.width, gSmall.canvas.height);
  const m = gMix;
  m.globalCompositeOperation = 'source-over';
  m.globalAlpha = 1;
  m.imageSmoothingEnabled = true;
  m.clearRect(0, 0, w, h);
  m.drawImage(gSmall.canvas, 0, 0, w, h);
  m.fillStyle = shopDark() ? 'rgba(120,130,190,.2)' : 'rgba(214,224,250,.3)';
  m.fillRect(0, 0, w, h);
  m.fillStyle = 'rgba(255,255,255,.16)';
  for (let i = 0; i < 420; i++) m.fillRect((hash(i, 31) * w) | 0, (hash(i, 32) * h) | 0, 1, 1);
  m.globalCompositeOperation = 'destination-in';
  m.drawImage(gFog.canvas, 0, 0);
  const g = gg;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.drawImage(gScene.canvas, 0, 0);
  g.drawImage(m.canvas, 0, 0);
  for (const b of glass.beads) {
    g.fillStyle = 'rgba(230,242,255,.75)';
    g.fillRect(b.x | 0, b.y | 0, b.r, b.r + (b.v ? 2 : 0));
    g.fillStyle = 'rgba(20,16,60,.3)';
    g.fillRect(b.x | 0, (b.y | 0) + b.r + (b.v ? 2 : 0), b.r, 1);
  }
  if (storm.light > 0.02) {
    g.fillStyle = `rgba(205,215,255,${storm.light * 0.4})`;
    g.fillRect(0, 0, w, h);
  }
  // 玻璃上映出店里的灯管
  if (!shopDark()) {
    g.globalAlpha = 0.09;
    g.fillStyle = '#ffffff';
    for (const [a, b] of [
      [0.08, 0.05],
      [0.56, 0.08],
    ])
      for (let i = 0; i < w * 0.3; i++) g.fillRect((a * w + i) | 0, (b * h + i * 0.12) | 0, 1, 4);
    g.globalAlpha = 1;
  }
  // 木头吧台
  const top = h - deskH(),
    f = art(g),
    dk = shopDark();
  f(dk ? '#4a3850' : '#e0b078', 0, top, w, deskH());
  f(dk ? '#6a5468' : '#f4d09c', 0, top, w, 2);
  f(dk ? '#2f2438' : '#a06c3c', 0, h - 7, w, 7);
  for (let i = 0; i < 7; i++)
    f(dk ? '#43324a' : '#d4a26a', hash(i, 41) * w - 30, top + 5 + i * 4, 50 + hash(i, 42) * 80, 1);
  if (here(cat)) {
    // 小花也坐到旁边来看
    const im = catSprite('sit', true, t % 3.9 < 0.13),
      x = Math.round(w / 2 + (w > 300 ? 62 : 46) - im.width * 1.5),
      y = top + 12 - im.height * 3;
    f('rgba(40,20,30,.3)', x + im.width * 1.5 - 30, top + 9, 60, 4);
    g.drawImage(im, x, y, im.width * 3, im.height * 3);
    drawCatHat(g, im, x, y, 3);
  }
  drawFood(g);
}
function stepGlass(dt) {
  if (!glass.on) return;
  const G0 = glass,
    { w } = G0;
  G0.t += dt;
  G0.sip = Math.max(0, G0.sip - dt);
  if (G0.wait > 0) {
    G0.wait -= dt;
    const left = Math.max(0, Math.ceil((G0.wait / noodleTime) * 180));
    $('geat').textContent =
      G0.wait > 0 ? `还有 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '开吃';
    if (G0.wait <= 0) {
      glassSay('掀开盖子，热气糊了一脸');
      G0.breath = 0.8;
      blip();
    }
  } else {
    const s = G0.food
      ? ['bottle', 'can', 'carton'].includes(GOODS[G0.food]?.[0])
        ? '喝一口'
        : '吃一口'
      : bag.list.some(edible)
        ? '拿出吃的'
        : '没吃的了';
    if ($('geat').textContent !== s) $('geat').textContent = s;
  }
  // 行人和车
  if (G0.walkers.length < clamp(w / 13, 14, 30)) {
    const way = pick([-1, 1]),
      far = Math.random();
    G0.walkers.push({
      o: (Math.random() * 8) | 0,
      u: (Math.random() * 8) | 0,
      umb: Math.random() < 0.8,
      z: far < 0.4 ? rnd(0.1, 0.18) : far < 0.88 ? rnd(0.32, 0.52) : rnd(0.72, 0.8),
      way,
      back: Math.random() < 0.3,
      x: G0.t < 0.5 ? rnd(w) : way > 0 ? -40 : w + 40,
      ph: rnd(4),
      v: rnd(0.8, 1.3),
    });
  }
  for (const p of G0.walkers) {
    p.x += p.way * p.v * (10 + p.z * 30) * dt;
    p.ph += dt * p.v * 5;
  }
  G0.walkers = G0.walkers.filter((p) => p.x > -60 && p.x < w + 60);
  if ((G0.carIn -= dt) < 0) {
    G0.carIn = rnd(3, 8);
    const way = pick([-1, 1]),
      k = pick(['taxi', 'car', 'car', 'bus']);
    G0.cars.push({
      k,
      way,
      z: way > 0 ? 0.62 : 0.25,
      x: way > 0 ? -70 : w + 70,
      v: rnd(70, 130),
      c: k === 'taxi' ? '#f4b83f' : k === 'bus' ? '#4f9ac8' : pick(['#e8edf6', '#3a4058', '#c83a4a', '#5a7ac8']),
    });
    if (way > 0) rumble(1.8, 420, 0.3, 0.8);
  }
  for (const c of G0.cars) c.x += c.way * c.v * dt;
  G0.cars = G0.cars.filter((c) => c.x > -160 && c.x < w + 160);
  stepFog(dt);
  renderGlass();
  $('gmsg').classList.toggle('on', G0.t - G0.said < 3.2);
}

function openGlass() {
  Object.assign(glass, {
    on: true,
    t: 0,
    walkers: [],
    cars: [],
    drips: [],
    beads: [],
    carIn: 1.5,
    food: null,
    wait: 0,
    breath: 0,
  });
  sizeGlass();
  $('glass').hidden = false;
  document.body.classList.add('atglass');
  glassSay(xmas() ? '玻璃上蒙着一层雾。用手指擦擦看，外面在下雪' : '玻璃上蒙着一层雾。用手指擦擦看');
}
function closeGlass() {
  if (!glass.on) return;
  // 没吃完的收回袋子
  if (glass.food && glass.left === 5) (bag.list.push(glass.food), saveBag());
  glass.on = false;
  $('glass').hidden = true;
  document.body.classList.remove('atglass');
  if (me.act === 'glass') standUp();
}
function initGlass() {
  const e = $('gcan'),
    at = (v) => [v.clientX / glass.k, v.clientY / glass.k];
  e.addEventListener('pointerdown', (v) => {
    e.setPointerCapture(v.pointerId);
    const [x, y] = at(v),
      top = glass.h - deskH();
    if (y > top - 60 && Math.abs(x - glass.w / 2 + (glass.w > 300 ? 33 : 17)) < 27 && glass.food) return eatFood();
    if (here(cat) && y > top - 42 && x > glass.w / 2 + 18 && x < glass.w / 2 + 80)
      return (sound.meow?.(2), glassSay('小花盯着窗外，尾巴尖一下一下地动'));
    if (y > top) return;
    glass.last = [x, y];
    wipe(x, y, x, y);
  });
  e.addEventListener('pointermove', (v) => {
    if (!glass.last) return;
    const [x, y] = at(v),
      [a, b] = glass.last;
    wipe(a, b, x, y);
    if (Math.random() < 0.05)
      glass.drips.push({ x, y: y + 4, v: rnd(8, 22), len: rnd(14, 60), wait: rnd(0.6, 3), s: rnd(9) });
    if (Math.hypot(x - a, y - b) > 3 && Math.random() < 0.12) rumble(0.08, 2100, 0.05, 0.02, 'bandpass');
    glass.last = [x, y];
  });
  for (const k of ['pointerup', 'pointercancel']) e.addEventListener(k, () => (glass.last = null));
  $('geat').onclick = eatFood;
  $('gfog').onclick = () => {
    glass.breath = 1;
    rumble(0.9, 900, 0.18, 0.3, 'bandpass');
    glassSay('哈——');
  };
  $('gup').onclick = closeGlass;
  addEventListener('resize', () => glass.on && sizeGlass());
}

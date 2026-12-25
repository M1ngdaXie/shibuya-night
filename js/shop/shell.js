// 便利店的外壳：白墙、亮地砖、朝街的大玻璃，和一层会掀开的店面
const MART = { x0: -6, x1: 190, y0: -6, y1: 164, h: 98 }; // 外墙
const SDOOR = { x: 24, w: 34, h: 58 }; // 自动门，开在左前方的面上
const SWIN = { y: 10, w: 104, z: 24, h: 50 }; // 左墙的大玻璃
let martC = null,
  frontC = null,
  yardC = null;
const streetC = canvas(SWIN.w, SWIN.h);
const FRONT_OY = 150;

// 任何文字都能变成硬边像素字
const textC = new Map();
function pixText(str, px, col) {
  const id = str + px + col;
  if (textC.has(id)) return textC.get(id);
  // 小字用细一点的笔画，不然糊成一团
  const font = `${px < 14 ? '' : 'bold '}${px}px "Hiragino Sans", "PingFang SC", "Noto Sans CJK SC", sans-serif`,
    m = canvas(4, 4);
  m.font = font;
  const w = Math.ceil(m.measureText(str).width) + 2,
    g = canvas(w, px + 4);
  g.font = font;
  g.textBaseline = 'middle';
  g.fillStyle = col;
  g.fillText(str, 1, px / 2 + 2);
  const im = g.getImageData(0, 0, w, px + 4);
  for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > (px < 14 ? 96 : 110) ? 255 : 0;
  g.putImageData(im, 0, 0);
  textC.set(id, g.canvas);
  return g.canvas;
}
// 沿着墙走的字：每个字正着写，只让字和字之间错开，小字号才认得出来
function upright([x, y, dir], z, str, px, col, step) {
  [...str].forEach((c, n) => {
    const m = n * step + step / 2,
      X = dir > 0 ? x + m : x,
      Y = dir > 0 ? y : y - m,
      im = pixText(c, px, col);
    P.g.drawImage(im, Math.round(X - Y - im.width / 2) + P.ox, Math.floor((X + Y) / 2) + P.oy - z - im.height + 1);
  });
}
const upABC = ([x, y, dir], z, str, k, col) => {
  P.g.fillStyle = col;
  [...str].forEach((c, n) => {
    const m = n * 4 * k + 1.5 * k,
      X = dir > 0 ? x + m : x,
      Y = dir > 0 ? y : y - m;
    glyphs(c, k, (a, b, w, h) =>
      P.g.fillRect(Math.round(X - Y - 1.5 * k) + P.ox + a, Math.floor((X + Y) / 2) + P.oy - z - 5 * k + b, w, h),
    );
  });
};
// 店标：一只猫爪
function paw(put, u, v, c) {
  for (const [a, b, w, h] of [
    [2, 0, 5, 4],
    [1, 1, 7, 2],
    [0, 4, 2, 3],
    [3, 5, 2, 3],
    [5, 5, 2, 3],
    [8, 4, 2, 3],
  ])
    put(u + a, v + b, w, h, c);
}

function paintMart() {
  const { w, d, h } = ROOM;
  onL(0, 0, d, h, '#e4ecf6');
  onR(0, 0, w, h, '#f4f8fd');
  for (let y = 0; y < d; y += 16) onL(y, 0, 1, h, '#d2dcea');
  for (let x = 0; x < w; x += 16) onR(x, 0, 1, h, '#e2eaf4');
  // 墙顶一圈蓝带子
  for (const [put, len] of [
    [onL, d],
    [onR, w],
  ]) {
    put(0, 76, len, 15, '#3f8fd8');
    put(0, 75, len, 1, '#ff7aa8');
    put(0, 91, len, 3, '#d6e0ee');
    put(0, 0, len, 5, '#5a6a88');
    put(0, 5, len, 1, '#8a9ab8');
  }
  for (const [side, u, s] of [
    ['r', 14, '冷饮'],
    ['r', 60, '便当'],
    ['r', 120, '收银台'],
    ['l', 22, '窗边座'],
    ['l', 108, '全天营业'],
  ])
    upright(side === 'r' ? [u, 0, 1] : [0, ROOM.d - u, -1], 77, s, 11, '#ffffff', 13);
  // 收银台背后：矮柜、香烟架一样的小格子、菜单灯箱
  onR(104, 6, 80, 18, '#c8d4e4');
  onR(104, 23, 80, 2, '#8a9ab8');
  for (let i = 0; i < 9; i++)
    for (let r = 0; r < 4; r++) {
      onR(
        108 + i * 4,
        32 + r * 7,
        3,
        5,
        ['#e8f0ff', '#ff8a7a', '#7fc8a8', '#ffd070', '#8ab0f0', '#d0a8e8'][(i * 3 + r * 5) % 6],
      );
      onR(108 + i * 4, 34 + r * 7, 3, 1, '#ffffff');
    }
  onR(106, 30, 40, 1, '#8a9ab8');
  onR(106, 60, 40, 1, '#8a9ab8');
  for (const [x, c, e] of [
    [150, '#ffb84a', '#d9502f'],
    [162, '#fff4e0', '#e8a03f'],
    [174, '#7a3a24', '#ffd84f'],
  ]) {
    onR(x, 46, 10, 26, '#fffaf0');
    onR(x + 1, 55, 8, 15, c);
    onR(x + 2, 58, 6, 6, e);
    onR(x + 2, 60, 2, 2, '#ffffff');
    onR(x + 1, 50, 6, 1, '#8a6a58');
    onR(x + 1, 48, 4, 1, '#e8304a');
  }
  // 微波炉和咖啡机
  onR(152, 25, 14, 11, '#4a5468');
  onR(153, 26, 9, 9, '#1f2838');
  onR(154, 28, 7, 4, '#ffb84a');
  onR(163, 32, 2, 2, '#4dffb8');
  onR(170, 25, 11, 17, '#3a4254');
  onR(171, 35, 9, 5, '#8fd8f0');
  onR(173, 25, 5, 5, '#fff4e0');
  // 墙角变暗
  for (let i = 0; i < 9; i++) {
    const c = `rgba(40,60,110,${0.14 * (1 - i / 9)})`;
    onL(i * 2, 0, 2, h, c);
    onR(i * 2, 0, 2, h, c);
    onL(0, i, d, 1, c);
    onR(0, i, w, 1, c);
  }
  flat(-6, -6, w, 0, h, '#8a9ab8');
  flat(-6, 0, 0, d, h, '#8a9ab8');
  face({ x0: -6, x1: 0, y0: 0, y1: d }, 'l', 0, -4, 6, h + 4, '#7484a4');
  face({ x0: 0, x1: w, y0: -6, y1: 0 }, 'r', 0, -4, 6, h + 4, '#5f6e90');
}
function paintMartFloor() {
  const { w, d } = ROOM;
  flat(0, 0, w, d, 0, '#e2e8f0');
  for (let y = 0; y < d; y += 12)
    for (let x = 0; x < w; x += 12) {
      const k = hash(x, y);
      if (k > 0.5) flat(x, y, Math.min(w, x + 12), Math.min(d, y + 12), 0, k > 0.8 ? '#eef2f8' : '#dbe2ec');
    }
  for (let y = 0; y < d; y += 12) flat(0, y, w, y + 1, 0, '#ccd5e2');
  for (let x = 0; x < w; x += 12) flat(x, 0, x + 1, d, 0, '#ccd5e2');
  // 引导线：从门口到收银台
  flat(64, 50, 176, 52, 0, '#7fb8e8');
  for (const x of [118, 145, 172]) {
    flat(x - 6, 46, x + 6, 50, 0, '#3f8fd8');
    flat(x - 4, 47, x - 1, 49, 0, '#fff');
    flat(x + 1, 47, x + 4, 49, 0, '#fff');
  }
  // 门口的吸水垫
  flat(SDOOR.x, 134, SDOOR.x + SDOOR.w, d, 0, '#3a4a68');
  flat(SDOOR.x + 2, 136, SDOOR.x + SDOOR.w - 2, d, 0, '#4a5c80');
  for (let y = 138; y < d; y += 3) flat(SDOOR.x + 3, y, SDOOR.x + SDOOR.w - 3, y + 1, 0, '#40506f');
  paw((a, b, ww, hh, c) => flat(36 + a, 154 - b - hh, 36 + a + ww, 154 - b, 0, c), 0, 0, '#8fc0f0');
  // 地板厚度和前面剩下的矮墙
  const slab = { x0: -6, x1: 190, y0: -6, y1: 164 };
  flat(0, d, 190, 164, 0, '#aab6ca');
  flat(w, 0, 190, d, 0, '#aab6ca');
  face(slab, 'l', 0, -4, 196, 4, '#6a7898');
  face(slab, 'r', 0, -4, 170, 4, '#525f80');
}
// 店外：自行车、旗子、收纳箱、垃圾桶
function paintYard() {
  const at2 = (x, y) => at(x, y, -4);
  const bike = (x, y, c) => {
    const [s, q] = at2(x, y),
      g = P.g,
      f = (k, a, b, w, h) => {
        g.fillStyle = k;
        g.fillRect(s + a, q + b, w, h);
      };
    f('rgba(8,6,30,.4)', -12, 1, 26, 2);
    for (const a of [-8, 9])
      for (let i = 0; i < 34; i++) {
        const t = (i / 34) * 6.283;
        f('#1a1830', a + Math.round(Math.cos(t) * 6), -5 - a * 0.25 + Math.round(Math.sin(t) * 6), 1, 1);
        f('#c8d0e0', a + Math.round(Math.cos(t) * 5), -5 - a * 0.25 + Math.round(Math.sin(t) * 5), 1, 1);
      }
    for (let i = 0; i < 9; i++) f(c, -7 + i, -5 - i * 0.7, 2, 1);
    for (let i = 0; i < 10; i++) f(c, i - 1, -5 - i * 0.6, 2, 1);
    f(c, -5, -11, 10, 1);
    f(c, 8, -16, 1, 9);
    f('#2a2436', -7, -14, 5, 2);
    f('#2a2436', 6, -17, 4, 1);
    f('#8a7a68', 9, -16, 6, 5);
    f('#b8a488', 9, -16, 6, 1);
    f('#fff0b0', 12, -10, 2, 2);
  };
  // 右侧墙边一排
  bike(202, 28, '#e8f0ff');
  bike(202, 58, '#ff7a5f');
  bike(202, 88, '#4fb8a8');
  const flag = (x, y, c, e, str) => {
    const [s, q] = at2(x, y),
      g = P.g;
    g.fillStyle = 'rgba(8,6,30,.4)';
    g.fillRect(s - 5, q, 10, 2);
    g.fillStyle = '#4a5468';
    g.fillRect(s - 3, q - 3, 7, 4);
    g.fillStyle = '#dfe6f0';
    g.fillRect(s, q - 50, 1, 48);
    g.fillStyle = c;
    g.fillRect(s + 1, q - 49, 11, 40);
    g.fillStyle = e;
    g.fillRect(s + 1, q - 49, 11, 2);
    g.fillRect(s + 1, q - 11, 11, 2);
    [...str].forEach((k, i) => g.drawImage(pixText(k, 10, '#ffffff'), s, q - 48 + i * 12));
  };
  flag(110, 172, '#e8303f', '#ffd23f', '关东煮');
  flag(200, 118, '#2f8f6a', '#ffd23f', '热饭团');
  // 白色大收纳箱和分类垃圾桶
  q3(-2, 168, 20, 10, -4, 11, '#f0ece0', '#d8d2c4', '#b8b2a6');
  q3(-3, 167, 22, 12, 7, 3, '#fffaf0', '#e8e2d4', '#c8c2b6');
  for (const [x, c] of [
    [128, '#5fa8e8'],
    [138, '#7fc06a'],
    [148, '#e8a04a'],
  ]) {
    q3(x, 167, 9, 8, -4, 17, '#c8d2e0', '#a8b4c8', '#8a96b0');
    sideL(x + 1, 175, 0, 6, 7, 5, c);
    sideL(x + 3, 175, 0, 8, 3, 2, '#1a1c2c');
  }
}
// 可以整个掀开的店面和屋顶
function paintFront() {
  const b = MART,
    L = (u, v, w, h, c) => face(b, 'l', u, v, w, h, c),
    Rr = (u, v, w, h, c) => face(b, 'r', u, v, w, h, c),
    LW = 196,
    RW = 170;
  // 白瓷砖柱子
  const tile = (put, u, w, c, e) => {
    put(u, -4, w, 68, c);
    for (let v = 0; v < 64; v += 5) put(u, v, w, 1, e);
    for (let i = 3; i < w; i += 6) put(u + i, -4, 1, 68, e);
  };
  // 玻璃：半透明，能看见店里
  L(12, 0, 172, 62, 'rgba(170,215,255,.2)');
  Rr(12, 0, 146, 62, 'rgba(130,180,240,.24)');
  tile(L, 0, 14, '#eef2f8', '#cfd8e6');
  tile(L, 184, 12, '#eef2f8', '#cfd8e6');
  tile(Rr, 0, 14, '#c4cde0', '#a4b0ca');
  tile(Rr, 156, 14, '#c4cde0', '#a4b0ca');
  for (const u of [70, 108, 146]) L(u, -4, 2, 68, '#8fa0ba');
  for (const u of [50, 86, 122]) Rr(u, -4, 2, 68, '#74849f');
  L(64, -4, 120, 6, '#a8b6cc');
  Rr(14, -4, 142, 6, '#8593ae');
  // 腰线
  L(64, 22, 120, 3, '#3f8fd8');
  Rr(14, 22, 142, 3, '#2f74b8');
  // 玻璃上的海报
  const ad = (put, u, v, w, h, c, e) => {
    put(u, v, w, h, '#fff');
    put(u + 1, v + 1, w - 2, h - 2, c);
    put(u + 2, v + 4, w - 4, h >> 1, e);
    put(u + 2, v + h - 4, w - 5, 2, '#fff');
  };
  ad(L, 76, 28, 14, 20, '#e8402f', '#ffd23f');
  ad(L, 112, 30, 12, 17, '#ffb84a', '#fff4e0');
  ad(L, 128, 30, 12, 17, '#5fb88a', '#fff');
  ad(Rr, 20, 30, 14, 18, '#ff8ab0', '#fff0f4');
  ad(Rr, 92, 28, 16, 20, '#3f6fc8', '#ffe08a');
  for (let i = 0; i < 3; i++) L(90 + i * 24, 6 + i, 1, 40, 'rgba(255,255,255,.35)');
  // 门框
  L(SDOOR.x + 4, 0, 2, 62, '#8fa0ba');
  L(SDOOR.x + 6 + SDOOR.w, 0, 2, 62, '#8fa0ba');
  // 招牌：白、蓝、白、粉、白
  const sign = (put, w, k) => {
    const s = (a, c) => (k ? c : a);
    put(0, 62, w, 27, s('#ffffff', '#d4dcec'));
    put(0, 66, w, 17, s('#2f86dc', '#2468b4'));
    put(0, 63, w, 2, s('#ff6f9f', '#d8527f'));
    put(0, 89, w, 9, s('#a4b0c8', '#7f8ca8'));
    put(0, 97, w, 1, s('#d8e0ee', '#a4b0c8'));
    for (let u = 0; u < w; u += 28) put(u, 62, 1, 27, 'rgba(20,40,100,.14)');
  };
  sign(L, LW, 0);
  sign(Rr, RW, 1);
  const say = (side, u, k) => {
    const o = (v) => (side === 'l' ? [b.x0 + v, b.y1, 1] : [b.x1, b.y1 - v, -1]);
    upABC(o(u + 14), 69, 'HANA', k, '#ffffff');
    upABC(o(u + 14 + 17 * k), 69, 'MART', k, '#ffffff');
    paw((x, v, w, h, c) => face(b, side, x, v, w, h, c), u, 70, '#ffd84f');
  };
  say('l', 58, 2);
  say('r', 52, 2);
  upABC([b.x0 + 162, b.y1, 1], 72, '24H', 1, '#ffd84f');
  // 屋顶：空调外机和水箱
  flat(b.x0, b.y0, b.x1, b.y1, 98, '#5a6684');
  flat(b.x0 + 4, b.y0 + 4, b.x1 - 4, b.y1 - 4, 98, '#46506e');
  for (let i = 0; i < 400; i++) {
    const x = b.x0 + 6 + hash(i, 5) * 178,
      y = b.y0 + 6 + hash(i, 6) * 152;
    flat(x | 0, y | 0, (x | 0) + 3, (y | 0) + 1, 98, hash(i, 7) > 0.5 ? '#4e5978' : '#3f4864');
  }
  for (const [x, y] of [
    [20, 20],
    [48, 20],
    [120, 100],
  ]) {
    q3(x, y, 20, 14, 98, 12, '#c4cede', '#a4b0c6', '#8592ac');
    for (let i = 2; i < 18; i += 2) sideL(x + i, y + 14, 0, 100, 1, 8, '#7484a0');
  }
  q3(134, 24, 26, 26, 98, 18, '#b8c4d8', '#96a4bc', '#7886a2');
  // 屋顶上立着的大猫头招牌
  const s = 92 - 78 + P.ox,
    q = 85 + P.oy - 98,
    g = P.g;
  g.fillStyle = '#3a4258';
  g.fillRect(s - 14, q - 6, 2, 12);
  g.fillRect(s + 12, q - 6, 2, 12);
  const C = catSprite('sit', false, false);
  g.fillStyle = '#ffffff';
  g.fillRect(s - 26, q - 40, 52, 34);
  g.fillStyle = '#2f86dc';
  g.fillRect(s - 24, q - 38, 48, 30);
  g.drawImage(C, 0, 0, 15, 9, s - 15, q - 34, 30, 18);
  g.fillStyle = '#ff6f9f';
  g.fillRect(s - 24, q - 13, 48, 5);
}

function buildMart() {
  if (martC) return;
  const W = ROOM.w + ROOM.d + 100,
    H = ROOM.h + (ROOM.w + ROOM.d) / 2 + 110;
  martC = canvas(W, H);
  use(martC, SHELL_OX + 20, FRONT_OY);
  paintMart();
  paintMartFloor();
  yardC = canvas(W, H);
  use(yardC, SHELL_OX + 20, FRONT_OY);
  paintYard();
  frontC = canvas(W, H + 40);
  use(frontC, SHELL_OX + 20, FRONT_OY);
  paintFront();
}

// ---------- 大玻璃外面的街 ----------
const passers = [];
function drawStreet(t, rain) {
  const g = streetC,
    { w, h } = SWIN,
    f = art(g),
    on = lit('w');
  ['#1d1846', '#2c2258', '#48306e', '#6a3c78'].forEach((c, i) => f(c, 0, i * 6, w, 7));
  for (let i = 0; i < 11; i++) {
    const x = i * 10 - 2,
      b = 16 + hash(i, 12) * 18;
    f(i & 1 ? '#1f1a44' : '#2a2252', x, 36 - b, 10, b);
    for (let y = 38 - b; y < 34; y += 3)
      for (let k = 1; k < 9; k += 2)
        if (hash(i * 9 + k, y) > (on ? 0.45 : 0.93)) f(hash(y, k + i) > 0.7 ? '#9fdcff' : '#ffcf7a', x + k, y, 1, 2);
  }
  if (on) {
    for (const [x, y, a, b, c] of [
      [8, 12, 4, 15, '#ff4f9a'],
      [30, 18, 12, 5, '#3fe0ff'],
      [52, 9, 5, 18, '#ffd23f'],
      [74, 16, 14, 6, '#4dffb8'],
      [94, 10, 4, 14, '#ff6b4a'],
    ]) {
      const dim = Math.sin(t * 1.3 + x) > 0.96;
      f(dim ? '#4a2a58' : c, x, y, a, b);
      f('rgba(20,10,40,.75)', x + 1, y + 1, a - 2, b - 2);
      f(dim ? '#4a2a58' : c, x + 1 + (a > 6 ? Math.floor(t * 4) % (a - 4) : 0), y + 2, 2, b - 4);
    }
  }
  // 湿路面和倒影
  f('#1c1938', 0, 34, w, h - 34);
  f('#4a4668', 0, 34, w, 1);
  g.globalAlpha = 0.35;
  for (let y = 0; y < 15; y++)
    g.drawImage(g.canvas, 0, 32 - y, w, 1, Math.round(Math.sin(y * 0.9 + t * 3) * 1.4), 35 + y, w, 1);
  g.globalAlpha = 1;
  // 车灯掠过
  for (let i = 0; i < 2; i++) {
    const x = mod(t * (38 + i * 13) * (i ? -1 : 1) + i * 130, 260) - 60,
      c = ['#d83f4f', '#e8edf4'][i];
    f(c, x, 34 + i * 4, 26, 5);
    f(c, x + 6, 31 + i * 4, 13, 3);
    f('#9fd8f0', x + 7, 32 + i * 4, 11, 2);
    f('#0f0c1c', x + 3, 38 + i * 4, 4, 2);
    f('#0f0c1c', x + 19, 38 + i * 4, 4, 2);
    f(i ? '#ff4050' : '#fff4c0', i ? x + 25 : x + 25, 35 + i * 4, 2, 2);
    f(i ? '#fff4c0' : '#ff4050', x - 1, 35 + i * 4, 2, 2);
  }
  if (!passers.length)
    for (let i = 0; i < 7; i++) passers.push(Object.assign(newPerson(), { st: 'in', u: rnd(w), way: i & 1 ? 1 : -1 }));
  for (const [i, p] of passers.entries()) {
    const u = mod(p.u + p.way * t * (7 + i), w + 30) - 15;
    Object.assign(p, { x: u, y: 0, hx: p.way, hy: 0, ph: t * 3 + i, open: rain > 0.05 ? 1 : 0 });
    if (p.way < 0) p.hy = 1.01;
    drawPerson(g, p, 0, Math.round(47 - u / 2 + (i % 3)));
  }
  if (rain > 0.02) {
    g.fillStyle = 'rgba(200,220,255,.5)';
    for (let i = 0; i < rain * 40; i++)
      if (xmas())
        g.fillRect(mod(hash(i, 1) * w + Math.sin(t + i) * 4, w), mod(hash(i, 2) * h + t * (9 + (i % 5)), h), 1, 1);
      else g.fillRect((hash(i, 1) * w) | 0, mod(hash(i, 2) * h + t * (90 + (i % 5) * 12), h) | 0, 1, 3);
  }
  // 玻璃下沿的雾气
  for (let y = 0; y < 14; y++) f(`rgba(220,236,255,${0.03 + y * 0.016})`, 0, h - 14 + y, w, 1);
}
function drawShopWindow(g, ox, oy, t) {
  drawStreet(t, st.rain);
  const { y, w, z, h } = SWIN;
  blitOnLeft(g, streetC.canvas, y, z, w, h, ox, oy);
  use(g, ox, oy);
  for (let i = 0; i < 10; i++) onL(y + 30 + i, z + 6 + i * 3, 2, 10, 'rgba(255,255,255,.12)');
  onL(y - 2, z - 2, w + 4, 2, '#8fa0ba');
  onL(y - 2, z + h, w + 4, 2, '#8fa0ba');
  for (const a of [-2, 34, 69, w]) onL(y + a, z, 2, h, '#a8b6cc');
}

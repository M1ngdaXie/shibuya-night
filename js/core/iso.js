// 基础工具：随机数、噪声、画布、等距投影与面绘制

// 主循环、镜头与操作
const $ = (id) => document.getElementById(id);

// 等距投影与像素绘制工具。世界坐标：x 朝右下，y 朝左下，z 朝上；1 单位 = 1 像素。
const WW = 960,
  WH = 680; // 整个场景的像素尺寸

const CX = 480,
  CY = 360; // 路口中心在场景中的位置

const R = 88; // 马路半宽

const WALK = 22; // 人行道宽

const B = R + WALK; // 建筑红线

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

const pick = (a) => a[(Math.random() * a.length) | 0];

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// 带种子的随机数，保证每次打开城市都一样
let seed = 7;

const sr = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const spick = (a) => a[(sr() * a.length) | 0];

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return g;
}

// 当前画笔：g 目标画布，ox/oy 原点偏移，m 是否画成地面上的镜像
const P = { g: null, ox: CX, oy: CY, m: false };

function use(g, ox = CX, oy = CY, m = false) {
  P.g = g;
  P.ox = ox;
  P.oy = oy;
  P.m = m;
}

// 在盒子的竖直面上画矩形。side 'l' 是朝左下的面，'r' 是朝右下的面。u 从左到右，v 从地面往上
function face(b, side, u, v, w, h, col) {
  const g = P.g;
  g.fillStyle = col;
  for (let i = u; i < u + w; i++) {
    const x = side === 'l' ? b.x0 + i : b.x1,
      y = side === 'l' ? b.y1 : b.y1 - i;
    const s = x - y + P.ox,
      q = Math.floor((x + y) / 2) + P.oy;
    if (P.m) g.fillRect(s, q + v, 1, h);
    else g.fillRect(s, q - v - h, 1, h);
  }
}

// 水平面上的矩形
function flat(x0, y0, x1, y1, z, col) {
  if (P.m) return;
  const g = P.g;
  g.fillStyle = col;
  for (let s = x0 - y1; s < x1 - y0; s++) {
    const a = Math.max(x0, y0 + s),
      b = Math.min(x1, y1 + s);
    const t = Math.floor(a - s / 2),
      e = Math.floor(b - s / 2);
    g.fillRect(s + P.ox, t - z + P.oy, 1, Math.max(1, e - t));
  }
}

const lenOf = (b, side) => (side === 'l' ? b.x1 - b.x0 : b.y1 - b.y0);

function box(b, z, h, top, l, r) {
  face(b, 'l', 0, z, lenOf(b, 'l'), h, l);
  face(b, 'r', 0, z, lenOf(b, 'r'), h, r);
  flat(b.x0, b.y0, b.x1, b.y1, z + h, top);
}

const hash = (x, y) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    s = (t) => t * t * (3 - 2 * t),
    a = s(x - i),
    b = s(y - j);
  return (
    (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b
  );
}

const mod = (a, n) => ((a % n) + n) % n;

const mkGlow = (w, h, c) => {
  const g = canvas(w, h);
  g.scale(1, h / w);
  const k = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  k.addColorStop(0, c + 'cc');
  k.addColorStop(1, c + '00');
  g.fillStyle = k;
  g.fillRect(0, 0, w, w);
  return g.canvas;
};

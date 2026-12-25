// 汽车的外形与配色
// 每辆车由一条侧面轮廓线（pr：从车尾到车头的高度）撑起来，再按部件上色，可以投影到任意角度，所以漂移时能平滑转身
// 车身坐标：u 前后（车头为正），v 左右，z 高
const CARLEN = { coupe: 30, sedan: 30, taxi: 30, police: 30, van: 27, bus: 54, truck: 44 };
const CARTOP = { coupe: 13, sedan: 14, taxi: 16, police: 17, van: 16, bus: 19, truck: 20 };

// 2000 年前后的经典日本车。a 车身，b 副色，n 底盘霓虹，m 外形，r 轮毂
const COUPES = [
  { name: 'R34 GT-R', m: 'gtr', a: '#2f6be0', b: '#c8d0e4', n: '#3fe0ff', r: '#d8dcec' },
  { name: 'Supra A80', m: 'supra', a: '#ff7a1f', b: '#2a2142', n: '#ff4f9a', r: '#e8e4f0' },
  { name: 'RX-7 FD', m: 'fd', a: '#ffc81f', b: '#2a2142', n: '#a46bff', r: '#5a5474' },
  { name: 'AE86', m: 'hachi', a: '#f2f0f6', b: '#2a2440', n: '#4dffb8', r: '#4a4664' },
  { name: 'Impreza', m: 'subie', a: '#2848b8', b: '#e84a8a', n: '#ffd23f', r: '#e8b040' },
  { name: 'NSX', m: 'nsx', a: '#d8263c', b: '#241c3a', n: '#ff3b4e', r: '#d8dcec' },
  { name: 'Silvia S15', m: 'silvia', a: '#7a48d8', b: '#2a2142', n: '#4dffb8', r: '#f0eaff' },
  { name: 'Lancer Evo', m: 'evo', a: '#ececf6', b: '#d8263c', n: '#ff4f9a', r: '#f8f8ff' },
  { name: 'R34 GT-R', m: 'gtr', a: '#c4c8dc', b: '#8a90b4', n: '#a46bff', r: '#c8964a' },
  { name: 'Supra A80', m: 'supra', a: '#eeecf6', b: '#2a2142', n: '#3fe0ff', r: '#5a5474' },
  { name: 'RX-7 FD', m: 'fd', a: '#c8283c', b: '#241c3a', n: '#ff3b4e', r: '#d8dcec' },
  { name: 'Silvia S15', m: 'silvia', a: '#2fae8a', b: '#1c2a3a', n: '#4dffb8', r: '#d8dcec' },
];

const SEDANS = [
  { a: '#e4e2f2', b: '#8a86b4' },
  { a: '#4a4d72', b: '#2a294c' },
  { a: '#7f8bb0', b: '#4e5a84' },
  { a: '#8a2f4a', b: '#4a1c30' },
];

const TAXIS = [
  { a: '#ffc93a', b: '#1f6f4a' },
  { a: '#34386a', b: '#ffd23f' },
];

const VANS = [
  { a: '#f0eef8', b: '#ff7a4f' },
  { a: '#8fd0c4', b: '#f0eef8' },
  { a: '#f2b8c6', b: '#f0eef8' },
];

const BUS = { a: '#e2f0e4', b: '#2b8f72' },
  TRUCK = { a: '#3f46a8', b: '#ffd23f', n: '#a46bff' };

// 外形。belt 腰线高度，win 侧窗前后端，pil 立柱，wx 前后轮位置，nose 车头收窄多少，
// lamp 大灯样式，tail 尾灯样式，wing 尾翼 [离地高度, 前后位置, 弧度]
const SHAPES = {
  // 方正、宽肩、四个圆尾灯、高尾翼
  gtr: {
    pr: [[-15, 7], [-14.4, 8], [-9.4, 8.2], [-5.8, 12], [1.4, 12.2], [6.8, 7.9], [14.2, 6.9], [15, 5.6]],
    belt: 7.2, win: [-7.8, 5.4], pil: [-2.6], wx: [9.2, -8.8], nose: 0.3, lamp: 'square', tail: 'round4', wing: [11, -13.6, 0], intake: 1, blade: 1,
  },
  // 圆润、长车头、拱形大尾翼
  supra: {
    pr: [[-15, 6.2], [-14, 7.8], [-11, 8.3], [-6.4, 11.4], [-1, 11.7], [4.6, 7.8], [10, 7.2], [13.6, 5.9], [15, 4.4]],
    belt: 7, win: [-8, 3.6], pil: [-3.6], wx: [9.4, -8.6], nose: 1.9, back: 0.9, lamp: 'triple', tail: 'round4', wing: [11.4, -13.2, 1.6], vent: 1,
  },
  // 低矮流线，翻灯收着，尾灯连成一条黑带
  fd: {
    pr: [[-15, 5.6], [-13.8, 7], [-10, 7.4], [-6, 10.4], [-1.4, 10.8], [4.8, 6.9], [9.4, 6.4], [13.4, 5], [15, 3.8]],
    belt: 6.3, win: [-7, 3.8], pil: [-3.2], wx: [9, -8.6], nose: 2.2, back: 1.3, lamp: 'popup', tail: 'band', wing: [8.9, -13.4, 0.5],
  },
  // 上白下黑的掀背小车，方方的
  hachi: {
    L: 14, pr: [[-14, 6.8], [-13.4, 7.6], [-11.6, 8], [-5.6, 12], [1, 12.2], [5.6, 7.8], [13.4, 7.2], [14, 6.2]],
    belt: 7.2, win: [-9, 4.2], pil: [-3], wx: [8.8, -8.2], nose: 0, lamp: 'square', tail: 'block', panda: 1,
  },
  // 四门、圆灯、机盖进气口、金轮毂
  subie: {
    pr: [[-15, 7], [-14.4, 8.2], [-9.6, 8.5], [-6.6, 12.6], [1.8, 12.8], [7, 8.2], [14, 7.1], [15, 5.6]],
    belt: 7.5, win: [-8, 5.4], pil: [-1.6], wx: [9.2, -8.8], nose: 1.1, lamp: 'round', tail: 'block', wing: [11.6, -13.6, 0], scoop: 1,
  },
  // 座舱靠前、尾巴长、黑车顶
  nsx: {
    pr: [[-15, 6.4], [-14.4, 7.6], [-8.4, 8], [-3.6, 10.9], [2.6, 11], [8.6, 6.6], [13.6, 5.2], [15, 4]],
    belt: 6.6, win: [-3.6, 7], pil: [0], wx: [9.6, -8.6], nose: 1.5, back: 0.3, lamp: 'popup', tail: 'band', dark: 1, vent: 1, lip: 1,
  },
  // 修长，斜斜的大灯
  silvia: {
    pr: [[-15, 6.2], [-14.2, 7.4], [-9.8, 7.8], [-5.8, 11.2], [0, 11.5], [5.8, 7.4], [13, 6.2], [15, 4.6]],
    belt: 6.8, win: [-7.4, 4.6], pil: [-2.8], wx: [9.2, -8.6], nose: 1.4, back: 0.4, lamp: 'slant', tail: 'block', wing: [9.8, -13.6, 0.3], blade: 1,
  },
  // 棱角分明，大中冷、机盖散热孔、红色尾翼支架
  evo: {
    pr: [[-15, 7.2], [-14.4, 8.4], [-9.6, 8.6], [-6.6, 12.7], [1.6, 12.9], [6.8, 8.2], [14, 7], [15, 5.6]],
    belt: 7.6, win: [-8, 5.2], pil: [-1.8], wx: [9.2, -8.8], nose: 0.7, lamp: 'slant', tail: 'block', wing: [11.8, -13.6, 0], intake: 1, scoop: 2,
  },
  sedan: {
    pr: [[-15, 7], [-14.4, 8], [-9, 8.4], [-6, 13], [2.6, 13.2], [8, 8.3], [14.2, 7.4], [15, 6]],
    belt: 7.6, win: [-7.8, 6.4], pil: [-1.4], wx: [9, -9], nose: 0.4, lamp: 'square', tail: 'block', chrome: 1,
  },
  van: {
    L: 13.5, pr: [[-13.5, 14.4], [-12.8, 15.3], [6.6, 15.5], [8.2, 14.8], [11.6, 8.8], [13, 8], [13.5, 6.6]],
    belt: 8, win: [-12, 9], pil: [-4.8, 2.4], wx: [8.4, -8.4], nose: 0.5, lamp: 'square', tail: 'tall', stripe: 1, hatch: 1,
  },
  bus: {
    L: 27, W: 8, pr: [[-27, 17], [-26, 18], [25.4, 18], [27, 16.6]],
    belt: 8, wx: [17, -17], wr: 3.2, big: 1,
  },
  truck: {
    L: 22, W: 8, pr: [[-22, 18.6], [9.5, 18.6], [9.5, 5], [11, 5], [11, 15], [19.6, 15], [22, 9.6]],
    belt: 8.4, wx: [14, -13], wr: 3.2, big: 1,
  },
};
SHAPES.taxi = { ...SHAPES.sedan, sign: 1, stripe: 1 };
SHAPES.police = { ...SHAPES.sedan, bar: 1, panda: 1 };

const TIRE = '#1c162e',
  UNDER = '#2a2142', // 底盘、尾翼支架、进气口
  PANE = ['#241f4a', '#38407e', '#5f86bc', '#bfe6ee']; // 车窗从暗到反光
const blend = (a, b, k) => {
  const p = rgb(a),
    q = rgb(b);
  return '#' + p.map((v, i) => Math.round(v * k + q[i] * (1 - k)).toString(16).padStart(2, '0')).join('');
};
// 一个颜色配出五级明暗：暗部偏紫，亮部偏暖白
const paintOf = (c) => [
  blend(c, '#2a0e4e', 0.42),
  blend(c, '#3e1258', 0.7),
  c,
  blend(c, '#fff0c0', 0.86),
  blend(c, '#fff7de', 0.45),
];
const FACE = { lampOn: '#fff4c4', lampOff: '#e8d8a8', plate: '#f2ead8', red: '#c02a48', hot: '#ff4a50' };

// 车头和车尾那一面。av 离中线多远，k 这一面的明暗
function endPaint(M, c, r, u, v, z, k, brake) {
  const av = Math.abs(v),
    front = u > 0,
    red = brake && !M.bar ? FACE.hot : FACE.red;
  if (z < 1.8) return UNDER;
  if (front) {
    const low = z < 3.6;
    if (M.intake && z > 2 && z < 4 && av < 4.6) return z < 3 && av < 3.6 ? '#aeb6cc' : UNDER; // 露出来的中冷
    if (low) return av < 3 ? UNDER : r[k - 1];
    if (M.lamp === 'square' && z > 4 && z < 6.3 && av > 3.4) return FACE.lampOn;
    if (M.lamp === 'round' && Math.hypot(av - 4.7, z - 5.2) < 1.5) return FACE.lampOn;
    if (M.lamp === 'triple' && z > 3.7 && av > 2.8) return FACE.lampOn;
    if (M.lamp === 'slant' && z > 3.9 + (5 - av) * 0.35 && z < 6 && av > 2.6) return FACE.lampOn;
    if (M.lamp === 'popup' && av > 3.4 && z < 4.6) return '#ffb860'; // 收着的翻灯，只亮示宽灯
    if (M.chrome && z > 4 && z < 6.2 && av < 3) return Math.floor(v + 20) % 2 ? '#d8dcec' : UNDER;
    if (z < 5.2 && av < 2.6) return UNDER;
    return r[k];
  }
  if (z < 3.2) return av > 3.6 && av < 5 && !M.chrome ? '#b8bcd0' : r[k - 1]; // 排气管
  if (av < 1.6 && z < 4.5) return FACE.plate;
  if (M.tail === 'round4') {
    if (z < 4.5 || z > 6.8) return r[k];
    return (av > 1.7 && av < 3.5) || (av > 4.6 && av < 6.4) ? red : UNDER;
  }
  if (M.tail === 'band') return z > 4.4 && z < 6.4 && av < 6.2 ? (av > 2.6 ? red : UNDER) : r[k];
  if (M.tail === 'tall') {
    if (av > 5 && z > 4 && z < 9) return red;
    if (M.hatch && z > M.belt + 0.8 && z < 13.4 && av < 5.2) return z - v * 0.6 > 12 ? PANE[2] : PANE[1];
    return r[k];
  }
  return z > 4.4 && z < 6.5 && av > 3.2 ? red : r[k];
}

// 轿车、跑车、面包车的侧面
function sidePaint(M, c, r, r2, u, v, z, h, k, brake) {
  const L = M.L || 15,
    glass = z > M.belt + 0.5 && z < h - 1 && u > M.win[0] && u < M.win[1],
    low = M.panda && z < (M.bar ? 5.6 : 5.4);
  if (z < 1.8) return UNDER;
  if (glass) {
    if (M.pil.some((p) => Math.abs(u - p) < 0.55)) return M.dark ? UNDER : r[k];
    const m = mod(u * 0.8 + z, 8);
    return m < 1.2 ? PANE[2] : PANE[k === 2 ? 1 : 0];
  }
  if (z > M.belt + 0.5) return M.dark ? UNDER : r[Math.min(4, k + 1)];
  if (z > M.belt - 0.5) return r[k + 1]; // 腰线高光
  if (Math.abs(u) > L - 1.7 && z > 4.2 && z < 6.2)
    return u > 0 ? (M.lamp === 'popup' ? '#ffb860' : '#ffe9a8') : brake && !M.bar ? FACE.hot : FACE.red;
  if (M.stripe && z > 3.4 && z < 5) return r2[k];
  const paint = low ? r2 : r;
  if (M.vent && u < -4.2 && u > -6 && z > 3.6 && z < 6) return UNDER;
  if (z < 2.9) return M.blade ? r2[k - 1] : paint[Math.max(0, k - 1)]; // 侧裙
  const seam = M.pil.some((p) => Math.abs(u - p) < 0.45) || Math.abs(u - (M.win[1] - 0.6)) < 0.4;
  if (seam) return paint[Math.max(0, k - 1)];
  if (z > 5.3 && z < 6.2 && M.pil.some((p) => u > p + 0.6 && u < p + 2)) return paint[4]; // 门把手
  return paint[k];
}

// 朝上的面：机盖、挡风玻璃、车顶、后备箱
function topPaint(M, c, r, r2, u, v, h, slope) {
  const av = Math.abs(v),
    W = M.W || 7,
    L = M.L || 15,
    high = h > M.belt + (M.hatch ? 6 : 3.1) && Math.abs(slope) < 0.35;
  if (high) {
    if (M.dark) return av > W - 2.2 ? '#6a6288' : UNDER;
    return av > W - 2 ? r[4] : r[3];
  }
  if (h > M.belt + 0.9 && Math.abs(slope) > 0.3) {
    if (av > W - 1.9) return M.dark ? UNDER : r[2];
    if (u < 0) return Math.abs(v + 2) < 0.7 ? PANE[1] : PANE[0];
    const g = v * 0.9 + h;
    return g > 8.6 && g < 10 ? PANE[3] : g >= 10 && g < 11.2 ? PANE[2] : PANE[1];
  }
  if (u > 0) {
    if (M.scoop === 1 && u > 7.6 && u < 10.4 && av < 1.9) return u > 9.4 ? UNDER : r[4];
    if (M.scoop === 2 && u > 8 && u < 11 && av > 1.2 && av < 3) return mod(u, 1.6) < 0.8 ? UNDER : r[2];
    if (M.lamp === 'popup' && u > 10.6 && u < 13.2 && av > 3 && av < 5.6) return u < 11.3 ? r[1] : r[4]; // 翻灯的盖子
    if ((M.lamp === 'triple' || M.lamp === 'round') && u > L - 2.6 && av > 2.8 && av < 6) return FACE.lampOn;
    if (M.lamp === 'slant' && u > L - 2.8 && av > 3.2) return FACE.lampOn;
    if (Math.abs(av - 3.9) < 0.4 && u < L - 1.6) return r[2]; // 机盖的折线
  } else if (M.lip && u < -L + 1.6) return r[4];
  return av > W - 1.2 ? r[4] : r[3];
}

const RIMS = new Map(),
  rimOf = (c) => {
    if (!RIMS.has(c)) RIMS.set(c, [blend(c, '#ffffff', 0.7), c, blend(c, '#3e2a6a', 0.7)]);
    return RIMS.get(c);
  };
function wheelPaint(u, z, wr, rim) {
  const d = Math.hypot(u, z - wr);
  if (d >= wr) return d < wr + 0.75 && z > 1.2 ? 'arch' : null;
  if (d > wr - 1.05) return TIRE;
  return d < 0.6 ? '#4a4264' : rim[z > wr + 0.5 ? 0 : z < wr - 0.9 ? 2 : 1];
}

// 公交车
function busPaint(f, c, r, r2, u, v, z, k, brake) {
  const av = Math.abs(v);
  if (f === 't') {
    if (u < 8 && u > -10 && av < 4) return av > 3 || u > 7 || u < -9 ? r[1] : mod(u, 3) < 1 ? r[1] : r[2]; // 车顶空调
    return av > 6.6 ? r[4] : r[3];
  }
  if (z < 1.8) return UNDER;
  if (f === 's') {
    if (z > 8.6 && z < 14) {
      if (mod(u + 1, 7.6) < 0.9) return r[k];
      return z > 13 ? '#ffc070' : mod(u * 0.8 + z, 11) < 1.6 ? '#fff6d8' : k === 2 ? '#ffe0a0' : '#f4c884';
    }
    if (z > 15.4 && z < 16.6) return r2[k];
    if (u > 19 && u < 24 && z > 2.6 && z < 8.6) return Math.abs(u - 21.5) < 0.4 ? r[0] : PANE[k === 2 ? 1 : 0];
    return z < 5.6 ? r2[z < 2.8 ? k - 1 : k] : z < 6.6 ? '#ff8a5c' : r[z > 17 ? k + 1 : k];
  }
  if (u > 0) {
    if (z > 14.6 && z < 17 && av < 5.6) return Math.floor(v + 20) % 3 && z < 16.4 && z > 15 ? '#ffc04a' : UNDER; // 路线牌
    if (z > 7.4 && z < 14.2 && av < 6.8) return Math.abs(z + v * 0.8 - 12) < 0.9 ? PANE[3] : av < 0.4 ? UNDER : PANE[1];
    if (z > 3.4 && z < 5.6 && av > 4.4) return FACE.lampOn;
    return z < 3 ? r2[k - 1] : z < 6 ? r2[k] : r[k];
  }
  if (z > 10 && z < 14.6 && av < 5.6) return PANE[z - v * 0.5 > 13 ? 2 : 0];
  if (z > 3.6 && z < 6.4 && av > 5.2) return brake ? FACE.hot : FACE.red;
  if (z > 4 && z < 8 && av < 4) return z % 1.4 < 0.7 ? r[0] : r[1];
  return z < 6 ? r2[k] : r[k];
}

// 满身彩灯的装饰卡车：车厢两侧画着海上的红日
function truckPaint(f, c, r, r2, u, v, z, k, brake) {
  const av = Math.abs(v),
    box = u < 9.6;
  if (f === 't') {
    if (box) return av > 6.8 || u > 8.4 ? '#8a90dc' : mod(u, 6) < 0.8 ? '#4a50a0' : '#5f66ba';
    if (z > 14 && u > 12 && u < 15.4 && av < 6.4) return Math.floor(v + 20) & 1 ? '#ff6ab0' : '#6ae8ff'; // 车顶一排灯
    if (z < 14.6 && u > 19.4) return av > 6.6 ? r[2] : Math.abs(z + v * 0.8 - 12) < 0.9 ? PANE[3] : PANE[1];
    return av > 6.8 ? r[4] : r[3];
  }
  if (z < 1.8) return UNDER;
  if (f === 's') {
    if (box) {
      if (z < 4.4) return Math.floor(u / 1.5 + 40) & 1 ? '#ffd23f' : '#ff4f9a';
      if (z > 17) return Math.floor(u / 1.5 + 40) & 1 ? '#6ae8ff' : '#2a2d72';
      const wave = 7.4 + Math.sin(u * 0.7) * 1.1,
        sun = Math.hypot(u + 5, z - 10.6);
      if (z < wave) return z > wave - 1 ? '#e8fbff' : z < 5.6 ? '#2f7ac8' : '#4aa8e8';
      if (sun < 4.4) return sun < 3.2 && k === 2 ? '#ff7a50' : '#f04a48';
      if (sun < 5.4) return '#ffb060';
      return z > 13 && hash(Math.floor(u), Math.floor(z)) > 0.93 ? '#fff0b8' : k === 2 ? '#3a3e92' : '#2a2c74';
    }
    if (u < 11.2) return UNDER;
    if (z > 8.8 && z < 13.6 && u > 13 && u < 20.6 - (z - 8.8) * 0.4) return mod(u * 0.8 + z, 8) < 1.3 ? PANE[2] : PANE[k === 2 ? 1 : 0];
    if (z < 4) return '#c8ccde';
    return Math.abs(u - 12.6) < 0.4 ? r[k - 1] : z > 7.4 && z < 8.4 ? r2[k] : r[k];
  }
  if (u > 0) {
    if (box) return '#3a3e92';
    if (z > 3.2 && z < 6 && av > 4.6) return FACE.lampOn;
    if (z < 7.6) return Math.floor(z) & 1 ? '#e8ecff' : '#8a8cb0'; // 镀铬中网
    return r[k];
  }
  if (z < 4.6) return av > 4 ? (brake ? FACE.hot : FACE.red) : UNDER;
  return Math.abs(v) < 0.5 || av > 7.2 ? '#2a2c74' : z > 17 ? '#ff6ab0' : '#4a4fa8';
}

// 地下车库的外壳：水泥墙、消防管、喷漆的大字、霓虹车影，和一条通往高架的坡道
const PARK = { w: ROOM.w, d: ROOM.d, h: 112 };
const RAMP = { y: 98, w: 52, h: 60, deep: 44 }; // 左墙上的坡道口
let parkC = null;
// 停车位：[x, y, 宽, 深, 编号]
const BAYS = [
  [121, 3, 21, 38, '21'],
  [143, 3, 21, 38, '22'],
  [165, 3, 20, 38, '23'],
  [3, 40, 40, 23, '11'],
  [3, 64, 40, 23, '12'],
];

function paintPark() {
  const { w, d, h } = PARK;
  onL(0, 0, d, h, '#4e5272');
  onR(0, 0, w, h, '#5e6384');
  // 模板留下的印子、螺孔、水渍
  for (let i = 0; i < 700; i++) {
    const v = (hash(i, 1) * h) | 0,
      k = hash(i, 4);
    onL((hash(i, 2) * (d - 5)) | 0, v, 2 + ((k * 5) | 0), 1, k > 0.5 ? '#464a68' : '#575c7e');
    onR((hash(i, 3) * (w - 5)) | 0, v, 2 + ((k * 5) | 0), 1, k > 0.5 ? '#555a7a' : '#686e90');
  }
  for (let v = 34; v < h; v += 26) {
    onL(0, v, d, 1, '#3c4060');
    onL(0, v - 1, d, 1, '#626888');
    onR(0, v, w, 1, '#484d6c');
    onR(0, v - 1, w, 1, '#767ca0');
  }
  for (const [put, len] of [
    [onL, d],
    [onR, w],
  ])
    for (let u = 0; u < len; u += 30) {
      put(u, 34, 1, h - 34, '#40446280');
      for (const v of [42, 54, 68, 80, 94]) for (const a of [6, 23]) if (u + a < len - 2) (put(u + a, v, 2, 2, '#363a58'), put(u + a, v, 1, 1, '#7a80a4'));
    }
  for (let i = 0; i < 26; i++) {
    const u = hash(i, 31) * w,
      n = 8 + hash(i, 32) * 30;
    for (let v = 0; v < n; v++) onR((u + noise(v / 5, i) * 3) | 0, h - 14 - v, 1, 1, 'rgba(40,36,70,.45)');
  }
  // 下半截的漆：深绿、白线
  for (const [put, len, c, e, k] of [
    [onL, d, '#1f5c56', '#2f7a70', '#174640'],
    [onR, w, '#26706a', '#3a9086', '#1c5650'],
  ]) {
    put(0, 0, len, 31, c);
    for (let i = 0; i < 90; i++) put((hash(i, 41) * (len - 6)) | 0, (hash(i, 42) * 30) | 0, 3 + ((hash(i, 43) * 5) | 0), 1, hash(i, 44) > 0.5 ? e : k);
    put(0, 31, len, 3, '#d8dcea');
    put(0, 0, len, 4, k);
    for (let i = 0; i < 14; i++) put((hash(i, 45) * (len - 4)) | 0, 31 + ((hash(i, 46) * 3) | 0), 3, 1, '#8a90ac');
  }
  // 墙上喷的大字
  const big = (o, z, s, px, c, dark, step) => {
    upright([o[0], o[1], o[2]], z - 1, s, px, dark, step);
    upright(o, z, s, px, c, step);
  };
  big([128, 0, 1], 46, 'B2', 26, '#ffc83a', '#5a4020', 19);
  // 右墙：绿色出口牌
  onR(2, 76, 24, 17, '#0c5a3c');
  onR(3, 77, 22, 15, '#1a9a62');
  upright([2, 0, 1], 78, '出口', 10, '#ffffff', 11);
  // 立柱：贴着墙，下半截黄黑条
  const pillar = (put, u, k) => {
    put(u, 0, 13, h, k ? '#6e7496' : '#5a5f80');
    put(u, 0, 2, h, k ? '#8a90b2' : '#7278a0');
    put(u + 11, 0, 2, h, k ? '#4a4f70' : '#3c4062');
    for (let v = 0; v < 36; v++) for (let a = 0; a < 13; a++) put(u + a, v, 1, 1, (a + v) % 12 < 6 ? (k ? '#e8b030' : '#c08e28') : '#26243a');
    put(u, 36, 13, 1, '#d8dcea');
  };
  pillar(onR, 50, 1);
  pillar(onL, 34, 0);
  // 消防栓箱、灭火器、配电箱
  onR(26, 38, 16, 22, '#7a1c2c');
  onR(27, 39, 14, 20, '#d83a48');
  onR(27, 57, 14, 2, '#ff7a80');
  onR(30, 44, 8, 9, '#a82838');
  upright([28, 0, 1], 60, '消火', 8, '#ffffff', 8);
  onL(12, 40, 13, 19, '#2a2e48');
  onL(13, 41, 11, 17, '#6a7094');
  onL(17, 47, 4, 5, '#ffc83a');
  // 顶上：红色消防管、喷头、线槽、灯管座
  for (const [put, len, a, b, c] of [
    [onL, d, '#8a2634', '#c84450', '#5a1624'],
    [onR, w, '#a83040', '#e85a60', '#6a1c2a'],
  ]) {
    put(0, 98, len, 1, 'rgba(20,14,40,.4)');
    put(0, 99, len, 4, a);
    put(0, 102, len, 1, b);
    put(0, 99, len, 1, c);
    for (let u = 9; u < len; u += 26) (put(u, 98, 3, 6, c), put(u, 103, 3, 1, b), put(u + 1, 94, 1, 4, '#c8ccdc'), put(u, 93, 3, 1, '#e8ecf8'));
    put(0, 106, len, 4, '#2a2c46');
    put(0, 109, len, 1, '#5a5f86');
  }
  // 墙角的暗部
  for (let i = 0; i < 12; i++) {
    const c = `rgba(14,10,40,${0.2 * (1 - i / 12)})`;
    onL(i * 2, 0, 2, h, c);
    onR(i * 2, 0, 2, h, c);
    onL(0, h - i - 1, d, 1, c);
    onR(0, h - i - 1, w, 1, c);
  }
  paintRamp();
  flat(-7, -7, w, 0, h, '#2f3350');
  flat(-7, 0, 0, d, h, '#2f3350');
  flat(-7, -7, w, -5, h, '#4c5276');
  flat(-7, -7, -5, d, h, '#4c5276');
  face({ x0: -7, x1: 0, y0: 0, y1: d }, 'l', 0, -10, 7, h + 10, '#272a42');
  face({ x0: 0, x1: w, y0: -7, y1: 0 }, 'r', 0, -10, 7, h + 10, '#1f2238');
}
// 坡道：往上拐出去，墙上一排灯
function paintRamp() {
  const { y, w, h, deep } = RAMP,
    g = P.g,
    p = (a, b, z) => [a - b + P.ox, (a + b) / 2 - z + P.oy];
  onL(y - 5, 0, w + 10, h + 7, '#2a2c46');
  for (let v = 0; v < h + 7; v++) for (const u of [y - 5, y + w + 1]) for (let a = 0; a < 4; a++) onL(u + a, v, 1, 1, (a + v) % 10 < 5 ? '#d8a02a' : '#1f1d30');
  g.save();
  g.beginPath();
  for (const q of [p(0, y, h), p(0, y + w, h), p(0, y + w, 0), p(0, y, 0)]) g.lineTo(...q);
  g.clip();
  const side = { x0: -deep, x1: 0, y0: y - 4, y1: y },
    back = { x0: -deep - 4, x1: -deep, y0: y, y1: y + w };
  face(back, 'r', 0, 0, w, h + 40, '#3a3658');
  face(back, 'r', 0, 26, w, 30, '#6a5a7a');
  face(side, 'l', 0, 0, deep, h + 40, '#5a6084');
  face(side, 'l', 0, 34, deep, 3, '#d8dcea');
  for (let i = 0; i < deep; i += 11) {
    face(side, 'l', i, 0, 1, h + 40, '#2c2f4a');
    face(side, 'l', i + 3, 48, 6, 2, '#fff4d0');
  }
  // 路面一截截抬高
  for (let i = 0; i < deep; i++) {
    const z = Math.round((i / deep) ** 1.2 * 26);
    flat(-i - 1, y, -i, y + w, z, i % 6 < 2 ? '#5a5e80' : '#4a4d6e');
    if (i % 6 < 3) flat(-i - 1, y + w / 2 - 1, -i, y + w / 2 + 1, z, '#e8c060');
  }
  g.restore();
  // 限高杆
  onL(y, h - 1, w, 5, '#e8ecf8');
  for (let u = 0; u < w; u += 8) onL(y + u, h - 1, 4, 5, '#d8404c');
  upright([0, y + 48, -1], h + 9, '限高', 12, '#ffd86a', 14);
  upABC([0, y + 18, -1], h + 11, '2M', 2, '#ffd86a');
}

function paintParkFloor() {
  const { w, d } = PARK;
  flat(0, 0, w, d, 0, '#3c3f5e');
  for (let i = 0; i < 1500; i++) {
    const x = hash(i, 101) * (w - 6),
      y = hash(i, 102) * (d - 4),
      n = noise(x / 14, y / 14);
    flat(x | 0, y | 0, (x | 0) + 2 + ((hash(i, 103) * 6) | 0), (y | 0) + 1, 0, n > 0.58 ? '#464a6c' : n > 0.4 ? '#383b58' : '#333552');
  }
  for (let y = 0; y < d; y += 40) flat(0, y, w, y + 1, 0, '#2b2d48');
  for (let x = 0; x < w; x += 46) flat(x, 0, x + 1, d, 0, '#2b2d48');
  // 停车位
  for (const [x, y, a, b, n] of BAYS) {
    const c = '#d0d4e8';
    if (y < 10) {
      flat(x - 1, y, x, y + b, 0, c);
      flat(x + a, y, x + a + 1, y + b, 0, c);
      flat(x + 4, y + 2, x + a - 4, y + 4, 0, '#8a90ac');
    } else {
      flat(x, y - 1, x + a, y, 0, c);
      flat(x, y + b, x + a, y + b + 1, 0, c);
      flat(x + 2, y + 5, x + 4, y + b - 5, 0, '#8a90ac');
    }
  }
  // 行车方向的箭头，和坡道口的停止线
  const arrow = (x, y) => {
    // 箭头朝坡道
    flat(x, y - 1, x + 13, y + 2, 0, '#a8acc8');
    for (let i = 0; i < 7; i++) flat(x - 7 + i, y - i, x - 6 + i, y + i + 1, 0, '#a8acc8');
  };
  arrow(52, 122);
  arrow(118, 124);
  for (let v = 0; v < 48; v += 6) flat(12, RAMP.y + 2 + v, 16, RAMP.y + 5 + v, 0, '#c8cce0');
  // 有人在这儿画过圈：一层叠一层的胎印
  for (const [cx, cy, r, k] of [
    [132, 84, 24, 0.5],
    [128, 88, 30, 0.35],
    [60, 132, 20, 0.35],
  ])
    for (let i = 0; i < 260; i++) {
      const a = (i / 260) * 6.283 * 0.82 + r,
        q = r + noise(i / 9, r) * 3;
      for (const o of [0, 5]) flat(Math.round(cx + Math.cos(a) * (q + o)), Math.round(cy + Math.sin(a) * (q + o)), Math.round(cx + Math.cos(a) * (q + o)) + 2, Math.round(cy + Math.sin(a) * (q + o)) + 2, 0, `rgba(16,14,34,${k})`);
    }
  // 机油渍、排水沟
  for (const [x, y, r] of [[136, 60, 5], [48, 74, 4], [92, 128, 6]]) for (let j = -r; j <= r; j++) flat(x - Math.round(Math.sqrt(r * r - j * j)), y + j, x + Math.round(Math.sqrt(r * r - j * j)), y + j + 1, 0, 'rgba(18,14,40,.55)');
  flat(0, 152, w, 156, 0, '#1c1c30');
  for (let x = 0; x < w; x += 3) flat(x, 152, x + 2, 156, 0, '#5a5f80');
  const slab = { x0: 0, x1: w, y0: 0, y1: d };
  face(slab, 'l', 0, -13, w, 13, '#353a58');
  face(slab, 'r', 0, -13, d, 13, '#262a44');
  for (let i = 0; i < 90; i++) face(slab, i & 1 ? 'l' : 'r', (hash(i, 141) * (d - 4)) | 0, -12 + ((hash(i, 142) * 9) | 0), 3, 1, i & 1 ? '#4c5276' : '#363b58');
  face(slab, 'l', 0, -2, w, 2, '#6a70a0');
  face(slab, 'r', 0, -2, d, 2, '#4c5278');
}
function buildPark() {
  if (parkC) return;
  if (!rockC) paintRock();
  parkC = canvas(PARK.w + PARK.d + 60, PARK.h + (PARK.w + PARK.d) / 2 + 60);
  use(parkC, SHELL_OX, SHELL_OY);
  paintPark();
  paintParkFloor();
  paintTowerBack();
}

// 左墙上的霓虹：一台 R34 的侧影，轮子会转
function drawNeonCar(g, ox, oy, t) {
  const on = park.lights && !(t % 11 < 0.3 && Math.sin(t * 60) > 0),
    c1 = on ? '#ff7ac2' : '#5a3a58',
    c2 = on ? '#7ffcf2' : '#34505c',
    Y = 84,
    Z = 48,
    k = 2,
    M = SHAPES.gtr.pr;
  use(g, ox, oy);
  const dot = (u, z, c) => onL(Math.round(Y - (u + 15) * k), Math.round(Z + z * k), 1, 1, c),
    line = (a, b, c, e, col) => {
      const n = Math.ceil(Math.hypot(c - a, e - b) * k * 1.3);
      for (let i = 0; i <= n; i++) dot(a + ((c - a) * i) / n, b + ((e - b) * i) / n, col);
    };
  for (let i = 1; i < M.length; i++) line(...M[i - 1], ...M[i], c1);
  line(-15, 7, -15, 3, c1);
  line(15, 5.6, 15, 3, c1);
  line(-15, 3, -12, 3, c1);
  line(-5.4, 3, 5.6, 3, c1);
  line(12.6, 3, 15, 3, c1);
  line(-15.4, 11, -11.6, 11, c1);
  line(-13, 11, -13, 8, c1);
  line(-7, 8, -4.6, 11, c2);
  line(-4.6, 11, 1.2, 11, c2);
  line(1.2, 11, 5, 8, c2);
  line(-7, 8, 5, 8, c2);
  line(-2.6, 11, -2.6, 8, c2);
  for (const x of [-8.8, 9.2]) {
    for (let i = 0; i < 30; i++) dot(x + Math.cos(i / 4.77) * 2.9, 3 + Math.sin(i / 4.77) * 2.9, c2);
    for (let i = 0; i < 3; i++) dot(x + Math.cos(t * 9 + i * 2.1) * 1.5, 3 + Math.sin(t * 9 + i * 2.1) * 1.5, c2);
  }
  // 车后面三道速度线，一跳一跳
  for (let i = 0; i < 3; i++) if (on && Math.floor(t * 5) % 4 !== i) line(-24 + i, 4 + i * 2.6, -17.5, 4 + i * 2.6, c2);
}

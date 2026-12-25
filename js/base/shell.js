// 基地外壳：废弃的地铁设备室。水泥墙、旧瓷砖、管道、涂鸦，和一扇朝着隧道的窗
const TUN = { y: 40, w: 68, z: 34, h: 36 }; // 左墙上朝隧道的窗
const GATE = { y: 128, w: 26, h: 66, deep: 24 }; // 左墙上的货梯门
const FAN = { y: 18, z: 87, r: 11 }; // 左墙上的排风扇
const NEONCAT = { x: 7, z: 66 };
const DRAIN = { x: 128, y: 112 }; // 雨从街面的格栅漏下来，落在这里
// 墙上的大字：每个字母正着写，只让字与字之间沿墙面错落，才认得出来
function wallText(b, side, u, v, str, k, col) {
  [...str].forEach((c, n) => {
    const m = u + n * 4 * k + k * 1.5,
      x = side === 'l' ? b.x0 + m : b.x1,
      y = side === 'l' ? b.y1 : b.y1 - m,
      s = Math.round(x - y - k * 1.5) + P.ox,
      q = Math.floor((x + y) / 2) + P.oy - v - 5 * k;
    P.g.fillStyle = col;
    glyphs(c, k, (a, d, w, h) => P.g.fillRect(s + a, q + d, w, h));
  });
}
let hideC = null,
  rockC = null;
const tunC = canvas(TUN.w, TUN.h);
const ROCK = { w: 900, h: 720, ox: 450, oy: 300 };

// 四周的岩层、旧水管和埋着的东西
function paintRock() {
  const g = (rockC = canvas(ROCK.w, ROCK.h)),
    { w, h } = ROCK;
  g.fillStyle = '#15111f';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const x = hash(i, 71) * w,
      y = hash(i, 72) * h,
      n = noise(x / 60, y / 26);
    g.fillStyle = n > 0.6 ? '#231c33' : n > 0.4 ? '#1c1729' : '#110e1a';
    g.fillRect(x | 0, y | 0, 3 + ((hash(i, 73) * 9) | 0), 1 + ((hash(i, 74) * 3) | 0));
  }
  for (let i = 0; i < 90; i++) {
    const x = (hash(i, 81) * w) | 0,
      y = (hash(i, 82) * h) | 0,
      r = 3 + hash(i, 83) * 7;
    for (let q = -r; q < r; q++) {
      const k = Math.sqrt(r * r - q * q);
      g.fillStyle = q < -r * 0.3 ? '#3a3050' : '#292139';
      g.fillRect((x - k * 1.5) | 0, (y + q) | 0, (k * 3) | 0, 1);
    }
  }
  // 斜着穿过岩层的水管和发光的光缆
  for (const [c, d, y0, k, t] of [
    ['#3a4a5e', '#5a6c84', 90, 0.5, 9],
    ['#4a3a34', '#6e564a', 640, -0.5, 7],
    ['#1f5a6a', '#3fb0c8', 520, 0.5, 2],
    ['#5a2450', '#c04a90', 528, 0.5, 2],
  ])
    for (let x = 0; x < w; x++) {
      const y = Math.round(y0 + (x - w / 2) * k);
      g.fillStyle = x % 56 < 4 && t > 4 ? d : c;
      g.fillRect(x, y - (x % 56 < 4 && t > 4 ? 1 : 0), 1, t + (x % 56 < 4 && t > 4 ? 2 : 0));
      g.fillStyle = d;
      g.fillRect(x, y + 1, 1, 1);
    }
}

function paintHide() {
  const { w, d, h } = BASE;
  // 水泥板
  onL(0, 0, d, h, '#7f88a4');
  onR(0, 0, w, h, '#98a2bc');
  for (let i = 0; i < 620; i++) {
    const v = (hash(i, 1) * h) | 0,
      k = hash(i, 4);
    onL((hash(i, 2) * (d - 5)) | 0, v, 2 + ((k * 4) | 0), 1, k > 0.5 ? '#757e9a' : '#8a93ae');
    onR((hash(i, 3) * (w - 5)) | 0, v, 2 + ((k * 4) | 0), 1, k > 0.5 ? '#8c96b1' : '#a4adc6');
  }
  for (let v = 42; v < h; v += 33) {
    onL(0, v, d, 1, '#626b88');
    onR(0, v, w, 1, '#7a84a0');
  }
  for (let y = 0; y < d; y += 32) {
    onL(y, 40, 1, h - 40, '#626b88');
    for (const v of [47, 70, 80, 103]) for (const a of [4, 27]) onL(y + a, v, 2, 2, '#5a6280');
  }
  for (let x = 0; x < w; x += 31) {
    onR(x, 40, 1, h - 40, '#7a84a0');
    for (const v of [47, 70, 80, 103]) for (const a of [4, 26]) onR(x + a, v, 2, 2, '#727c98');
  }
  // 下半截是老车站的瓷砖，掉了不少
  const tile = (put, len, light, s) => {
    put(0, 0, len, 41, light ? '#8f9da0' : '#76848a');
    for (let r = 0; r < 8; r++)
      for (let u = 0, n = 0; u < len; u += 7, n++) {
        const k = hash(n + s, r + 11),
          off = r & 1 ? 3 : 0,
          c = k > 0.94 ? '#4a5464' : light ? (k > 0.5 ? '#d3dcd6' : '#c6d0cb') : k > 0.5 ? '#b2bebc' : '#a5b2b1';
        const a = Math.max(0, u - off),
          b = Math.min(len, u - off + 6);
        if (b > a) put(a, r * 5 + 1, b - a, 4, r === 6 ? (k > 0.94 ? '#4a5464' : light ? '#3fa08c' : '#33867a') : c);
        if (k > 0.8 && k < 0.86 && b > a + 3) put(a + 1, r * 5 + 2, 2, 1, light ? '#a8b4b0' : '#8c9a9a');
      }
    // 墙根返潮的水渍
    for (let i = 0; i < len; i += 2) {
      const q = 2 + noise(i / 9, s) * 13;
      put(i, 0, 2, q | 0, 'rgba(50,60,62,.32)');
      put(i, 0, 2, (q * 0.5) | 0, 'rgba(38,52,50,.35)');
    }
  };
  tile(onL, d, false, 3);
  tile(onR, w, true, 40);
  // 墙角、墙根、顶边的暗部
  for (let i = 0; i < 12; i++) {
    const c = `rgba(20,14,50,${0.2 * (1 - i / 12)})`;
    onL(i * 2, 0, 2, h, c);
    onR(i * 2, 0, 2, h, c);
    onL(0, i, d, 1, c);
    onR(0, i, w, 1, c);
    onL(0, h - i - 1, d, 1, c);
    onR(0, h - i - 1, w, 1, c);
  }
  // 顶上的管道和线槽
  const pipe = (put, len, v, r, c, e, s) => {
    put(0, v - 2, len, 2, 'rgba(20,14,40,.3)');
    put(0, v, len, r, c);
    put(0, v + r - 2, len, 1, e);
    put(0, v, len, 1, s);
    for (let u = 12; u < len; u += 38) {
      put(u, v - 1, 4, r + 2, s);
      put(u, v + r - 1, 4, 1, e);
    }
  };
  pipe(onL, d, 101, 6, '#5a7f8a', '#8fb8c0', '#3a5a66');
  pipe(onR, w, 105, 5, '#6a93a0', '#a8d0d8', '#46707c');
  // 喷漆标语，带往下流的漆
  const spray = (s, y, v, k, c, dark) => {
    wallText(wallL, 'r', d - y + 1, v - 1, s, k, dark);
    wallText(wallL, 'r', d - y, v, s, k, c);
    for (let i = 0; i < s.length * 2; i++) {
      const a = Math.floor(hash(i, s.length) * s.length) * 4 * k + (i & 1) * 2 * k;
      face(wallL, 'r', d - y + a, v - 2 - ((hash(i, 91) * 7) | 0), 1, 3 + ((hash(i, 91) * 7) | 0), c);
    }
  };
  spray('CYPHERPUNKS', 122, 89, 2, '#ff8ac4', '#8a2a5e');
  spray('WRITE CODE', 118, 77, 2, '#7ffce8', '#1f7a74');

  // 线索墙：便签、照片、红线
  onL(4, 43, 32, 28, '#5a4030');
  onL(5, 44, 30, 26, '#c09a6a');
  for (let i = 0; i < 60; i++) onL(5 + ((hash(i, 61) * 29) | 0), 44 + ((hash(i, 62) * 26) | 0), 1, 1, '#a8845a');
  const pins = [];
  for (const [y, v, a, b, c] of [
    [7, 60, 6, 7, '#fffaf0'],
    [16, 62, 5, 5, '#ffe07a'],
    [25, 59, 7, 8, '#fffaf0'],
    [8, 48, 5, 5, '#ffb3a0'],
    [16, 49, 7, 8, '#fffaf0'],
    [27, 47, 5, 6, '#a8e0c0'],
  ]) {
    onL(y, v, a, b, c);
    if (a > 5) onL(y + 1, v + 2, a - 2, b - 3, ['#3f5a7a', '#7a4a5a', '#4a6a5a'][y % 3]);
    else for (let k = 1; k < b - 1; k += 2) onL(y + 1, v + k, a - 2, 1, '#8a6a4a');
    pins.push([y + (a >> 1), v + b - 1]);
  }
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [2, 4],
    [4, 0],
    [4, 5],
    [3, 4],
  ]) {
    const [y0, v0] = pins[a],
      [y1, v1] = pins[b],
      n = Math.max(Math.abs(y1 - y0), Math.abs(v1 - v0));
    for (let i = 0; i <= n; i++)
      onL(Math.round(y0 + ((y1 - y0) * i) / n), Math.round(v0 + ((v1 - v0) * i) / n), 1, 1, '#e8304a');
  }
  for (const [y, v] of pins) onL(y, v, 1, 1, '#fff');

  // 绿色的老式公用电话
  onR(25, 40, 10, 17, '#1f5a40');
  onR(26, 41, 8, 15, '#3fb070');
  onR(26, 54, 8, 2, '#7fe0a0');
  onR(29, 48, 4, 4, '#1a2a28');
  for (let i = 0; i < 6; i++) onR(29 + (i % 3) * 2, 43 + ((i / 3) | 0) * 2, 1, 1, '#eafff0');
  onR(26, 43, 2, 11, '#184a36');
  onR(26, 38, 1, 5, '#184a36');

  // 屏幕墙的铁架和背后的线
  for (const x of [40, 60, 121, 141]) onR(x, 41, 2, 62, '#3a4056');
  for (const v of [64, 85, 102]) onR(37, v, 106, 2, '#3a4056');
  P.g.fillStyle = '#20202e';
  for (let n = 0; n < 9; n++)
    for (let i = 0; i < 46; i++)
      onR(42 + n * 11 + Math.round(Math.sin(i * 0.12 + n * 2) * 3), 28 + i, 1, 1, n % 3 ? '#262636' : '#3f2a4a');

  // 墙顶厚度
  flat(-7, -7, w, 0, h, '#3a3f56');
  flat(-7, 0, 0, d, h, '#3a3f56');
  flat(-7, -7, w, -5, h, '#565d7a');
  flat(-7, -7, -5, d, h, '#565d7a');
  face({ x0: -7, x1: 0, y0: 0, y1: d }, 'l', 0, -10, 7, h + 10, '#2f3348');
  face({ x0: 0, x1: w, y0: -7, y1: 0 }, 'r', 0, -10, 7, h + 10, '#262a3c');
}

function paintHideFloor() {
  const { w, d } = BASE;
  flat(0, 0, w, d, 0, '#868da6');
  // 水泥地：斑驳和裂纹
  for (let i = 0; i < 1500; i++) {
    const x = hash(i, 101) * (w - 6),
      y = hash(i, 102) * (d - 4),
      n = noise(x / 14, y / 14);
    flat(
      x | 0,
      y | 0,
      (x | 0) + 2 + ((hash(i, 103) * 5) | 0),
      (y | 0) + 2,
      0,
      n > 0.55 ? '#8f96ae' : n > 0.4 ? '#7e859e' : '#767d96',
    );
  }
  for (let y = 0; y < d; y += 40) flat(0, y, w, y + 1, 0, '#666d88');
  for (let x = 0; x < w; x += 46) flat(x, 0, x + 1, d, 0, '#666d88');
  // 控制台前的防滑钢格板
  flat(38, 26, 150, 48, 0, '#5a6078');
  for (let x = 38; x < 150; x += 3) flat(x, 26, x + 1, 48, 0, '#3f4458');
  for (let y = 26; y < 48; y += 5) flat(38, y, 150, y + 1, 0, '#737a94');
  flat(38, 47, 150, 48, 0, '#8a92ac');
  // 货梯口的黄黑警示线
  for (let y = GATE.y - 5; y < GATE.y + GATE.w + 5; y++)
    for (let x = 0; x < 26; x++) {
      const edge = x > 20 || y < GATE.y - 1 || y > GATE.y + GATE.w;
      if (edge) flat(x, y, x + 1, y + 1, 0, mod(x + y, 8) < 4 ? '#f0c030' : '#2a2a34');
    }
  // 电路板花纹的地毯
  const R0 = { x: 46, y: 70, w: 58, d: 50 };
  flat(R0.x, R0.y, R0.x + R0.w, R0.y + R0.d, 0, '#8a3f78');
  flat(R0.x + 2, R0.y + 2, R0.x + R0.w - 2, R0.y + R0.d - 2, 0, '#5a2f6e');
  for (let i = 0; i < 15; i++) {
    const y = R0.y + 5 + i * 3,
      a = R0.x + 5 + ((hash(i, 111) * 16) | 0),
      b = R0.x + R0.w - 6 - ((hash(i, 112) * 16) | 0),
      m = (a + b) >> 1,
      c = i % 3 ? '#c05aa0' : '#5fd8d0';
    if (i % 2) continue;
    flat(a, y, m, y + 1, 0, c);
    flat(m, Math.min(y, y + 2), m + 1, y + 3, 0, c);
    flat(m, y + 2, b, y + 3, 0, c);
    flat(a - 1, y - 1, a + 2, y + 2, 0, c);
    flat(b - 1, y + 1, b + 2, y + 4, 0, c);
  }
  // 排水口和周围的积水印
  const { x, y } = DRAIN;
  for (let r = 0; r < 30; r++) {
    const a = (r / 30) * Math.PI * 2,
      k = 15 + noise(r, 8) * 8;
    flat(
      Math.round(x + Math.cos(a) * k * 0.6 - 7),
      Math.round(y + Math.sin(a) * k * 0.6 - 7),
      Math.round(x + Math.cos(a) * k * 0.6 + 7),
      Math.round(y + Math.sin(a) * k * 0.6 + 7),
      0,
      '#596079',
    );
  }
  flat(x - 7, y - 7, x + 7, y + 7, 0, '#2a2e40');
  for (let i = -6; i < 7; i += 3) flat(x + i, y - 7, x + i + 1, y + 7, 0, '#6a7290');
  // 地板厚度，切面里露出线缆
  const slab = { x0: 0, x1: w, y0: 0, y1: d };
  face(slab, 'l', 0, -13, w, 13, '#4a5068');
  face(slab, 'r', 0, -13, d, 13, '#383d54');
  face(slab, 'l', 0, -2, w, 2, '#9aa2ba');
  face(slab, 'r', 0, -2, d, 2, '#767e98');
  for (const [v, c, e] of [
    [-6, '#2f9ab0', '#1f6a7a'],
    [-8, '#c04a90', '#8a2f66'],
    [-10, '#d8a030', '#94701f'],
  ]) {
    face(slab, 'l', 0, v, w, 1, c);
    face(slab, 'r', 0, v, d, 1, e);
  }
}

// 地上的线、罐子、泡面、螺丝
function paintHideLitter() {
  const wire = (pts, c) => {
    P.g.fillStyle = c;
    for (let n = 1; n < pts.length; n++) {
      const [x0, y0] = pts[n - 1],
        [x1, y1] = pts[n],
        k = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5);
      for (let i = 0; i <= k; i++) {
        const u = i / k,
          x = x0 + (x1 - x0) * u + Math.sin(u * 9 + n) * 1.2,
          y = y0 + (y1 - y0) * u + Math.cos(u * 7 + n) * 1.2;
        P.g.fillRect(Math.round(x - y) + P.ox, Math.round((x + y) / 2) + P.oy, 1, 1);
      }
    }
  };
  wire(
    [
      [150, 24],
      [140, 36],
      [128, 50],
      [130, 58],
    ],
    '#1f2030',
  );
  wire(
    [
      [156, 24],
      [150, 40],
      [160, 58],
      [172, 66],
    ],
    '#2f9ab0',
  );
  wire(
    [
      [60, 26],
      [54, 44],
      [62, 66],
      [66, 84],
    ],
    '#1f2030',
  );
  wire(
    [
      [44, 26],
      [34, 34],
      [24, 38],
    ],
    '#c04a90',
  );
  wire(
    [
      [172, 82],
      [166, 100],
      [160, 116],
    ],
    '#1f2030',
  );
  const can = (x, y, c, e, k) => cyl(x, y, 0, 6, 1.7, [c, e, k], '#dfe6ea');
  can(106, 74, '#8dff9a', '#3fc060', '#2a8a48');
  can(110, 78, '#8dff9a', '#3fc060', '#2a8a48');
  can(38, 112, '#ff8a9a', '#d9405a', '#a02c44');
  // 泡面桶、纸团、散落的打印纸
  cyl(100, 122, 0, 6, 3, ['#fff6e4', '#ff6a4a', '#c84a34'], '#ffe0a0');
  for (const [x, y] of [
    [120, 72],
    [127, 78],
    [134, 88],
    [74, 128],
  ]) {
    flat(x, y, x + 8, y + 10, 0, '#e8f0f4');
    for (let k = 2; k < 9; k += 2) flat(x + 1, y + k, x + 4 + ((hash(x, k) * 3) | 0), y + k + 1, 0, '#6a94b0');
  }
  for (const [x, y] of [
    [92, 54],
    [97, 58],
  ])
    q3(x, y, 3, 3, 0, 2, '#eef4f6', '#ccd6dc', '#aab6c0');
}

function buildHide() {
  if (hideC) return;
  hideC = canvas(BASE.w + BASE.d + 60, BASE.h + (BASE.w + BASE.d) / 2 + 60);
  use(hideC, SHELL_OX, SHELL_OY);
  paintHide();
  paintHideFloor();
  paintHideLitter();
  paintRock();
}

// ---------- 会动的墙 ----------
// 窗外的隧道，偶尔有列车冲过去
function drawTunnel(t) {
  const g = tunC,
    { w, h } = TUN,
    f = put(g),
    T = base.train;
  f('#0f0d1c', 0, 0, w, h);
  for (let y = 0; y < h; y += 6) f('#1a172c', 0, y, w, 1);
  for (let x = 0; x < w; x += 9) f('#1a172c', x + ((x / 9) & 1) * 3, 0, 1, h);
  f('#262238', 0, h - 9, w, 9);
  f('#5a5a74', 0, h - 7, w, 1);
  f('#5a5a74', 0, h - 3, w, 1);
  for (let x = 2; x < w; x += 7) f('#3a3450', x, h - 6, 3, 3);
  // 隧道壁上的小灯和电缆
  for (const x of [14, 52]) {
    f('#ffb060', x, 7, 3, 2);
    f('rgba(255,150,70,.16)', x - 5, 5, 13, 9);
    f('rgba(255,150,70,.12)', x - 8, 3, 19, 15);
  }
  // 对面墙上的旧站名牌
  f('#8a94a0', 18, 11, 33, 10);
  f('#aab4b8', 19, 12, 31, 8);
  f('#3fa08c', 19, 19, 31, 1);
  glyphs('SHIBUYA', 1, (a, b, c, e) => f('#2a3040', 21 + a, 13 + b, c, e));
  f('#3a5a66', 0, 23, w, 1);
  f('#6a3a5a', 0, 25, w, 1);
  if (!T.on) {
    // 信号灯
    f(T.wait < 5 ? '#ffc030' : '#ff3b4e', 58, 14, 2, 2);
    return;
  }
  const x0 = Math.round(T.x),
    len = 330;
  if (x0 < w && x0 + len > 0) {
    f('#c8d2dc', x0, 5, len, h - 11);
    f('#eef4f8', x0, 5, len, 2);
    f('#7fc040', x0, h - 14, len, 3);
    f('#7a8494', x0, h - 7, len, 3);
    for (let k = 0; k < 14; k++) {
      const a = x0 + 6 + k * 23 + Math.floor(k / 5) * 3;
      if (a > w || a + 18 < 0) continue;
      f('#2a3448', a, 10, 17, 11);
      f('#fff0b8', a + 1, 11, 15, 9);
      for (let p = 0; p < 2; p++)
        if (hash(k, p + 3) > 0.35) {
          f(['#5a4a6a', '#7a4a4a', '#3f5a6a'][(k + p) % 3], a + 2 + p * 7, 15, 5, 5);
          f('#4a3230', a + 3 + p * 7, 12, 3, 3);
        }
    }
    for (const q of [110, 220]) f('#3a4254', x0 + q, 5, 2, h - 11);
  }
}
function drawHideWindow(g, ox, oy) {
  const { y, w, z, h } = TUN;
  blitOnLeft(g, tunC.canvas, y, z, w, h, ox, oy);
  use(g, ox, oy);
  for (let i = 0; i < 14; i++) onL(y + 10 + i, z + 4 + i * 2, 1, 6, 'rgba(200,230,255,.09)');
  for (const [a, b, c, e] of [
    [-3, -4, w + 6, 4],
    [-3, h, w + 6, 3],
    [-3, 0, 3, h],
    [w, 0, 3, h],
  ])
    onL(y + a, z + b, c, e, '#3f465e');
  onL(y - 3, z - 1, w + 6, 1, '#7a84a2');
  for (const a of [22, 45]) onL(y + a, z, 2, h, '#3f465e');
  for (let a = 0; a < w; a += 11) {
    onL(y + a, z + h + 1, 1, 1, '#8a94b2');
    onL(y + a, z - 3, 1, 1, '#8a94b2');
  }
}
function drawFan(g, ox, oy, t) {
  use(g, ox, oy);
  const { y, z, r } = FAN;
  onL(y - r - 2, z - r - 2, r * 2 + 4, r * 2 + 4, '#4a5168');
  onL(y - r - 1, z + r + 1, r * 2 + 2, 1, '#7a84a0');
  for (let i = -r; i <= r; i++) {
    const k = Math.round(Math.sqrt(r * r - i * i));
    for (let q = -k; q < k; q++) {
      const a = Math.atan2(q, i) + t * 2.6,
        d = Math.hypot(i, q);
      const blade = mod(a + d * 0.07, Math.PI / 2) < 0.75;
      onL(y + i, z + q, 1, 1, d < 3 ? '#8a92aa' : blade ? '#2a2e40' : '#c87a4a');
    }
  }
  for (const i of [-6, 0, 6]) onL(y + i, z - r, 1, r * 2, 'rgba(30,34,50,.8)');
}
// 霓虹：猫头里一个钥匙孔，基地的标志
const NEON_ART = [
  '.pp..................pp.',
  '.pppp..............pppp.',
  '.pp.pp............pp.pp.',
  '.pp..pp..........pp..pp.',
  '.pp...pppppppppppp...pp.',
  '.pp....pppppppppp....pp.',
  'pp....................pp',
  'pp........cccc........pp',
  'pp.......cccccc.......pp',
  'pp......cc....cc......pp',
  'pp......cc....cc......pp',
  'pp.......cccccc.......pp',
  'pp........cccc........pp',
  'pp.........cc.........pp',
  'pp.........cc.........pp',
  '.pp.......cccc.......pp.',
  '.pp.......cccc.......pp.',
  '..ppp..............ppp..',
  '....pppppppppppppppp....',
  '......pppppppppppp......',
];
function drawNeonCat(g, ox, oy, t) {
  const on = base.neon && !(t % 9 < 0.3 && Math.sin(t * 50) > 0),
    pal = on ? { p: '#ff7ac2', c: '#7ffcf2' } : { p: '#6a4a66', c: '#3f6068' };
  use(g, ox, oy);
  NEON_ART.forEach((r, v) => [...r].forEach((c, u) => pal[c] && onR(NEONCAT.x + u, NEONCAT.z + 20 - v, 1, 1, pal[c])));
}
// 基地这头的货梯
function drawHideLift(g, ox, oy) {
  const { y, w, h, deep } = GATE,
    p = (a, b, z) => [a - b + ox, (a + b) / 2 - z + oy];
  use(g, ox, oy);
  onL(y - 4, 0, w + 8, h + 5, '#3a4056');
  for (let v = 0; v < h + 5; v++) {
    onL(y - 4, v, 3, 1, v % 8 < 4 ? '#f0c030' : '#2a2a34');
    onL(y + w + 1, v, 3, 1, v % 8 < 4 ? '#c89a28' : '#24242e');
  }
  g.save();
  g.beginPath();
  for (const q of [p(0, y, h), p(0, y + w, h), p(0, y + w, 0), p(0, y, 0)]) g.lineTo(...q);
  g.clip();
  flat(-deep, y, 0, y + w, 0, '#4a4e5c');
  for (let i = 3; i < w; i += 4) flat(-deep, y + i, 0, y + i + 1, 0, '#3a3e4c');
  const back = { x0: -deep - 4, x1: -deep, y0: y, y1: y + w },
    side = { x0: -deep, x1: 0, y0: y - 4, y1: y };
  face(back, 'r', 0, 0, w, h + 20, '#566269');
  face(side, 'l', 0, 0, deep, h + 20, '#66737b');
  for (let i = 0; i < w; i += 6) face(back, 'r', i, 0, 1, h + 20, '#465259');
  for (let i = 0; i < deep; i += 6) face(side, 'l', i, 0, 1, h + 20, '#525e66');
  face(back, 'r', 0, 26, w, 2, '#b08c3e');
  face(side, 'l', 0, 26, deep, 2, '#c9a34a');
  face(back, 'r', 7, 56, 12, 3, '#fff2c4');
  g.restore();
  // 楼层灯
  onL(y + 3, h + 7, 20, 14, '#1c1420');
  wallText(wallL, 'r', BASE.d - y - 20, h + 9, 'B7', 2, '#ffae5a');
}

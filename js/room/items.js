// 家具：每件写明占地、怎么画、点了会怎样
// 局部坐标：x 0..w，y 0..d。q(x, y, w, d, z, h, 顶色, 左面, 右面) 画一个小方块
const q3 = (x, y, w, d, z, h, t, l, r) => box({ x0: x, x1: x + w, y0: y, y1: y + d }, z, h, t, l, r);
const wd = (x, y, w, d, z, h) => q3(x, y, w, d, z, h, WOOD.t, WOOD.l, WOOD.r);
const sideL = (x, y, w, z, ww, h, c) => face({ x0: x, x1: x + ww, y0: y, y1: y }, 'l', 0, z, ww, h, c);
const BOOKS = ['#d9705f', '#e8b04a', '#7fa88a', '#7f97b8', '#efe6d8', '#b0654a', '#5f7a6a', '#c99a6a', '#8a5a6e'];

// 一排书脊，朝左下
function booksL(x, y, z, w, h, s) {
  for (let i = 0, n = 0; i < w; n++) {
    const b = 1 + ((hash(s, n) * 2.4) | 0),
      hh = h - ((hash(s + 9, n) * 4) | 0);
    sideL(x + i, y, 0, z, Math.min(b, w - i), hh, BOOKS[(hash(n, s) * BOOKS.length) | 0]);
    if (b > 1 && hh > 5) sideL(x + i, y, 0, z + hh - 3, Math.min(b, w - i), 1, '#fff4d8');
    i += b;
  }
}
function stack(x, y, z, n, s) {
  for (let i = 0; i < n; i++) {
    const c = BOOKS[(hash(i, s) * BOOKS.length) | 0],
      dx = (hash(s, i) * 3) | 0;
    q3(x + dx, y + ((hash(i + 3, s) * 2) | 0), 10, 8, z + i * 2, 2, '#fff4d8', c, c);
    flat(x + dx, y, x + dx + 10, y + 8, z + i * 2 + 2, c);
  }
}
function leaf(s, y, r, c) {
  P.g.fillStyle = c;
  P.g.fillRect(s - r, y, r * 2, 2);
  P.g.fillRect(s - r + 1, y - 1, r * 2 - 2, 4);
}
// 圆柱：杯子、水壶、花盆、炉子都靠它。cols 从亮到暗三种颜色，top 是顶面颜色
function cyl(x, y, z, h, r, cols, top) {
  const [s, q] = at(x, y, z),
    g = P.g,
    w = Math.round(r * 1.4);
  for (let i = -w; i < w; i++) {
    const k = Math.sqrt(1 - ((i + 0.5) / w) ** 2) * w * 0.5;
    g.fillStyle = cols[i < -w * 0.35 ? 0 : i < w * 0.4 ? 1 : 2];
    g.fillRect(s + i, Math.round(q - h), 1, Math.round(h + k));
  }
  if (top)
    for (let j = Math.round(-w / 2); j <= w / 2; j++) {
      const k = Math.round(Math.sqrt(Math.max(0, 1 - (j / (w / 2)) ** 2)) * w);
      g.fillStyle = top;
      g.fillRect(s - k, Math.round(q - h) + j, k * 2, 1);
    }
}
// 把字符画直接盖上去，中心在 (x, y, z)
function stamp(x, y, z, rows, pal, flip) {
  const im = sprite(rows, pal, flip),
    [s, q] = at(x, y, z);
  P.g.drawImage(im, s - (im.width >> 1), q - im.height);
}
const at = (x, y, z) => [x - y + P.ox, Math.floor((x + y) / 2) + P.oy - z];

const ITEMS = {
  desk: {
    n: '电脑桌',
    w: 56,
    d: 25,
    h: 24,
    x: 24,
    y: 1,
    draw(s) {
      // 桌腿、主机、抽屉
      wd(1, 1, 3, 23, 0, 22);
      q3(7, 6, 9, 17, 0, 18, '#4a4048', '#3a3038', '#2a2230');
      sideL(9, 23, 0, 12, 5, 1, s.pc ? '#ff9ac8' : '#5a4a58');
      sideL(9, 23, 0, 3, 5, 7, s.pc ? '#7fd8e8' : '#2f2834');
      wd(40, 1, 15, 22, 0, 22);
      for (const z of [2, 9, 16]) {
        sideL(41, 23, 0, z, 13, 5, WOOD.t);
        sideL(46, 23, 0, z + 2, 3, 1, WOOD.d);
      }
      q3(0, 0, 56, 25, 22, 2, WOOD.t, WOOD.e, WOOD.r);
      for (const y of [6, 13, 19]) flat(2, y, 54, y + 1, 24, '#cf955c');
      // 显示器
      q3(22, 6, 6, 4, 24, 3, '#4a4048', '#3a3038', '#2a2230');
      q3(10, 7, 31, 3, 27, 21, '#5a4e58', '#3a3038', '#2a2230');
      // 显示器边上贴的便签
      sideL(9, 11, 0, 40, 4, 4, '#ffe07a');
      sideL(38, 11, 0, 29, 4, 4, '#ffb3a0');
      // 键盘、鼠标、鼠标垫
      flat(12, 14, 46, 24, 24, '#7f97b8');
      q3(14, 16, 21, 6, 24, 1, '#fff8ec', '#d8ccba', '#c0b4a4');
      for (let x = 15; x < 34; x += 2) for (const y of [17, 19]) flat(x, y, x + 1, y + 1, 25, '#c9bba8');
      q3(39, 17, 3, 4, 24, 1, '#fff8ec', '#d8ccba', '#c0b4a4');
      // 杂物：漫画、马克杯、笔筒、小仙人掌、耳机
      stack(43, 2, 24, 5, 21);
      cyl(6, 17, 24, 5, 2.8, ['#f08a78', '#d9705f', '#b35247'], '#4a2c20');
      P.g.fillStyle = '#d9705f';
      P.g.fillRect(at(6, 17, 24)[0] - 6, at(6, 17, 24)[1] - 4, 2, 1);
      P.g.fillRect(at(6, 17, 24)[0] - 7, at(6, 17, 24)[1] - 3, 1, 2);
      P.g.fillRect(at(6, 17, 24)[0] - 6, at(6, 17, 24)[1] - 1, 2, 1);
      q3(3, 4, 5, 5, 24, 5, '#8a5636', '#e8b04a', '#c98b34');
      for (const [x, c] of [
        [3, '#d9705f'],
        [5, '#7f97b8'],
        [7, '#7fa88a'],
      ])
        sideL(x, 6, 0, 29, 1, 5, c);
      q3(45, 3, 5, 5, 34, 3, '#6e4229', '#e6a87a', '#c08552');
      cyl(38, 5, 24, 6, 1.7, ['#f08a78', '#d9705f', '#b35247'], '#e4e0dc');
      cyl(34, 12, 24, 6, 1.7, ['#a8cca8', '#7fa88a', '#5f866d'], '#e4e0dc');
      q3(46, 4, 3, 3, 37, 6, '#8fc08a', '#6fa06e', '#5a8a5a');
      paintPi(PI_AT.x, PI_AT.y, 24);
    },
    spots: { cat: [24, 19, 25] },
    seat: 'chair',
  },
  chair: {
    n: '椅子',
    w: 15,
    d: 14,
    h: 9,
    x: 42,
    y: 30,
    draw() {
      for (const [x, y] of [
        [1, 1],
        [12, 1],
        [1, 11],
        [12, 11],
      ])
        wd(x, y, 2, 2, 0, 7);
      wd(0, 0, 15, 14, 7, 2);
      q3(1, 1, 13, 12, 9, 2, '#d9705f', '#b35247', '#9a443c');
      for (let i = 3; i < 13; i += 4) flat(i, 2, i + 1, 12, 11, '#e89080');
    },
    top: 10,
    use: 'desk',
  },
  shelf: {
    n: '书架',
    w: 25,
    d: 14,
    h: 74,
    x: 84,
    y: 1,
    draw() {
      wd(0, 0, 25, 14, 0, 74);
      for (let k = 0; k < 4; k++) {
        const z = 3 + k * 18;
        sideL(2, 14, 0, z, 21, 15, '#5a3826');
        if (k === 1) {
          booksL(2, 14, z, 11, 12, 31);
          sideL(14, 14, 0, z, 8, 8, '#efe6d8'); // 小收音机
          sideL(15, 14, 0, z + 2, 4, 4, '#7a5a48');
          sideL(20, 14, 0, z + 5, 1, 1, '#ff7a5f');
        } else if (k === 3) {
          booksL(8, 14, z, 14, 11, 77);
          sideL(3, 14, 0, z, 4, 6, '#fff8ec'); // 招财猫
          sideL(3, 14, 0, z + 6, 1, 2, '#fff8ec');
          sideL(6, 14, 0, z + 6, 1, 3, '#f0a04b');
          sideL(4, 14, 0, z + 2, 2, 1, '#d9705f');
        } else booksL(2, 14, z, 21, 13, 50 + k);
      }
      // 顶上堆的纸箱、绿植
      q3(1, 2, 12, 10, 74, 8, '#d0a870', '#c09258', '#a67c48');
      sideL(5, 12, 0, 76, 4, 2, '#fff4d8');
      q3(16, 4, 7, 7, 74, 5, '#6e4229', '#efe6d8', '#cbbda8');
      const [s, y] = at(20, 8, 82);
      leaf(s, y, 5, '#5f8a5a');
      leaf(s - 3, y + 4, 3, '#7aa86a');
      leaf(s + 4, y + 3, 4, '#6f9a62');
      P.g.fillStyle = '#7aa86a';
      for (const [a, b] of [
        [7, 8],
        [8, 12],
        [7, 16],
        [-7, 9],
      ])
        P.g.fillRect(s + a, y + b - 2, 2, 4);
    },
    spots: {},
  },
  tv: {
    n: '老电视',
    w: 21,
    d: 44,
    h: 32,
    x: 1,
    y: 52,
    draw(s) {
      wd(0, 0, 20, 44, 0, 12);
      const b = { x0: 0, x1: 20, y0: 0, y1: 44 };
      for (let i = 0; i < 2; i++) {
        face(b, 'r', 2 + i * 21, 2, 19, 8, '#5a3826');
        for (let u = 0; u < 17; u += 2)
          face(b, 'r', 3 + i * 21 + u, 2, 2, 5 + ((hash(u, i) * 3) | 0), BOOKS[(hash(u, i + 5) * 9) | 0]);
      }
      // 显像管电视
      const c = { x0: 2, x1: 18, y0: 14, y1: 40 };
      box(c, 12, 19, '#8a6a52', '#6e5340', '#7d6048');
      face(c, 'r', 2, 14, 18, 15, '#2a2230');
      face(c, 'r', 3, 15, 16, 13, s.tv ? '#6fb8c8' : '#3a3a48');
      face(c, 'r', 22, 24, 2, 2, '#e8b04a');
      face(c, 'r', 22, 20, 2, 2, '#efe6d8');
      face(c, 'r', 21, 14, 3, 4, '#4a382c');
      const [a, y] = at(8, 28, 31);
      P.g.fillStyle = '#5a4a48';
      for (let i = 0; i < 9; i++) {
        P.g.fillRect(a - i, y - i, 1, 1);
        P.g.fillRect(a + (i >> 1), y - i, 1, 1);
      }
      // 游戏机和手柄
      q3(4, 2, 12, 10, 12, 3, '#efe6d8', '#cbbda8', '#b8aa96');
      flat(6, 4, 14, 7, 15, '#8a8090');
      q3(15, 8, 4, 5, 12, 1, '#d9705f', '#b35247', '#9a443c');
    },
    spots: { cat: [9, 27, 31] },
    stand: [30, 26, 2],
  },
  fridge: {
    n: '小冰箱',
    w: 17,
    d: 16,
    h: 30,
    x: 1,
    y: 108,
    draw() {
      q3(0, 0, 17, 16, 0, 30, '#f0eee0', '#cfe0d4', '#b8d0c4');
      const b = { x0: 0, x1: 17, y0: 0, y1: 16 };
      face(b, 'r', 0, 19, 16, 1, '#94b0a4');
      face(b, 'r', 2, 21, 1, 5, '#fff');
      face(b, 'r', 2, 9, 1, 7, '#fff');
      for (const [u, v, c] of [
        [6, 23, '#d9705f'],
        [10, 25, '#ffe07a'],
        [12, 22, '#7f97b8'],
        [6, 11, '#fffaf0'],
        [10, 14, '#f0a04b'],
      ])
        face(b, 'r', u, v, 2, 2, c);
      face(b, 'r', 6, 6, 5, 6, '#fffaf0');
      face(b, 'r', 7, 8, 3, 1, '#d9705f');
      // 顶上的电饭锅和茶罐
      q3(2, 2, 10, 9, 30, 6, '#fffaf0', '#efe6d8', '#d8ccba');
      q3(5, 5, 3, 3, 36, 1, '#5a4a48', '#5a4a48', '#5a4a48');
      sideL(5, 11, 0, 31, 3, 2, '#ff9a6a');
      q3(12, 11, 4, 4, 30, 6, '#8a5636', '#7fa88a', '#5f866d');
    },
    stand: [23, 8, 2],
  },
  table: {
    n: '被炉',
    w: 38,
    d: 30,
    h: 14,
    x: 62,
    y: 68,
    draw(s) {
      // 被炉：厚厚的棉被从桌板下垂下来，边角散开一点
      const R = ['#c4574c', '#a3423c', '#873430'],
        w = 48,
        d = 40;
      q3(-6, -6, 50, 42, 0, 2, ...R);
      q3(-5, -5, w, d, 0, 10, ...R);
      const b = { x0: -5, x1: -5 + w, y0: -5, y1: -5 + d };
      for (const side of ['l', 'r'])
        for (let u = 3, n = 0; u < lenOf(b, side) - 3; u += 5, n++) {
          const v = n & 1 ? 6 : 3;
          face(b, side, u, v, 3, 1, '#f0cfa8');
          face(b, side, u + 1, v - 1, 1, 3, '#f0cfa8');
          if (n % 3 === 0) face(b, side, u - 2, 0, 1, 9, 'rgba(60,16,24,.28)');
        }
      face(b, 'l', 0, 0, w, 1, '#f0dcc0');
      face(b, 'r', 0, 0, d, 1, '#d8c0a4');
      for (let x = -3; x < 42; x += 6) {
        flat(x, 31, x + 2, 32, 10, '#f0cfa8');
        flat(x, -4, x + 2, -3, 10, '#f0cfa8');
      }
      for (let y = -2; y < 33; y += 6) flat(40, y, 41, y + 2, 10, '#f0cfa8');
      q3(0, 0, 38, 30, 11, 3, WOOD.t, WOOD.e, WOOD.r);
      for (const y of [7, 14, 22]) flat(2, y, 36, y + 1, 14, '#cf955c');
      flat(1, 1, 37, 2, 14, '#ecc088');
      // 一篮橘子
      cyl(19, 13, 14, 3, 6, ['#c08a54', '#a06c3c', '#84542e'], '#5f3a22');
      for (const [x, y, z] of [
        [16, 11, 17],
        [21, 10, 17],
        [17, 15, 17],
        [22, 15, 17],
        [19, 13, 20],
      ]) {
        cyl(x, y, z, 3, 2.2, ['#ffc060', '#f5962f', '#dc7a22'], '#ffb347');
        const [a, c] = at(x, y, z + 3);
        P.g.fillStyle = '#4f8a4a';
        P.g.fillRect(a, c, 1, 1);
      }
      // 茶壶：壶身、壶盖、壶嘴、提手
      cyl(31, 7, 14, 6, 3.6, ['#9cbcb2', '#7a9c94', '#5f827a'], '#8cb0a6');
      const [a, c] = at(31, 7, 20);
      P.g.fillStyle = '#4a3a38';
      P.g.fillRect(a - 1, c - 3, 2, 2);
      for (const [x, y] of [
        [-4, -2],
        [-4, -4],
        [-3, -5],
        [-2, -6],
        [-1, -6],
        [0, -6],
        [1, -6],
        [2, -5],
        [3, -4],
        [3, -2],
      ])
        P.g.fillRect(a + x, c + y, 1, 2);
      P.g.fillStyle = '#7a9c94';
      for (let i = 0; i < 4; i++) P.g.fillRect(a - 5 - i, c + 2 - i, 2, 2);
      cyl(6, 23, 14, 4, 2.4, ['#fffaf0', '#e8decd', '#cbbda8'], s.tea ? '#9ab85f' : '#e0d4c0');
      // 摊开的杂志、零食盒、遥控器
      flat(26, 16, 36, 27, 14, '#fffaf0');
      flat(31, 16, 32, 27, 14, '#d0c4b2');
      flat(27, 17, 30, 21, 14, '#d9705f');
      flat(33, 22, 36, 26, 14, '#7fa88a');
      for (const y of [22, 24]) flat(27, y, 30, y + 1, 14, '#b0a494');
      for (const y of [17, 19]) flat(33, y, 36, y + 1, 14, '#b0a494');
      q3(3, 5, 8, 7, 14, 4, '#e8b04a', '#d9705f', '#b35247');
      flat(5, 7, 9, 10, 18, '#fff4d8');
      q3(12, 24, 7, 3, 14, 1, '#4a4048', '#3a3038', '#2a2230');
      for (const x of [13, 15, 17]) flat(x, 25, x + 1, 26, 15, '#d9705f');
    },
    spots: { cat: [22, 24, 14] },
    use: 'zabu',
  },
  zabu: {
    n: '坐垫',
    w: 19,
    d: 17,
    h: 3,
    x: 71,
    y: 103,
    soft: 1,
    draw() {
      q3(0, 0, 19, 17, 0, 3, '#d9705f', '#b35247', '#9a443c');
      for (let i = 3; i < 19; i += 5) flat(i, 1, i + 1, 16, 3, '#e89080');
      for (let i = 3; i < 17; i += 5) flat(1, i, 18, i + 1, 3, '#e89080');
      flat(8, 7, 11, 10, 3, '#fff0c4');
    },
    top: 3,
    face: 3,
    spots: { cat: [9, 9, 3] },
  },
  zabu2: {
    n: '蓝坐垫',
    w: 18,
    d: 17,
    h: 3,
    x: 38,
    y: 76,
    soft: 1,
    draw() {
      q3(0, 0, 18, 17, 0, 3, '#7f97b8', '#64799a', '#526585');
      for (let y = 2; y < 16; y += 4)
        for (let x = 2 + (y & 4) / 2; x < 17; x += 5) flat(x, y, x + 2, y + 1, 3, '#dfe8f0');
    },
    top: 3,
    face: 0,
    spots: { cat: [9, 9, 3] },
  },
  futon: {
    n: '被窝',
    w: 42,
    d: 62,
    h: 6,
    x: 142,
    y: 96,
    soft: 1,
    draw(s) {
      q3(0, 0, 42, 62, 0, 4, '#fffaf0', '#e6d8c6', '#d0c0ac');
      q3(10, 3, 22, 11, 4, 4, '#ffffff', '#e8dccc', '#d4c6b4');
      q3(34, 5, 6, 8, 4, 2, '#7fa88a', '#fff4d8', '#d8ccba');
      if (!s.sleep) blanket();
    },
    over(s) {
      if (s.sleep) blanket(3);
    },
    top: 6,
    spots: { cat: [27, 44, 9] },
  },
  record: {
    n: '唱片机',
    w: 34,
    d: 18,
    h: 19,
    x: 148,
    y: 38,
    draw() {
      for (const [x, y] of [
        [1, 1],
        [31, 1],
        [1, 15],
        [31, 15],
      ])
        wd(x, y, 2, 2, 0, 3);
      wd(0, 0, 34, 18, 3, 14);
      sideL(2, 18, 0, 5, 30, 10, '#5a3826');
      for (let i = 0; i < 28; i++) sideL(3 + i, 18, 0, 5, 1, 9 - (hash(i, 61) > 0.8), BOOKS[(hash(i, 60) * 9) | 0]);
      // 唱机
      q3(2, 2, 19, 14, 17, 3, '#b97a48', '#96603a', '#7d4c30');
      const [s, y] = at(10, 9, 20);
      P.g.fillStyle = '#2a2230';
      for (let j = -5; j <= 5; j++) {
        const k = Math.sqrt(25 - j * j) * 2;
        P.g.fillRect(s - k, y + j, k * 2, 1);
      }
      P.g.fillStyle = '#d9705f';
      P.g.fillRect(s - 3, y - 1, 6, 3);
      // 小音箱
      q3(23, 3, 9, 11, 17, 13, '#c98d58', '#a86f42', '#8a5636');
      sideL(25, 14, 0, 19, 5, 5, '#3a2a34');
      sideL(26, 14, 0, 26, 3, 3, '#3a2a34');
    },
    spots: {},
    stand: [16, 27, 3],
  },
  lamp: {
    n: '纸灯',
    w: 12,
    d: 12,
    h: 46,
    x: 6,
    y: 5,
    draw(s) {
      q3(2, 2, 8, 8, 0, 2, WOOD.t, WOOD.l, WOOD.r);
      for (const [x, y] of [
        [0, 0],
        [10, 0],
        [0, 10],
        [10, 10],
      ])
        wd(x, y, 2, 2, 0, 44);
      const c = s.lamp ? ['#fff6d8', '#ffe6a8', '#ffd98a'] : ['#d8ccb0', '#c9ba9a', '#b0a080'];
      q3(1, 1, 10, 10, 8, 35, ...c);
      for (let z = 16; z < 42; z += 9) {
        sideL(1, 11, 0, z, 10, 1, WOOD.l);
        face({ x0: 1, x1: 11, y0: 1, y1: 11 }, 'r', 0, z, 10, 1, WOOD.r);
      }
    },
    stand: [18, 14, 2],
  },
  box: {
    n: '纸箱',
    w: 20,
    d: 17,
    h: 11,
    x: 104,
    y: 136,
    draw() {
      q3(0, 0, 20, 17, 0, 1, '#8a6a42', '#8a6a42', '#8a6a42');
      face({ x0: 0, x1: 20, y0: 1, y1: 1 }, 'l', 0, 0, 20, 11, '#a67c48');
      face({ x0: 1, x1: 1, y0: 0, y1: 17 }, 'r', 0, 0, 17, 11, '#94703f');
      q3(-1, -4, 21, 4, 11, 1, '#dcb880', '#c09258', '#a67c48');
    },
    over() {
      face({ x0: 0, x1: 20, y0: 0, y1: 17 }, 'l', 0, 0, 20, 11, '#d0a468');
      face({ x0: 0, x1: 20, y0: 0, y1: 17 }, 'r', 0, 0, 17, 11, '#b98a52');
      sideL(8, 17, 0, 0, 4, 11, '#e6cc9a');
      sideL(3, 17, 0, 4, 3, 4, '#7a5a38');
      flat(0, 17, 20, 21, 10, '#dcb880');
      flat(20, 0, 24, 17, 10, '#cba56c');
    },
    spots: { cat: [10, 9, 3] },
  },
  bowl: {
    n: '猫饭碗',
    w: 15,
    d: 8,
    h: 3,
    x: 44,
    y: 146,
    soft: 1,
    draw(s) {
      flat(-1, -1, 16, 9, 0, '#a8c0b0');
      q3(1, 1, 6, 6, 0, 3, s.food ? '#a8683f' : '#e8dccc', '#d9705f', '#b35247');
      q3(9, 1, 6, 6, 0, 3, '#a8d8f0', '#7f97b8', '#64799a');
    },
    stand: [8, 14, 3],
  },
  books: {
    n: '书堆',
    w: 13,
    d: 11,
    h: 14,
    x: 112,
    y: 40,
    draw() {
      stack(0, 1, 0, 7, 5);
    },
  },
  plant: {
    n: '龟背竹',
    w: 12,
    d: 12,
    h: 34,
    x: 96,
    y: 20,
    draw() {
      cyl(6, 6, 0, 10, 5.6, ['#fff6e4', '#e6d8c2', '#c4b49c'], '#5a3826');
      const [s, y] = at(6, 6, 10);
      P.g.fillStyle = '#d9705f';
      P.g.fillRect(s - 8, y + 4, 16, 1);
      P.g.fillStyle = '#4f6f42';
      for (const [k, n] of [
        [-1, 17],
        [0, 22],
        [1, 18],
        [-2, 9],
        [2, 10],
      ])
        for (let i = 0; i < n; i++) P.g.fillRect(s + Math.round((k * i * i) / 40), y - i, 1, 1);
      // 龟背竹标志性的裂口叶子
      const L = [
        '..dddd...',
        '.dggggdd.',
        'dgglgg.gd',
        'dglgggggd',
        'dgglg.ggd',
        '.dgglggd.',
        '..ddlgd..',
        '....d....',
      ];
      for (const [a, b, f, p] of [
        [-8, -1, 0, { d: '#2f5238', g: '#4a7a4c', l: '#7fb070' }],
        [9, -2, 1, { d: '#2f5238', g: '#4f824f', l: '#86b876' }],
        [-10, -11, 0, { d: '#345c3c', g: '#5a9258', l: '#94c882' }],
        [10, -12, 1, { d: '#345c3c', g: '#609a5c', l: '#9ed08a' }],
        [0, -18, 0, { d: '#3a6442', g: '#6caa64', l: '#aadc94' }],
      ]) {
        const im = sprite(L, p, !!f);
        P.g.drawImage(im, s + a - 4, y + b - 5);
      }
    },
    stand: [6, 18, 3],
  },
  stove: {
    n: '煤油炉',
    w: 18,
    d: 15,
    h: 28,
    x: 26,
    y: 106,
    draw() {
      // 圆筒煤油炉：底盘、炉身、透出火光的小窗
      cyl(9, 7.5, 0, 3, 8, ['#6a5a56', '#4a3a3a', '#362a2c'], '#5a4a48');
      cyl(9, 7.5, 3, 17, 6.4, ['#94a488', '#76866c', '#58684f'], '#4a4440');
      const [s, y] = at(9, 7.5, 3);
      P.g.fillStyle = '#c8b070';
      P.g.fillRect(s - 8, y - 14, 16, 1);
      P.g.fillRect(s - 8, y + 1, 15, 1);
      P.g.fillStyle = '#2f1c1a';
      P.g.fillRect(s - 5, y - 11, 10, 11);
      for (let i = 0; i < 9; i++) {
        const h = 4 + Math.round(3 * Math.abs(Math.sin(i * 1.7)));
        P.g.fillStyle = '#ff7a2f';
        P.g.fillRect(s - 4 + i, y - 1 - h, 1, h);
        P.g.fillStyle = '#ffd070';
        P.g.fillRect(s - 4 + i, y - 1 - (h >> 1), 1, h >> 1);
      }
      P.g.fillStyle = '#8a8070';
      for (const i of [-3, 0, 3]) P.g.fillRect(s + i, y - 11, 1, 11);
      // 黄铜水壶：鼓肚子、壶嘴、弯提手
      const K = [
        '....kkkkk......',
        '...k.....k.....',
        '..k..kk...k....',
        '..k.keek..k....',
        '..kkkeeekkk....',
        '.kfeeeeeeddk.k.',
        'kfeeeeeeeeddkek',
        'kfeeeeeeeeddeek',
        'kfeeeeeeeeddek.',
        'keeeeeeeeeddk..',
        '.kddddddddkk...',
        '..kkkkkkkk.....',
      ];
      stamp(10, 7.5, 16, K, { k: '#6a4a20', f: '#fff0b8', e: '#e8bc58', d: '#b88a34' });
    },
    stand: [8, 22, 3],
  },
  guitar: {
    n: '吉他',
    w: 8,
    d: 13,
    h: 42,
    x: 1,
    y: 30,
    draw() {
      // 斜靠在墙角的木吉他
      const G = [
        '....kkkkk....',
        '....khhhk....',
        '...wkhhhkw...',
        '....khhhk....',
        '...wkhhhkw...',
        '....khhhk....',
        '.....kkk.....',
        ...Array(13).fill('.....nsn.....'),
        '...kknsnkk...',
        '..kffnsneek..',
        '..kfensneek..',
        '..keensnedk..',
        '...keensdk...',
        '...keensdk...',
        '..kfehhhedk..',
        '.kfeehhheedk.',
        'kfeeehhheeedk',
        'kfeeeesseeedk',
        'kfeebbbbbeedk',
        'keeeeeeeeeedk',
        '.keeeeeeeedk.',
        '..kkkkkkkkk..',
      ];
      const p = {
        k: '#5a3018',
        h: '#3a2018',
        w: '#e8dcc0',
        n: '#7a4a2a',
        s: '#f0dcb0',
        f: '#ffd08a',
        e: '#e09a4c',
        d: '#b8702f',
        b: '#4a2818',
      };
      stamp(4, 7, -3, G, p);
    },
    stand: [18, 8, 2],
  },
  basket: {
    n: '衣服篮',
    w: 17,
    d: 14,
    h: 16,
    x: 168,
    y: 11,
    draw() {
      q3(0, 0, 17, 14, 0, 10, '#8a6038', '#c99a5a', '#a87c44');
      for (let v = 2; v < 10; v += 3) {
        sideL(0, 14, 0, v, 17, 1, '#a87c44');
        face({ x0: 0, x1: 17, y0: 0, y1: 14 }, 'r', 0, v, 14, 1, '#8a6034');
      }
      q3(1, 1, 9, 8, 10, 3, '#efe6d8', '#d8ccba', '#c0b4a4');
      q3(6, 4, 9, 9, 10, 4, '#7f97b8', '#64799a', '#526585');
      q3(2, 7, 8, 6, 10, 5, '#d9705f', '#b35247', '#9a443c');
      sideL(3, 14, 0, 5, 3, 7, '#d9705f');
      sideL(11, 14, 0, 7, 4, 4, '#7f97b8');
    },
    stand: [-6, 8, 0],
  },
  books2: {
    n: '漫画堆',
    w: 24,
    d: 11,
    h: 20,
    x: 156,
    y: 66,
    draw() {
      stack(12, 1, 0, 9, 17);
      stack(0, 1, 0, 5, 12);
    },
  },
  books3: {
    n: '杂志堆',
    w: 13,
    d: 11,
    h: 10,
    x: 80,
    y: 140,
    draw() {
      stack(0, 1, 0, 4, 44);
      q3(3, 3, 5, 5, 8, 4, '#5a3826', '#fffaf0', '#d8ccba');
    },
  },
  kitchen: {
    n: '小厨房',
    w: 28,
    d: 17,
    h: 40,
    x: 112,
    y: 1,
    draw() {
      wd(0, 0, 28, 17, 0, 25);
      for (const x of [2, 15]) {
        sideL(x, 17, 0, 3, 11, 19, WOOD.t);
        sideL(x + 8, 17, 0, 14, 1, 4, WOOD.d);
      }
      q3(-1, 0, 30, 18, 25, 2, '#e6e2d6', '#f4f0e4', '#cbc6b8');
      // 水槽和水龙头
      flat(2, 3, 13, 14, 27, '#a9b8bc');
      flat(3, 4, 12, 13, 27, '#8a9aa0');
      // 弯管水龙头
      const [fs, fy] = at(6, 3, 27);
      P.g.fillStyle = '#eef3f5';
      P.g.fillRect(fs, fy - 11, 1, 11);
      P.g.fillRect(fs - 5, fy - 12, 6, 1);
      P.g.fillRect(fs - 6, fy - 11, 1, 4);
      P.g.fillStyle = '#9aa8b0';
      P.g.fillRect(fs + 1, fy - 11, 1, 11);
      P.g.fillRect(fs - 5, fy - 11, 5, 1);
      P.g.fillStyle = '#d9705f';
      P.g.fillRect(fs + 2, fy - 3, 2, 1);
      // 单口灶和雪平锅
      q3(15, 3, 12, 12, 27, 2, '#4a4048', '#3a3038', '#2a2230');
      cyl(21, 9, 29, 6, 5, ['#f4d488', '#dcb052', '#b48c38'], '#fff0c8');
      flat(18, 7, 21, 9, 35, '#8fb070');
      flat(21, 10, 24, 11, 35, '#e8a07a');
      q3(20, 14, 2, 7, 33, 1, WOOD.t, WOOD.l, WOOD.r);
      // 碗架
      for (const [x, c] of [
        [2, '#fffaf0'],
        [5, '#7f97b8'],
        [8, '#fffaf0'],
      ])
        q3(x, 14, 3, 3, 27, 4, c, c, '#cbbda8');
    },
    stand: [14, 24, 3],
  },
  tower: {
    n: '猫爬架',
    w: 20,
    d: 18,
    h: 54,
    x: 116,
    y: 60,
    draw() {
      q3(0, 0, 20, 18, 0, 3, '#d8b890', '#c09a6c', '#a5804f');
      const rope = (x, y, z, h) => {
        q3(x, y, 4, 4, z, h, '#e0cba0', '#d8bf90', '#b89a68');
        for (let v = z + 1; v < z + h; v += 2) sideL(x, y + 4, 0, v, 4, 1, '#b89a68');
      };
      rope(2, 2, 3, 40);
      rope(14, 12, 3, 17);
      q3(8, 6, 12, 12, 20, 3, '#efe0c8', '#d8b890', '#b8966a');
      // 小窝
      q3(1, 6, 10, 11, 3, 11, '#d9a878', '#c08c5c', '#a57446');
      sideL(3, 17, 0, 4, 6, 7, '#4a3028');
      q3(-1, -1, 15, 14, 43, 3, '#efe0c8', '#d8b890', '#b8966a');
      q3(1, 1, 11, 10, 46, 1, '#d9705f', '#b35247', '#9a443c');
      // 垂下来的小球
      P.g.fillStyle = '#8a6a52';
      const [s, y] = at(13, 13, 43);
      P.g.fillRect(s, y, 1, 9);
      P.g.fillStyle = '#7fa88a';
      P.g.fillRect(s - 1, y + 9, 3, 3);
    },
    spots: { cat: [7, 7, 47] },
    stand: [10, 25, 3],
  },
};

function blanket(up = 0) {
  q3(-1, 16, 44, 46, 4, 3 + up, '#7f97b8', '#64799a', '#526585');
  flat(-1, 16, 43, 22, 7 + up, '#fff4d8');
  for (let y = 26; y < 60; y += 9)
    for (let x = 3 + (y & 1) * 5; x < 40; x += 10) {
      flat(x, y, x + 4, y + 1, 7 + up, '#dfe8f0');
      flat(x + 1, y + 1, x + 3, y + 3, 7 + up, '#dfe8f0');
    }
  flat(20, 23, 21, 61, 7 + up, '#6f88aa');
  q3(1, 46, 13, 12, 7 + up, 2, '#e8b04a', '#c98b34', '#b07a2c');
  q3(9, 54, 5, 7, 7 + up, 1, '#e8b04a', '#c98b34', '#b07a2c');
}

// 随手放在地上的小东西，不挡路
function paintLitter() {
  // 杂志：封面图、标题、底下一行小字
  const mag = (x, y, c) => {
    flat(x + 1, y + 1, x + 11, y + 13, 0, 'rgba(50,28,40,.25)');
    flat(x, y, x + 10, y + 12, 0, '#fffaf0');
    flat(x, y, x + 10, y + 3, 0, c);
    flat(x + 2, y + 5, x + 8, y + 9, 0, c);
    flat(x + 3, y + 6, x + 5, y + 8, 0, '#ffe0b0');
    flat(x + 2, y + 10, x + 7, y + 11, 0, '#b0a494');
  };
  mag(118, 90, '#d9705f');
  mag(123, 96, '#7fa88a');
  mag(92, 56, '#e8b04a');
  mag(40, 128, '#7f97b8');
  // 零食袋、揉成团的纸、一只袜子、空罐子
  q3(98, 112, 7, 5, 0, 3, '#e8b04a', '#d9705f', '#b35247');
  cyl(50, 101, 0, 6, 1.7, ['#f08a78', '#d9705f', '#b35247'], '#e4e0dc');
  cyl(45, 99, 0, 6, 1.7, ['#a8cca8', '#7fa88a', '#5f866d'], '#e4e0dc');
  for (const [x, y] of [
    [74, 30],
    [79, 33],
    [70, 34],
  ])
    q3(x, y, 3, 3, 0, 2, '#fffaf0', '#e6dccb', '#cfc4b0');
  flat(130, 46, 136, 50, 0, '#7fa88a');
  flat(134, 48, 138, 54, 0, '#7fa88a');
  // 拖鞋
  for (const y of [DOOR.y + 5, DOOR.y + 11]) {
    flat(14, y, 22, y + 4, 0, '#d9705f');
    flat(18, y, 22, y + 4, 1, '#f0a090');
  }
  // 毛线球、逗猫棒、袜子、游戏卡带
  stamp(94, 150, -2, ['..kkkk..', '.kfeeek.', 'kfeeeedk', 'keedeedk', 'kedeeddk', '.kdeedk.', '..kkkk..'], {
    k: '#a04a5c',
    f: '#ffc4cc',
    e: '#f08a9a',
    d: '#cf6a7c',
  });
  P.g.fillStyle = '#f08a9a';
  for (let i = 0; i < 16; i++)
    P.g.fillRect(92 - 148 + P.ox - i, ((92 + 148) >> 1) + P.oy + 2 + Math.round(Math.sin(i * 0.7) * 2), 1, 1);
  flat(128, 74, 133, 77, 0, '#fffaf0');
  flat(131, 77, 134, 81, 0, '#fffaf0');
  // 连着老电视的游戏手柄
  P.g.fillStyle = '#4a3a40';
  for (let i = 0; i < 17; i++)
    P.g.fillRect(25 - 62 + P.ox + i, ((25 + 62) >> 1) + P.oy + Math.round(i * 0.35 + Math.sin(i * 0.6) * 1.5), 1, 1);
  q3(36, 54, 6, 10, 0, 2, '#e8e0d4', '#cbbfae', '#b0a494');
  flat(38, 55, 39, 58, 2, '#3a3038');
  flat(37, 56, 40, 57, 2, '#3a3038');
  flat(38, 61, 40, 62, 2, '#d9705f');
  // 从电脑桌拖出来的电线
  P.g.fillStyle = '#4a3a40';
  for (let i = 0; i < 26; i++)
    P.g.fillRect(24 - 26 + P.ox - i, 25 + P.oy + (i >> 1) + Math.round(Math.sin(i * 0.4) * 2), 1, 1);
}

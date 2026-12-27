// 基地外壳：废弃的地铁设备室。水泥墙、旧瓷砖、管道、涂鸦，和一扇朝着隧道的窗
const TUN = { y: 40, w: 68, z: 34, h: 36 }; // 左墙上朝隧道的窗
const GATE = { y: 128, w: 26, h: 66, deep: 24 }; // 左墙上的货梯门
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
function paintRock(size = ROCK) {
  const g = canvas(size.w, size.h),
    { w, h } = size,
    more = (w * h) / (ROCK.w * ROCK.h);
  g.fillStyle = '#15111f';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200 * more; i++) {
    const x = hash(i, 71) * w,
      y = hash(i, 72) * h,
      n = noise(x / 60, y / 26);
    g.fillStyle = n > 0.6 ? '#231c33' : n > 0.4 ? '#1c1729' : '#110e1a';
    g.fillRect(x | 0, y | 0, 3 + ((hash(i, 73) * 9) | 0), 1 + ((hash(i, 74) * 3) | 0));
  }
  // 石头：左上亮、右下暗，有裂纹
  for (let i = 0; i < 110 * more; i++) {
    const x = (hash(i, 81) * w) | 0,
      y = (hash(i, 82) * h) | 0,
      r = 4 + hash(i, 83) * 9;
    for (let q = -r - 1; q < r; q++)
      for (let u = -r * 1.6; u < r * 1.6; u++) {
        const d = Math.hypot(u / 1.5, q) / r + (noise(u / 9 + i * 9, q / 6) - 0.5) * 0.45;
        if (d > 1) continue;
        const k = -u * 0.5 / r - q / r + (noise(u / 7 + i, q / 4 + i) - 0.5) * 1.1;
        g.fillStyle = d > 0.85 && k < 0.2 ? '#0e0b18' : Math.abs(noise(u / 5 + i * 3, q / 5) - 0.5) < 0.035 ? '#17121f' : k > 0.75 ? '#463c5c' : k > 0.15 ? '#342b47' : k > -0.6 ? '#2a223c' : '#1e182c';
        g.fillRect((x + u) | 0, (y + q) | 0, 1, 1);
      }
  }
  // 埋在土里的东西：菊石、骨头、绳文陶器、恐龙头骨、一罐很多年前的猫粮
  const BURIED = [
    ['...llll....', '..lmmmml...', '.lmdddmml..', 'lmdmmmdmml.', 'lmdmddmdml.', 'lmdmdmmdml.', 'lmmdddddml.', '.lmmmmmmlll', '..llllllll.'],
    ['ll.......ll', 'lml.....lml', '.lmlllllml.', '.lmmmmmmml.', 'lml.....lml', 'll.......ll'],
    ['.lmlmlml.', 'lmlmlmlml', '.mmmmmmm.', '..mdmdm..', '.lmmmmmm.', '.lmdmdmm.', '.lmmmmmd.', '..lmmmd..', '...mmd...'],
    ['.....lllllll....', '...llmmmmmmml...', '..lmmmmddmmmml..', '.lmmmmmddmmmmml.', 'lmmdmmmmmmmmmml.', 'lmmmmmmmmmmmmm..', '.ldldldldmmmm...', '..........mmml..', '.lmlmlmlmmmml...', '..lllllllll.....'],
    ['.lllll.', 'lmmmmml', 'rrrrrrr', 'rlrlrrr', 'rrrrrrr', 'lmmmmml', '.ddddd.'],
  ];
  for (const [k, x, y] of [
    [0, 96, 470],
    [1, 250, 610],
    [2, 700, 560],
    [3, 150, 250],
    [4, 610, 640],
    [0, 800, 330],
    [1, 742, 180],
    [3, 420, 676],
    [2, 60, 360],
  ])
    g.drawImage(sprite(BURIED[k], { l: '#b8a890', m: '#8a7a74', d: '#4e4258', r: '#9a4a54' }, k & 1), x, y);
  // 从上面扎下来的树根
  for (let i = 0; i < 16; i++) {
    let x = hash(i, 85) * w;
    for (let y = 0; y < 30 + hash(i, 86) * 90; y++) {
      x += (hash(i, y) - 0.5) * 1.6;
      g.fillStyle = y % 3 ? '#4e3a44' : '#6e5458';
      g.fillRect(x | 0, y, y < 26 ? 2 : 1, 1);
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
  return g;
}

function paintHide() {
  const { w, d, h } = BASE;
  // 水泥板
  onL(0, 0, d, h, '#6c7492');
  onR(0, 0, w, h, '#858fac');
  for (let i = 0; i < 620; i++) {
    const v = (hash(i, 1) * h) | 0,
      k = hash(i, 4);
    onL((hash(i, 2) * (d - 5)) | 0, v, 2 + ((k * 4) | 0), 1, k > 0.5 ? '#626a88' : '#7a82a0');
    onR((hash(i, 3) * (w - 5)) | 0, v, 2 + ((k * 4) | 0), 1, k > 0.5 ? '#7a84a2' : '#929cb8');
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
        if (b > a) {
          const lost = k > 0.94,
            t = r === 6 ? (lost ? '#4a5464' : light ? '#3fa08c' : '#33867a') : c;
          put(a, r * 5 + 1, b - a, 4, t);
          if (lost) {
            // 掉了的地方露出砖
            put(a, r * 5 + 1, b - a, 2, '#6a4048');
            put(a + 1, r * 5 + 3, Math.max(1, b - a - 2), 2, '#54303e');
          } else {
            put(a, r * 5 + 4, b - a, 1, r === 6 ? '#7fd8c0' : light ? '#eef4ec' : '#c8d2ce');
            put(b - 1, r * 5 + 1, 1, 3, r === 6 ? '#256a62' : light ? '#aab6b4' : '#8c9a9c');
          }
        }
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
  // 左墙顶上一根方形的大通风管：接缝、铆钉、出风口
  onL(0, 95, d, 2, 'rgba(20,14,40,.35)');
  onL(0, 97, d, 12, '#4a5270');
  onL(0, 107, d, 2, '#8a94b4');
  onL(0, 97, d, 2, '#30364e');
  for (let y = 6; y < d; y += 24) {
    onL(y, 96, 3, 14, '#5e6888');
    onL(y, 96, 1, 14, '#2a3048');
    for (const v of [99, 103, 107]) onL(y + 1, v, 1, 1, '#a8b0cc');
  }
  for (const y of [38, 86]) {
    onL(y, 99, 14, 7, '#1c1f30');
    for (let v = 100; v < 106; v += 2) onL(y + 1, v, 12, 1, '#6a7494');
  }
  // 右墙：水管、红色阀门，和一捆捆彩色的线
  pipe(onR, w, 106, 4, '#5a7f8e', '#a0ccd4', '#38586a');
  for (const [v, c] of [
    [104, '#c04a90'],
    [103, '#2f9ab0'],
    [102, '#c89038'],
  ])
    for (let x = 0; x < w; x++) onR(x, v + (noise(x / 9, v) > 0.6 ? 1 : 0), 1, 1, c);
  for (const [x, v] of [[30, 103], [150, 103]])
    ['.rrrr.', 'r.rr.r', 'rrddrr', 'rrddrr', 'r.rr.r', '.rrrr.'].forEach((r, j) =>
      [...r].forEach((c, i) => c !== '.' && onR(x + i, v + 6 - j, 1, 1, c === 'd' ? '#ffd0c0' : '#d8404a')),
    );
  // 左墙的电闸箱
  onL(110, 52, 12, 17, '#2a2e44');
  onL(111, 53, 10, 15, '#5a6484');
  onL(111, 66, 10, 2, '#8a94b4');
  for (const [y, v, c] of [[112, 61, '#4dffb8'], [115, 61, '#4dffb8'], [118, 61, '#ff5a5a']]) (onL(y, v, 2, 2, c), onL(y, v - 5, 2, 4, '#23263a'), onL(y, v - 3, 2, 1, '#d8dcec'));
  onL(115, 52, 1, 1, '#ffd23f');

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

  // 屏幕墙的背板：一整面黑色吸音板，拼缝和铝边
  onR(35, 43, 110, 61, '#1a1828');
  for (let x = 36; x < 144; x += 9) for (let v = 44; v < 103; v += 10) (onR(x, v, 8, 9, '#232134'), onR(x, v + 8, 8, 1, '#302d44'), onR(x + 7, v, 1, 8, '#1c1a2a'));
  onR(35, 43, 110, 1, '#54526e');
  onR(35, 103, 110, 1, '#6a688a');
  onR(35, 43, 1, 61, '#54526e');
  onR(144, 43, 1, 61, '#32304a');
  // 从背板底下垂到桌上的线
  for (let n = 0; n < 12; n++)
    for (let i = 0; i < 20; i++) onR(42 + n * 9 + Math.round(Math.sin(i * 0.2 + n * 2) * 2), 24 + i, 1, 1, ['#1c1a2c', '#1c1a2c', '#4a2a50', '#1f4a5a'][n % 4]);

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
  flat(0, 0, w, d, 0, '#6e7492');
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
      n > 0.6 ? '#7c829e' : n > 0.4 ? '#686e8c' : '#5e6480',
    );
  }
  for (let y = 0; y < d; y += 26) (flat(0, y, w, y + 1, 0, '#4c5170'), flat(0, y + 1, w, y + 2, 0, '#8288a4'));
  for (let x = 0; x < w; x += 30) (flat(x, 0, x + 1, d, 0, '#4c5170'), flat(x + 1, 0, x + 2, d, 0, '#8288a4'));
  // 老站台留下的盲道
  for (let y = 0; y < d; y += 5) {
    if (hash(y, 131) > 0.86) continue;
    const worn = hash(y, 132) > 0.6;
    flat(32, y, 37, y + 5, 0, '#5a4a40');
    flat(32, y, 36, y + 4, 0, worn ? '#a88a48' : '#d8a840');
    for (const [a, b] of [[1, 1], [3, 1], [1, 3], [3, 3]]) flat(32 + a, y + b, 33 + a, y + b + 1, 0, worn ? '#c8a860' : '#ffdc80');
  }
  // 地上的光纤槽
  for (let i = 1; i < FIBER.length; i++) {
    const [a, b] = FIBER[i - 1],
      [c, e] = FIBER[i],
      n = Math.hypot(c - a, e - b);
    for (let q = 0; q <= n; q++) {
      const x = Math.round(a + ((c - a) * q) / n),
        y = Math.round(b + ((e - b) * q) / n);
      flat(x - 1, y - 1, x + 2, y + 2, 0, '#1c1a2c');
    }
  }
  // 控制台前的钢格板：底下透出蓝光
  flat(38, 25, 150, 48, 0, '#1f4a72');
  flat(60, 30, 128, 44, 0, '#2f7aa0');
  flat(78, 33, 112, 41, 0, '#5ab8d0');
  for (let x = 38; x < 150; x += 3) flat(x, 25, x + 2, 48, 0, '#2c2e46');
  for (let y = 25; y < 48; y += 5) flat(38, y, 150, y + 1, 0, '#6a7092');
  flat(38, 47, 150, 48, 0, '#a0a8c8');
  flat(149, 25, 150, 48, 0, '#a0a8c8');
  // 货梯口的黄黑警示线
  for (let y = GATE.y - 5; y < GATE.y + GATE.w + 5; y++)
    for (let x = 0; x < 26; x++) {
      const edge = x > 20 || y < GATE.y - 1 || y > GATE.y + GATE.w;
      if (edge) flat(x, y, x + 1, y + 1, 0, mod(x + y, 8) < 4 ? '#f0c030' : '#2a2a34');
    }
  // 地毯：深色底，角上一只霓虹猫头，四周走线
  const R0 = { x: 46, y: 70, w: 58, d: 50 },
    face0 = ['x..........x', 'xx........xx', 'xxx......xxx', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', 'xx.xxxxxx.xx', 'xx.xxxxxx.xx', 'xxxxxxxxxxxx', 'xxxxx..xxxxx', '.xxxxxxxxxx.', '..xxxxxxxx..'];
  flat(R0.x + 1, R0.y + 2, R0.x + R0.w + 2, R0.y + R0.d + 2, 0, 'rgba(12,8,30,.4)');
  inkT(R0.x, R0.y, R0.x + R0.w, R0.y + R0.d, 0, (a, b) => {
    a |= 0;
    b |= 0;
    const e = Math.min(a, b, R0.w - 1 - a, R0.d - 1 - b);
    if (e < 1) return '#ffa2ca';
    if (e < 3) return '#6a2a62';
    if (e === 4) return (a + b) % 9 < 6 ? '#48b6ac' : '#2a1c48';
    // 角上织着一只猫头
    const c = face0[b - 36]?.[a - 9];
    if (c === 'x') return b < 39 ? '#ffa2ca' : '#f070a8';
    if (c === '.' && b > 40 && a > 10 && a < 19) return '#8ff4e8';
    return e > 6 && (a % 12 === 3 || b % 11 === 5) && hash((a / 12) | 0, (b / 11) | 0) > 0.45 ? '#4a2a72' : noise(a / 2, b / 2) > 0.7 ? '#2e2050' : '#261a44';
  });
  // 毯子两头的流苏
  for (let y = 1; y < R0.d; y += 2) flat(R0.x + R0.w, R0.y + y, R0.x + R0.w + 2, R0.y + y + 1, 0, '#c86a9c');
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
  face(slab, 'l', 0, -13, w, 13, '#3e4360');
  face(slab, 'r', 0, -13, d, 13, '#2c304a');
  for (let i = 0; i < 90; i++) face(slab, i & 1 ? 'l' : 'r', (hash(i, 141) * (d - 4)) | 0, -12 + ((hash(i, 142) * 9) | 0), 3, 1, i & 1 ? '#565c7c' : '#3c4160');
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
  const can = (x, y, r) => keg(x, y, 0, 6, 2, r, TONE.steel[4], (e, v) => (v === 3 ? TONE.cream[5] : 0));
  can(110, 72, TONE.leaf);
  can(114, 76, TONE.leaf);
  can(41, 112, TONE.red);
  // 泡面桶、纸团、散落的打印纸
  keg(108, 126, 0, 6, 4, TONE.cream, TONE.orange[4], (e, v) => (v > 1 && v < 4 ? TONE.red[e > 0.2 ? 2 : 3] : 0));
  for (const x of [105, 107]) flat(x, 120, x + 1, 129, 7, TONE.wood[3]);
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
  rockC ||= paintRock();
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
  onL(y - 7, 0, w + 14, h + 9, '#2a2e44');
  onL(y - 7, h + 7, w + 14, 2, '#7a84a6');
  for (let v = 6; v < h + 4; v += 12) (onL(y - 6, v, 1, 2, '#a8b0cc'), onL(y + w + 5, v, 1, 2, '#a8b0cc'));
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
  onL(y + 2, h + 10, 22, 16, '#54526e');
  onL(y + 3, h + 11, 20, 14, '#0e0a14');
  wallText(wallL, 'r', BASE.d - y - 20, h + 13, 'B7', 2, '#ffae5a');
}

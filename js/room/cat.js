// 三花猫。外形是手画的几层：头、身体、腿、尾巴；毛色另外算，按“长在猫身上的哪里”取颜色，
// 所以同一只猫坐着、走着、睡着，花纹都对得上。每只猫的花纹都是随机长出来的

// 从暗到亮五档
const FUR = {
  white: [
    ['#a394b4', '#cbbccb', '#efe5e2', '#fdf7f0', '#ffffff'],
    ['#a8917f', '#d3bda6', '#f3e4cf', '#fdf3e2', '#fffaf0'],
  ],
  orange: [
    ['#9c4526', '#c96a2e', '#ec9240', '#f8b160', '#ffcf88'],
    ['#8a3420', '#b64e26', '#dc7233', '#ee9450', '#fbb676'],
    ['#a45c28', '#cd8436', '#eeaa50', '#f9c674', '#ffdd9c'],
  ],
  black: [
    ['#0b0910', '#141119', '#1e1a26', '#2d2736', '#443c50'],
    ['#0a0b14', '#12141f', '#1b1e2d', '#292d40', '#3f445c'],
  ],
  // 淡化三花：灰和奶油
  cream: [['#b07a58', '#d3a07a', '#efc7a0', '#f8dabb', '#ffebd4']],
  grey: [
    ['#4c5068', '#666c86', '#858ca6', '#a2a9c0', '#c0c6d8'],
    ['#5a4e62', '#766a80', '#958a9e', '#b1a7b8', '#cdc5d2'],
  ],
  // 虎斑：棕底黑纹
  tabby: [['#3a2c2c', '#5c473e', '#82684f', '#a0856a', '#bca387']],
};
// 花型：[名字, 权重]
const COAT_KINDS = [
  ['三花', 5],
  ['八字脸三花', 4],
  ['飞点三花', 3],
  ['虎斑三花', 3],
  ['奶油三花', 3],
];

// 鼻屎：鼻子边、嘴角，左右都可能
const SMUDGES = [[[8, 9], [7, 10], [8, 10]], [[4, 9], [4, 10], [5, 10]], [[5, 9], [4, 9]], [[7, 8]], [[7, 9], [8, 9]]];
function rollCoat(seed, any) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const R = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    of = (a, b) => a + R() * (b - a),
    one = (l) => l[(R() * l.length) | 0];
  // 小花自己只长真正的橘、黑、白；虎斑和奶油色留给别人家的猫
  const kinds = any ? COAT_KINDS : COAT_KINDS.slice(0, 3);
  let k = R() * kinds.reduce((a, b) => a + b[1], 0);
  const kind = kinds.find((q) => (k -= q[1]) < 0)[0],
    pale = kind === '奶油三花',
    tabby = kind === '虎斑三花',
    dots = kind === '飞点三花',
    split = kind === '八字脸三花',
    flip = (c) => (c === 'o' ? 'b' : 'o'),
    first = R() < 0.5 ? 'o' : 'b',
    pal = { w: one(FUR.white), o: one(pale ? FUR.cream : FUR.orange), b: one(pale ? FUR.grey : tabby ? FUR.tabby : FUR.black) };
  // 脸：左右各一块颜色，中间一道白，往下变宽
  const sides = [first, flip(first)],
    ears = sides.map((c) => (R() < 0.8 ? c : flip(c))),
    low = sides.map(() => (dots ? of(0.3, 0.44) : split ? of(0.62, 0.8) : of(0.44, 0.84))),
    mid = of(-0.22, 0.22),
    gap = split ? of(0.08, 0.16) : dots ? of(0.2, 0.45) : of(0.02, 0.36),
    grow = split ? of(0.5, 0.8) : of(0.1, 0.5);
  // 身上：大小不一的斑，橘黑轮着来，后面的盖住前面的。v 是离脊背多远，正负是左右两侧
  const n = dots ? 4 + ((R() * 3) | 0) : 4 + ((R() * 4) | 0),
    spots = [];
  let c = one(['o', 'b']);
  for (let i = 0; i < n; i++) {
    spots.push({ c, u: (i + of(0.1, 0.9)) / n, v: of(-0.75, 0.75), a: dots ? of(0.09, 0.17) : of(0.13, 0.3), b: dots ? of(0.25, 0.45) : of(0.4, 0.8), p: of(0, 9) });
    if (R() < 0.8) c = flip(c);
  }
  spots.sort(() => R() - 0.5);
  // 尾巴：两三截颜色
  const t0 = one(['o', 'b']),
    cut = [of(0.3, 0.6), of(0.65, 1.1)],
    tail = [t0, flip(t0), R() < 0.5 ? 'w' : t0];
  return {
    seed,
    kind,
    pal,
    tabby,
    nose: R() < 0.8 ? '#f58a94' : '#8a5058',
    smudge: R() < 0.35 && [one(['o', 'b']), one(SMUDGES)],
    socks: [0, 0, 0, 0].map(() => (R() < 0.28 ? one(['o', 'b']) : 'w')),
    head(x, y) {
      const i = x < mid ? 0 : 1;
      if (y < 0.28 && Math.abs(x) > 0.3) return ears[x < 0 ? 0 : 1];
      if (y > 0.62 && Math.abs(x) < 0.5) return 'w';
      if (y > low[i] + 0.08 * Math.sin(x * 9 + mid * 40)) return 'w';
      return Math.abs(x - mid) < gap * (0.35 + y * grow * 2.4) ? 'w' : sides[i];
    },
    body(u, v) {
      let r = 'w';
      for (const q of spots) {
        const du = (u - q.u) / q.a,
          dv = (v - q.v) / q.b,
          w = Math.atan2(dv, du);
        if (Math.hypot(du, dv) < 1 + 0.2 * Math.sin(w * 3 + q.p) + 0.1 * Math.sin(w * 5 + q.p * 2)) r = q.c;
      }
      return r;
    },
    tail: (t) => tail[t < cut[0] ? 0 : t < cut[1] ? 1 : 2],
  };
}
// 照着两张照片画的花色，默认是第一只
const wob = (a, b = 0) => 0.05 * Math.sin(a * 11 + b) + 0.03 * Math.sin(a * 23 + b * 3);
const PHOTO_COATS = [
  {
    // 左脸橘、右脸黑，鼻梁一道白；背上橘黑相间的斜带
    seed: 'p1',
    kind: '鼻屎三花',
    // 鼻子边上沾着的一小撮橘毛：颜色，和在脸上的哪几格
    smudge: ['o', [[8, 9], [7, 10], [8, 10]]],
    pal: { w: FUR.white[0], o: FUR.orange[0], b: FUR.black[0] },
    nose: '#f58a94',
    socks: ['w', 'w', 'w', 'w'],
    head(x, y) {
      if (y > 0.66 || (y > 0.5 && Math.abs(x) < 0.45)) return 'w';
      return Math.abs(x - 0.05) < 0.03 + y * 0.42 ? 'w' : x < 0 ? 'o' : 'b';
    },
    body(u, v) {
      const a = Math.abs(v),
        k = u - 0.3 * a + wob(a, 1) + (v < 0 ? 0.08 : 0);
      if (a > 0.66 + wob(u, 2)) return 'w';
      if (u < 0.42 && a > 0.3 + wob(u, 4) && u > 0.12) return 'w';
      return k > 0.72 ? 'o' : k > 0.46 ? 'b' : k > 0.24 ? 'o' : k > 0.08 ? 'b' : 'o';
    },
    tail: (t) => (t < 0.28 ? 'o' : t < 0.52 ? 'b' : t < 0.78 ? 'o' : 'b'),
  },
  {
    // 额头中间一撮黑，身上大片的白，肩上一块黑
    seed: 'p2',
    kind: '奶白三花',
    pal: { w: FUR.white[0], o: FUR.orange[2], b: FUR.black[0] },
    nose: '#f58a94',
    socks: ['w', 'w', 'w', 'w'],
    head(x, y) {
      if (y > 0.7 || (y > 0.45 && Math.abs(x) < 0.38 + (y - 0.45))) return 'w';
      if (Math.abs(x - 0.05) < 0.17 && y < 0.5) return 'b';
      return x < 0 ? 'o' : x < 0.42 && y > 0.3 ? 'o' : 'b';
    },
    body(u, v) {
      const a = Math.abs(v);
      if (Math.hypot((u - 0.68) / 0.24, (a - 0.1) / 0.55) < 1 + wob(u + a, 3) * 3) return 'b';
      if (Math.hypot((u - 0.88) / 0.13, (a - 0.45) / 0.3) < 1) return 'o';
      if (Math.hypot((u - 0.32) / 0.14, (a - 0.05) / 0.3) < 1 + wob(u, 1) * 3) return 'o';
      return u + wob(a, 5) < 0.13 && a < 0.7 ? 'b' : 'w';
    },
    tail: (t) => (t < 0.2 ? 'w' : t < 0.6 ? 'b' : t < 0.8 ? 'o' : 'b'),
  },
];
// 三种颜色都要看得见，白的不能太多也不能太少；不合格就重长
function makeCoat(seed, any) {
  if (typeof seed === 'string') return PHOTO_COATS.find((c) => c.seed === seed) || PHOTO_COATS[0];
  for (let k = 0; ; k++) {
    const c = rollCoat(seed + k * 7919, any),
      n = { w: 0, o: 0, b: 0 },
      dots = c.kind === '飞点三花';
    let all = 0;
    for (const side of [1, -1]) for (const pose of ['sit', 'walk1', 'sitB']) for (const q of catPixels(pose, side < 0, false, c)) if (q.fur) (n[q.fur]++, all++);
    const lo = Math.min(n.o, n.b) / all,
      w = n.w / all;
    if (k > 60 || (lo > (dots ? 0.1 : 0.13) && w > 0.36 && w < (dots ? 0.76 : 0.68))) return Object.assign(c, { seed, share: n });
  }
}
const strays = new Map(); // 别人家的猫，什么花色都有
const strayCoat = (n) => (strays.has(n) || strays.set(n, makeCoat(n * 131 + 17, true)), strays.get(n));

// ---------- 外形 ----------
// 数字是毛的明暗（1 暗 5 亮），字母 a–e 是一定白的地方（嘴边、爪子），也分五档
const CAT_HEAD = [
  '..3.......3..',
  '.343.....343.',
  '.4p43...34p3.',
  '.4pp44444pp3.',
  '3444555554443',
  '4445555555443',
  '4444455554443',
  '444P44444P443',
  'dddPddnddPddc',
  'dffdsdmdsdffc',
  '.ddddsssddcc.',
  '..ccddddccb..',
];
const CAT_HEAD_BACK = [
  '..3.......3..',
  '.343.....343.',
  '.4443...3443.',
  '.44444444443.',
  '3444555554443',
  '4445555555443',
  '4445555554443',
  '4444555544443',
  '3444444444433',
  '3344444444433',
  '.33344444332.',
  '..222333222..',
];
const HEADW = 13;
// 圆滚滚的一团，左上方受光
function puffy(w, h, white) {
  const out = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = ((x + 0.5) / w) * 2 - 1,
        b = ((y + 0.5) / h) * 2 - 1;
      if (Math.abs(a) ** 2.3 + Math.abs(b) ** 2.3 > 1) continue;
      const l = -a * 0.25 - b * 0.85;
      let k = l > 0.52 ? 4 : l > 0.02 ? 3 : l > -0.58 ? 2 : 1;
      const wh = white === 1 || (white && b > white + 0.12 * Math.sin(x * 1.3));
      if (wh) k = Math.min(4, k + 1);
      out.push([x, y, k, wh]);
    }
  return out;
}
// 每种姿势由几团拼成：[横, 纵, 宽, 高, 从哪往下是白的（1 全白）]。
// uv 把第一团对应到猫身上：u 从屁股 0 到肩膀 1，v 从脊背 0 到肚子 1
const flank = (a, b) => [a, b];
const SITTING = { w: 20, h: 21, parts: [[0, 8, 17, 13], [8, 8, 11, 13, 1]], uv: (a, b) => [1 - b, a * 0.9], legLine: [13, 15, 21], tail: 'curl' };
const CAT_POSE = {
  sit: { ...SITTING, head: [6, 0] },
  groom: { ...SITTING, head: [6, 1], lick: 1 },
  sitB: { w: 20, h: 21, parts: [[1, 8, 18, 13]], uv: (a, b) => [1 - b, a * 2 - 1], back: 1, head: [4, 0], tail: 'down' },
  walk: { w: 29, h: 21, parts: [[3, 6, 20, 11, 0.4], [15, 8, 8, 8, 1]], uv: flank, head: [15, 1], legs: 1, tail: 'up' },
  walkB: { w: 29, h: 21, parts: [[3, 6, 20, 11, 0.4]], uv: flank, back: 1, head: [15, 0], legs: 1, tail: 'up' },
  loaf: { w: 24, h: 17, parts: [[0, 5, 23, 12, 0.72], [11, 9, 11, 8, 1]], uv: flank, head: [10, 1], tail: 'wrap' },
  lie: { w: 27, h: 19, parts: [[0, 4, 21, 12, 0.35], [11, 7, 10, 8, 1]], uv: flank, head: [11, 0], reach: 1 },
  sleep: { w: 24, h: 17, parts: [[0, 1, 23, 14]], uv: (a, b) => [a, b * 0.62], head: [10, 3], tail: 'hug' },
  peek: { w: 15, h: 14, head: [1, 0], paws: 1 },
  stretch: { w: 30, h: 21, parts: [[3, 3, 20, 11, 0.45]], uv: flank, head: [16, 9], legs: 2, tail: 'up', slope: 1 },
};
// 尾巴：一串点，从根到尖，三点粗
const CAT_TAIL = {
  curl: [
    [[3, 19], [1, 19], [0, 19], [-2, 18], [-3, 17], [-4, 16], [-4, 14], [-4, 13], [-3, 12]],
    [[3, 19], [1, 19], [-1, 19], [-2, 19], [-4, 18], [-5, 17], [-5, 15], [-6, 14], [-6, 13]],
  ],
  down: [
    [[9, 17], [9, 18], [10, 19], [12, 19], [13, 19], [15, 19], [16, 19], [17, 18], [18, 17]],
    [[9, 17], [9, 18], [10, 19], [12, 19], [13, 19], [15, 19], [16, 19], [17, 19], [18, 19]],
  ],
  up: [
    [[4, 9], [3, 8], [2, 7], [2, 6], [2, 5], [2, 4], [2, 3], [3, 2], [4, 1]],
    [[4, 9], [3, 8], [2, 7], [1, 6], [1, 5], [1, 4], [1, 3], [1, 2], [2, 1]],
  ],
  wrap: [[[1, 12], [1, 13], [2, 14], [3, 15], [4, 15], [5, 15], [6, 15], [7, 15], [8, 15], [9, 15], [10, 15]]],
  hug: [[[1, 11], [2, 12], [3, 13], [4, 14], [5, 14], [6, 15], [7, 15], [8, 15], [9, 15], [10, 15], [11, 15], [12, 15], [13, 15], [14, 14]]],
};
// 走路八拍。四条腿依次是后外、前外、后内、前内：[胯在哪, 在一圈里慢多少]
const GAIT = 8;
const CAT_LEGS = [
  [7, 0],
  [18, 0.25],
  [10, 0.5],
  [20, 0.75],
];
// 一条腿走到第 q 圈时，脚往前多少、抬多高：六成时间踩着地往后蹬，剩下的抬起来往前迈
function pawAt(q) {
  q = mod(q, 1);
  if (q < 0.6) return [4 - (q / 0.6) * 8, 0];
  const k = (q - 0.6) / 0.4;
  return [-4 + (1 - Math.cos(k * Math.PI)) * 4, Math.sin(k * Math.PI) * 3];
}

// 'walk3' → 走路第 3 拍；'walkB' 开头是背面；'sit2' → 坐着，尾巴在另一边
function catPixels(name, flip, shut, coat) {
  const [, kind, back, num] = name.match(/^([a-z]+)(B?)(\d?)$/),
    pose = CAT_POSE[kind + back] || CAT_POSE[kind],
    beat = num ? num - 1 : 0,
    side = flip ? -1 : 1,
    M = new Map(),
    get = (x, y) => M.get(x + ',' + y),
    set = (x, y, o) => M.set(x + ',' + y, { x, y, ...o }),
    slope = (x) => (pose.slope ? Math.round((x - 3) * 0.36) : 0),
    // 盖在别的东西上面时，贴着的那一圈压暗，轮廓才看得出来
    over = (list, d = 1) => {
      const on = new Set(list.map(([x, y]) => x + ',' + y));
      for (const [x, y] of list)
        for (const [a, b] of AROUND) {
          const q = get(x + a, y + b);
          if (q?.fur && !on.has(x + a + ',' + (y + b)) && !q.dk) ((q.k = Math.max(0, q.k - d)), (q.dk = 1));
        }
      for (const [x, y, o] of list) set(x, y, o);
    },
    white = (x, y, w, h) => puffy(w, h, 1).map(([a, b, k]) => [x + a, y + b, { fur: 'w', k }]),
    // 走起来身子一颠一颠
    bob = kind === 'walk' && beat % 4 > 1 ? -1 : 0,
    // 一条腿从胯到脚一行行画：上面粗，下面细；后腿的脚踝往后折，前腿抬起来时收着腕
    leg = (i) => {
      const down = pose.legs === 2,
        far = i > 1,
        front = i % 2,
        [hx, late] = CAT_LEGS[i],
        [dx, lift] = down ? [front ? 5 : -1, 0] : pawAt(beat / GAIT + late),
        x0 = hx + (down && front ? 1 : 0),
        y0 = down ? (front ? 17 : 10) : 12 + bob,
        y1 = 20 - lift - (far ? 1 : 0),
        // 关节：[走到腿的几成, 横向偏多少]
        J = front
          ? [[0, 0], [0.45, dx * 0.35 - 0.8], [0.78, dx * 0.85 + lift * 0.5], [1, dx - lift * 0.4]]
          : [[0, 0], [0.4, dx * 0.3 + 1], [0.75, dx * 0.85 - 1.6], [1, dx]],
        out = [];
      for (let y = Math.round(y0); y <= Math.round(y1); y++) {
        const k = clamp((y - y0) / (y1 - y0), 0, 1),
          n = Math.max(1, J.findIndex((q) => q[0] >= k)),
          [a, b] = [J[n - 1], J[n]],
          c = x0 + b[1] + ((a[1] - b[1]) * (b[0] - k)) / (b[0] - a[0]),
          paw = Math.round(y1) - y < 2,
          w = paw ? 4 : k < 0.3 ? (front ? 4 : 6) : k < 0.55 ? (front ? 3 : 5) : 3,
          L = Math.round(c - w / 2 + (paw ? 0.7 : 0));
        for (let e = 0; e < w; e++) {
          const thigh = !front && !far && k < 0.5,
            fur = paw || (front && k < 0.4) ? 'w' : thigh ? coat.body((L + e - 3) / 20, ((y - 6 - bob) / 11) * side) : coat.socks[i];
          out.push([L + e, y, { fur: thigh && y > 14 && coat.socks[i] === 'w' ? 'w' : fur, k: (far ? 1 : 3) - (e === w - 1 ? 1 : 0) }]);
        }
      }
      over(out);
    },
    tail = () => {
      const T = CAT_TAIL[pose.tail],
        P = T[(kind === 'walk' ? beat >> 2 : beat) % T.length],
        out = new Map(),
        tall = pose.tail === 'up' || pose.tail === 'curl';
      // 先把点连成线再一截一截上色，色带才整齐
      const L = [];
      P.forEach(([x, y], i) => {
        const [a, b] = P[i - 1] || [x, y],
          n = Math.max(1, Math.abs(x - a), Math.abs(y - b));
        for (let e = 1; e <= n; e++) L.push([Math.round(a + ((x - a) * e) / n), Math.round(b + ((y - b) * e) / n)]);
      });
      L.forEach(([x, y], i) => {
        const c = coat.tail(i / (L.length - 1)),
          ring = coat.tabby && c === 'b' && i % 3 === 0 ? 2 : 0,
          tip = i === L.length - 1;
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            if ((tip || !i) && a && b) continue;
            const Y = Math.min(y + b + bob, pose.h - 1);
            out.set(x + a + ',' + Y, [x + a, Y, { fur: c, k: (tall ? 3 - a : 3 - b) - ring }]);
          }
      });
      over([...out.values()]);
    },
    under = pose.tail === 'curl' || pose.tail === 'up';
  if (under) tail();
  if (pose.legs) (leg(2), leg(3));
  (pose.parts || []).forEach(([px, py, w, h, wh], n) =>
    over(
      puffy(w, h, wh).map(([x, y, k, isW]) => {
        const [u, v] = pose.uv((x + 0.5) / w, (y + 0.5) / h),
          c = isW || n ? 'w' : coat.body(u, v * side);
        // 橘色有淡淡的横纹，虎斑的重一些
        if (c !== 'w' && k > 1 && (x + ((y * 0.5) | 0)) % 4 === 0) k -= c === 'o' ? 1 : coat.tabby ? 2 : 0;
        return [px + x, py + y + slope(x) + bob, { fur: c, k }];
      }),
    ),
  );
  if (pose.legLine) {
    // 两条前腿之间的缝，和胸口蓬出来的毛尖
    const [x, y0, y1] = pose.legLine;
    for (let y = y0; y < y1; y++) set(x, y, { fur: 'w', k: y > 18 ? 0 : 1 });
    for (const [a, b] of [[10, 13], [12, 14], [15, 14], [16, 12]]) set(a, b, { fur: 'w', k: 2 });
  }
  if (pose.legs) (leg(0), leg(1));
  if (pose.reach) {
    // 伸出来的两只前爪，和翻着肉垫的后脚
    for (const [x, y] of [[18, 11], [13, 12]]) {
      const out = [];
      for (let i = 0; i < 6; i++) for (let e = 0; e < 4; e++) out.push([x + e + (i >> 1), y + i, { fur: 'w', k: e === 3 || i > 4 ? 2 : 4 }]);
      over(out, 2);
    }
    over(white(2, 13, 8, 6), 2);
    for (const [x, y] of [[4, 15], [6, 15], [5, 16], [6, 16], [7, 16], [8, 15]]) set(x, y, { c: '#f79aa4' });
  }
  if (pose.head) {
    const [hx, hy0] = pose.head,
      // 头比身子慢半拍
      hy = hy0 + (kind === 'walk' && (beat + 7) % 4 > 1 ? -1 : 0) + (kind === 'walk' && back ? 1 : 0),
      mir = pose.back ? -side : side,
      out = [],
      no = shut || kind === 'sleep' || kind === 'groom';
    (pose.back ? CAT_HEAD_BACK : CAT_HEAD).forEach((r, y) =>
      [...r].forEach((ch, x) => {
        if (ch === '.') return;
        const at = (o) => out.push([hx + x, hy + y, o]),
          c0 = coat.head(((x - 6) / 6) * mir, y / 11),
          // 眼睛周围不长黑毛，不然豆豆眼就看不见了
          c = c0 === 'b' && !pose.back && y > 5 && y < 10 && (Math.abs(x - 3) < 2 || Math.abs(x - 9) < 2) ? 'w' : c0;
        if (ch === 'P') {
          if (no) return at({ fur: c, k: 3 });
          return at({ c: '#140e1c' });
        }
        if (ch === 'p') return at({ c: x % 2 ? '#f79aa4' : '#fbb8bc' });
        if (ch === 'n') return at({ c: coat.nose });
        // 平时抿着嘴，shut 是 2（被摸）的时候才笑
        if (ch === 'm') return at(shut === 2 ? { fur: 'w', k: 3 } : { c: '#c08a94' });
        if (ch === 's') return at(shut === 2 ? { c: '#c08a94' } : { fur: 'w', k: 3 });
        if (ch === 'f') return at({ c: '#ffd0ca' });
        const wh = 'abcde'.indexOf(ch);
        at(wh < 0 ? { fur: c, k: ch - 1 - (c === 'o' && y > 3 && y < 6 && x % 2 ? 1 : 0) } : { fur: 'w', k: wh });
      }),
    );
    // 闭着：眯眼是弯弯的拱，睡着是垂下来的弧
    if (no && !pose.back)
      for (const m of [3, 9])
        for (const d of [-1, 0, 1]) {
          const y = (d === 0) === (kind === 'sleep') ? 8 : 7;
          out.push([hx + m + d, hy + y, { c: '#3a2430' }]);
        }
    if (coat.smudge && !pose.back)
      for (const [x, y] of coat.smudge[1]) out.push([hx + (flip ? 12 - x : x), hy + y, { fur: coat.smudge[0], k: y > 8 ? 2 : 3 }]);
    over(out, 2);
  }
  if (pose.tail && !under) tail();
  if (pose.paws) (over(white(2, 11, 4, 3)), over(white(9, 11, 4, 3)));
  // 舔爪子：一只前爪举到嘴边
  if (pose.lick) {
    const out = [];
    for (let i = 0; i < 6; i++) for (let e = 0; e < 4; e++) if (i || (e && e < 3)) out.push([13 + e + (i > 3 ? 1 : 0), 10 + i + (beat & 1), { fur: 'w', k: e === 3 ? 2 : 4 }]);
    over(out, 2);
  }
  return [...M.values()];
}

// ---------- 成图 ----------
const catPics = new Map();
function catSprite(pose, flip, shut, coat = myCoat) {
  const id = [coat.seed, pose, !!flip, +shut].join();
  let c = catPics.get(id);
  if (c) return c;
  const px = catPixels(pose, flip, shut, coat),
    // 左右留一样多，翻面的时候不会跳；尾巴可能伸到外面
    kind = CAT_POSE[pose.replace(/\d$/, '')] || CAT_POSE[pose.replace(/B?\d?$/, '')],
    pad = kind.tail === 'curl' ? 8 : 2,
    w = kind.w + pad * 2,
    g = canvas(w, kind.h + 2),
    [hx, hy] = kind.head;
  for (const q of px) {
    g.fillStyle = q.c || coat.pal[q.fur][clamp(q.k, 0, 4)];
    const x = q.x + pad;
    g.fillRect(flip ? w - 1 - x : x, q.y + 1, 1, 1);
  }
  tintLine(g, 0.3);
  c = g.canvas;
  // 帽子戴在两只耳朵中间；头像从这里裁
  c.hat = pose === 'sleep' ? null : [flip ? w - 1 - (hx + pad + 6) : hx + pad + 6, hy + 4];
  c.face = [flip ? w - (hx + pad) - 14 : hx + pad - 1, hy, 15, 14];
  catPics.set(id, c);
  return c;
}
// 第几拍；t 走一圈是 8
const catStep = (t, back = '') => 'walk' + back + (mod(Math.floor(t), GAIT) + 1);

// ---------- 小花的花色 ----------
const COAT_KEY = 'tokyo-cat';
let myCoat = PHOTO_COATS[0];
try {
  const v = JSON.parse(localStorage.getItem(COAT_KEY));
  if (v) myCoat = makeCoat(v);
} catch {}
function wearCoat(seed) {
  myCoat = makeCoat(seed);
  try {
    localStorage.setItem(COAT_KEY, JSON.stringify(seed));
  } catch {}
}
// 冰箱上贴着小花的照片：看看它，也可以换花色
function openCat() {
  const H = 126,
    first = myCoat.seed,
    say = () => `${myCoat.kind}。${pick(['胖是毛蓬', '体重：保密', '今天也很圆', '肚子上全是软的', '每一块斑都长在该长的地方'])}`,
    wear = (seed) => (wearCoat(seed), cardLine(say()), sound.mew?.());
  openCard({
    title: '小花',
    line: say(),
    h: H,
    draw(g, t) {
      const f = art(g),
        put = (pose, flip, cx, by, k, shut) => {
          const im = catSprite(pose, flip, shut);
          g.drawImage(im, Math.round(cx - (im.width * k) / 2), by - im.height * k, im.width * k, im.height * k);
        };
      f('#f0c894', 0, 0, CARD_W, H);
      for (let x = 0; x < CARD_W; x += 12) f('#e8bb84', x, 0, 6, 86);
      f('#b9794a', 0, 86, CARD_W, H - 86);
      f('#d99a62', 0, 86, CARD_W, 2);
      for (let i = 0; i < 3; i++) f('#a4683e', 0, 98 + i * 11, CARD_W, 1);
      f('rgba(60,30,30,.25)', 28, 112, 76, 6);
      put(t % 3 < 1.5 ? 'sit' : 'sit2', false, 62, 120, 4, t % 3.7 < 0.14);
      put('lie', false, 172, 58, 2, t % 4.1 < 0.14);
      f('rgba(60,30,30,.25)', 146, 118, 50, 4);
      put(catStep(t * 12), t % 8 > 4, 172, 122, 2);
    },
    buttons: [
      ['换花色', () => wear((Math.random() * 1e6) | 0), 1],
      ['鼻屎', () => wear('p1')],
      ['奶白', () => wear('p2')],
      ['换回来', () => wear(first)],
      ['关上', closeCard],
    ],
  });
}

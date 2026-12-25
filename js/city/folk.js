// 街上的小人：身高 15 像素。东京街头什么打扮都有：风衣、皮衣、朋克、刺绣夹克、羽织、原宿洋装、校服、西装……
// 每个人的发型、发色、衣服、包按编号固定搭好，第一次出现时画进自己的一张小图
const FW = 19,
  FH = 23, // 每格大小，脚底在第 19 行，中间是第 9 列
  POSES = ['stand', 'a', 'b', 'run1', 'run2', 'phone'],
  NLOOK = 120;
// 黑发和深棕最多，染的颜色也不少见
const HAIRS = ['#2c2438', '#2c2438', '#3a2a34', '#3a2a34', '#5a3a30', '#6e4530', '#8e5c38', '#c88a4c', '#e8c070', '#d86a48', '#e89ab8', '#7a94d8', '#d8d4e8', '#7ab8a0'];
// k 款式，c 外套，i 内搭，l 下装，s 鞋，t 点缀色；f 限定发型，h 限定发色，n 出现的份数
const WEAR = [
  { k: 'trench', c: '#d0a86c', i: '#fff0dc', l: '#3c3650', s: '#4a2c30', n: 3 },
  { k: 'trench', c: '#4a5480', i: '#f0ecf8', l: '#2c2a44', s: '#241e2c', t: '#c8444c', n: 2 },
  { k: 'trench', c: '#7a4a52', i: '#f0dcc8', l: '#2c2430', s: '#241e2c', n: 1 },
  { k: 'leather', c: '#383246', i: '#f0eaf0', l: '#4a6498', s: '#241e2c', n: 3 },
  { k: 'leather', c: '#6a3a34', i: '#f4e4c8', l: '#34304a', s: '#2a2030', n: 1 },
  { k: 'punk', c: '#322c40', i: '#d83a4c', l: '#b8384a', s: '#241e2c', f: 'mohawk', h: ['#ff4f8a', '#5fe0a0', '#ffd23f', '#5fa8ff'], n: 3 },
  { k: 'punk', c: '#322c40', i: '#8a5fe0', l: '#5a4a78', s: '#241e2c', f: 'spike', h: ['#e8e4f4', '#e84a5e', '#b86aff'], n: 2 },
  { k: 'suka', c: '#2f7a68', i: '#f4e8cc', l: '#2e2a40', s: '#f4f0f4', t: '#ff8a5c', n: 1 },
  { k: 'suka', c: '#8a3454', i: '#e8dcc4', l: '#3a4060', s: '#2a2232', t: '#ffd06a', n: 1 },
  { k: 'haori', c: '#3f4c8c', i: '#f8f0e4', l: '#6a6480', s: '#8a5638', t: '#e0584e', n: 1 },
  { k: 'haori', c: '#5a6e58', i: '#f4e8d0', l: '#4a4454', s: '#6a4434', t: '#e8b04a', n: 1 },
  { k: 'lolita', c: '#a894e4', i: '#fff4f8', l: '#a894e4', s: '#6a3c5c', f: 'twin', h: ['#f0a8c8', '#e8d8f4', '#8a5a48'], n: 1 },
  { k: 'lolita', c: '#3a3048', i: '#fff4f8', l: '#3a3048', s: '#241e2c', f: 'twin', h: ['#2a2434', '#e8c070'], n: 1 },
  { k: 'suit', c: '#3a4468', i: '#ffffff', l: '#333c5c', s: '#1e1a28', t: '#d8405a', f: 'short', h: HAIRS.slice(0, 7), n: 3 },
  { k: 'suit', c: '#5c5a70', i: '#e4ecff', l: '#504e64', s: '#1e1a28', t: '#3f7ad0', f: 'short', h: HAIRS.slice(0, 7), n: 2 },
  { k: 'hood', c: '#e8788c', i: '#ffe0ea', l: '#4a5a8c', s: '#fff4ee', n: 1 },
  { k: 'hood', c: '#58b090', i: '#e8f8ec', l: '#3d3a5c', s: '#f8f4f0', n: 1 },
  { k: 'hood', c: '#8a8498', i: '#f4f0f8', l: '#2e2a40', s: '#e85a4a', n: 2 },
  { k: 'puff', c: '#e8b048', i: '#fff4d0', l: '#3a4468', s: '#7a4434', n: 1 },
  { k: 'puff', c: '#36324c', i: '#e86a50', l: '#5a5470', s: '#f0ecf4', n: 2 },
  { k: 'denim', c: '#5a80b8', i: '#fff8ec', l: '#c8b088', s: '#f4eee8', n: 2 },
  { k: 'knit', c: '#e8dcc8', i: '#c89868', l: '#7a4a3c', s: '#4a2c30', t: '#c8444c', n: 2 },
  { k: 'knit', c: '#a04438', i: '#f0d8b0', l: '#3a3448', s: '#4a2c30', n: 1 },
  { k: 'skirt', c: '#c86a58', i: '#fff0e0', l: '#4a2c3c', s: '#3a2430', n: 2 },
  { k: 'skirt', c: '#f0e8dc', i: '#d8a0a8', l: '#7a8ab8', s: '#6a3c44', n: 2 },
  { k: 'sailor', c: '#f8f6ff', i: '#34447c', l: '#34447c', s: '#4a2c2c', t: '#e84a5e', h: ['#2c2438', '#3a2a34', '#5a3a30'], n: 2 },
  { k: 'gakuran', c: '#2c3050', i: '#ffd86a', l: '#282c48', s: '#1a1624', f: 'short', h: ['#2c2438', '#3a2a34'], n: 1 },
];
const CUTS = ['short', 'short', 'messy', 'messy', 'bob', 'bob', 'long', 'long', 'tail', 'bun', 'curly', 'cap', 'beanie'],
  BAGS = ['#d8584a', '#4a68a8', '#e8dcc4', '#4a3a40', '#e8b850', '#5a9a80'];
const WEAR_POOL = WEAR.flatMap((w) => Array(w.n).fill(w));
const FOLKS = Array.from({ length: NLOOK }, (_, i) => {
  const h = (n) => hash(i * 7 + 3, n),
    of = (a, n) => a[(h(n) * a.length) | 0],
    w = WEAR_POOL[i % WEAR_POOL.length];
  return {
    w,
    hair: of(w.h || HAIRS, 1),
    cut: w.f || of(CUTS, 2),
    skin: of(['#ffdcb8', '#ffd0a4', '#eab48c'], 3),
    bag: w.k === 'punk' || w.k === 'lolita' ? '' : of(['', 'pack', 'tote', 'side', '', 'scarf', 'phones', ''], 4),
    bagC: of(BAGS, 5),
    mask: h(6) < 0.14,
    glasses: h(7) < 0.16,
  };
});
const POSE_AT = Object.fromEntries(POSES.map((p, i) => [p, i]));

function paintFolk(g, L, pose, back, kid) {
  const w = L.w,
    T = paintOf(w.c),
    I = paintOf(w.i),
    N = paintOf(w.l),
    H = paintOf(L.hair),
    K = paintOf(L.bagC),
    acc = w.t || L.bagC,
    skinD = paintOf(L.skin)[1],
    f = (c, x, y, a = 1, b = 1) => {
      g.fillStyle = c;
      g.fillRect(x, y, a, b);
    },
    run = pose === 'run1' || pose === 'run2',
    lift = pose === 'b' || pose === 'run2' ? 1 : 0,
    skirt = w.k === 'skirt' || w.k === 'sailor' || w.k === 'lolita',
    lh = kid ? 2 : 3,
    bh = kid ? 3 : 4,
    y0 = 20 - lh, // 腿根
    top = y0 - bh - lift, // 肩
    hx = run ? 1 : 0;
  // 腿：每条两像素宽，左亮右暗
  const leg = (x, up, kick = 0) => {
    const y = y0 - lift,
      h = lh + lift - 1 - up,
      c = skirt ? [L.skin, skinD] : [N[2], N[1]];
    f(c[0], x, y, 1, h);
    f(c[1], x + 1, y, 1, h);
    if (w.k === 'sailor') f('#fff8f4', x, y + h - 1, 2);
    if (w.k === 'lolita') f(I[3], x, y + h - 1, 2);
    if (w.k === 'punk') f(N[4], x + (up ? 1 : 0), y);
    const S = paintOf(w.s);
    f(S[2], x + Math.min(0, kick), y + h, 2 + Math.abs(kick));
    f(S[3], x + Math.min(0, kick), y + h);
    if ((w.k === 'punk' || w.k === 'leather') && h > 1) f(S[1], x, y + h - 1, 2);
  };
  if (pose === 'a') (leg(6, 0), leg(10, 1));
  else if (pose === 'b') (leg(7, 1), leg(10, 0));
  else if (run) pose === 'run1' ? (leg(5, 1, -1), leg(11, 0, 1)) : (leg(7, 0), leg(10, 1, 1));
  else (leg(6, 0), leg(10, 0));
  // 身子七像素宽
  f(T[2], 6, top, 7, bh);
  f(T[3], 6, top, 2, bh);
  f(T[1], 11, top, 2, bh);
  const y1 = top + bh - 1;
  if (w.k === 'trench') {
    f(T[2], 6, y1 + 1, 7, 2);
    f(T[3], 6, y1 + 1, 1, 2);
    f(T[1], 11, y1 + 1, 2, 2);
    f(T[0], 9, y1 + 1, 1, 2);
    f('#5a3038', 6, y1, 7);
    if (!back) (f(I[3], 9, top), f(T[4], 7, top, 2), f(T[0], 8, top + 2), f(T[0], 10, top + 2), f('#ffd98a', 9, y1));
    else f(T[1], 7, top + 1, 5);
  } else if (w.k === 'leather' || w.k === 'punk') {
    if (!back) {
      f(I[2], 8, top, 3, bh);
      f(I[1], 10, top + 1, 1, bh - 1);
      f('#c8ccdc', 7, top + 1, 1, 2);
    } else (f(w.k === 'punk' ? I[2] : T[4], 8, top + 1, 3, 1), f(w.k === 'punk' ? I[2] : T[3], 9, top + 1, 1, 2));
    f('#9a94bc', 6, top + 1);
    if (w.k === 'punk') for (const x of [6, 12]) f('#f4f6ff', x, top);
  } else if (w.k === 'suka') {
    f(acc, 6, y1, 7);
    f(I[3], 7, top, 5);
    if (back) (f(acc, 8, top + 1, 3, 1), f('#ffe08a', 9, top + 1, 1, 2));
    else (f('#ffe08a', 9, top + 1, 1, bh - 2), f(acc, 7, top + 1), f(acc, 11, top + 1));
  } else if (w.k === 'haori') {
    f(T[2], 6, y1 + 1, 7);
    if (!back) {
      f(I[3], 8, top, 3);
      f(N[3], 8, top + 1, 3, bh);
      f(acc, 8, y1, 3);
    } else f('#fff4e0', 9, top + 1);
  } else if (w.k === 'lolita') {
    f(I[4], 7, top, 5);
    f(acc, 9, back ? y1 - 1 : top);
  } else if (w.k === 'suit') {
    if (!back) (f(I[4], 8, top, 3, 2), f(acc, 9, top, 1, 3), f(T[1], 10, top + 2));
    else f(T[1], 9, top + 2, 1, bh - 2);
  } else if (w.k === 'hood') {
    f(back ? T[1] : T[4], 7, top, 5);
    if (back) f(T[1], 8, top + 1, 3);
    else (f(I[4], 8, top + 1), f(I[4], 10, top + 1), f(T[1], 7, y1 - 1, 5));
  } else if (w.k === 'puff') {
    for (let y = top + 1; y <= y1; y += 2) f(T[1], 6, y, 6);
    f(T[4], 7, top, 2);
    if (!back) f(I[2], 9, top, 1, bh);
  } else if (w.k === 'denim') {
    if (!back) f(I[3], 8, top, 3, bh);
    f('#f0c078', 6, top + 1, 2);
    f('#d8a060', 11, top + 1, 2);
    f(T[0], 6, y1, back ? 7 : 2);
  } else if (w.k === 'knit') {
    for (let y = top + 1; y <= y1; y += 2) for (let x = 6; x < 13; x += 2) f(T[x > 10 ? 0 : 1], x, y);
    f(I[2], 6, top + 2, 7);
  } else if (w.k === 'sailor') {
    f(I[2], 7, top, 5, back ? 2 : 1);
    if (!back) f(acc, 9, top + 1, 1, 2);
  } else if (w.k === 'gakuran' && !back) for (let y = top; y <= y1; y += 2) f(I[2], 9, y);
  else if (w.k === 'skirt' && !back) (f(I[2], 8, top, 3), f(I[2], 9, top + 1));
  if (skirt) {
    const y = y0 - lift;
    f(N[2], 6, y - 1, 7);
    f(N[2], 5, y, 9);
    f(N[3], 6, y - 1, 1, 2);
    f(N[1], 11, y - 1, 2, 2);
    f(N[0], 8, y);
    f(N[0], 11, y);
    if (w.k === 'lolita') f(I[4], 5, y, 9);
  }
  // 胳膊
  const A = w.k === 'suka' ? I : T,
    wideArm = w.k === 'haori' || w.k === 'puff',
    arm = (x, y, h, hy) => {
      f(A[x < 9 ? 3 : 1], x, y, 1, h);
      if (wideArm) f(A[x < 9 ? 2 : 0], x < 9 ? x - 1 : x + 1, y + 1, 1, h - 1);
      f(L.skin, x, hy);
    };
  if (run) {
    const up = pose === 'run1';
    arm(5, up ? top - 1 : top + 1, 2, up ? top - 2 : top + 3);
    arm(13, up ? top + 1 : top - 1, 2, up ? top + 3 : top - 2);
  } else if (pose === 'phone') {
    arm(5, top, bh - 1, top + bh - 1);
    f(A[1], 13, top, 1, 2);
    f(L.skin, 13, top - 1);
    f('#1c1830', 13, top - 5, 2, 4);
    if (!back) f('#bfe8ff', 14, top - 4, 1, 2);
  } else {
    arm(5, top + (pose === 'a' ? 0 : 1), bh - 2, top + bh - 1 - (pose === 'a' ? 1 : 0));
    arm(13, top + (pose === 'b' ? 0 : 1), bh - 2, top + bh - 1 - (pose === 'b' ? 1 : 0));
  }
  // 头：九像素宽、八像素高
  const y = top - 8,
    x = 5 + hx,
    [h0, h1, h2, h3, h4] = H,
    hat = L.cut === 'cap' || L.cut === 'beanie',
    hw = L.cut === 'mohawk' ? paintOf('#3a3044') : H;
  // 头顶和后脑
  f(hw[2], x + 2, y, 5);
  f(hw[2], x + 1, y + 1, 7);
  f(hw[2], x, y + 2, 9, back ? 5 : 3);
  if (back) {
    f(hw[2], x + 1, y + 7, 7);
    f(hw[1], x + 7, y + 3, 2, 4);
    f(hw[1], x + 3, y + 5, 1, 2);
    f(hw[1], x + 5, y + 6, 1, 1);
  } else {
    f(L.skin, x + 1, y + 4, 7, 3);
    f(L.skin, x + 2, y + 7, 5);
    f(skinD, x + 7, y + 6);
    f(hw[2], x, y + 4, 1, 2);
    f(hw[1], x + 8, y + 3, 1, 2);
    // 刘海
    f(hw[2], x + 1, y + 4);
    f(hw[1], x + 4, y + 4);
    f(hw[1], x + 7, y + 4);
    for (const e of [x + 3, x + 6]) f('#2e1c34', e, y + 5, 1, 2);
    if (L.mask) f('#f8f8ff', x + 2, y + 7, 5);
    else if (run) f('#a03a40', x + 4, y + 7, 2);
    else (f('#ff9d8a', x + 2, y + 7), f('#ff9d8a', x + 7, y + 6));
    if (L.glasses) (f('#7a4850', x + 2, y + 5), f('#7a4850', x + 4, y + 5), f('#7a4850', x + 5, y + 5), f('#7a4850', x + 7, y + 5));
  }
  // 发型
  if (L.cut === 'messy' || L.cut === 'spike') {
    for (const a of [1, 4, 7]) f(h2, x + a, y - 1);
    f(h2, x, y + 1);
    f(h2, x + 8, y + 1);
    if (L.cut === 'spike') for (const a of [2, 4, 6]) f(h3, x + a, y - (a === 4 ? 3 : 2), 1, 3);
    f(h1, x, y + 6);
  } else if (L.cut === 'bob' || L.cut === 'long' || L.cut === 'curly') {
    const n = L.cut === 'long' ? 9 : 5;
    f(h2, x - 1, y + 3, 1, n);
    f(h2, x, y + 4, 1, n - 1);
    f(h1, x + 8, y + 4, 1, n - 1);
    if (L.cut === 'long') back ? (f(h2, x, y + 7, 9, 4), f(h1, x + 2, y + 8, 1, 3), f(h1, x + 5, y + 8, 1, 3)) : f(h3, x - 1, y + 5, 1, 4);
    if (L.cut === 'curly') {
      for (const a of [1, 3, 5, 7]) f(h2, x + a, y - 1);
      for (const [a, b] of [[1, 1], [4, 0], [6, 2], [2, 3], [7, 4], [0, 5]]) f(h3, x + a, y + b);
      f(h2, x + 9, y + 3, 1, 4);
    }
  } else if (L.cut === 'tail') {
    f(acc, x - 1, y + 3);
    f(h2, x - 2, y + 3 - hx, 1, run ? 3 : 6);
    f(h1, x - 1, y + 4, 1, run ? 1 : 4);
  } else if (L.cut === 'twin') {
    for (const a of [x - 2, x + 9]) {
      f(acc, a + (a < x ? 1 : 0), y + 3);
      f(h2, a, y + 4, 2, 6);
      f(a < x ? h3 : h1, a, y + 5, 1, 4);
    }
  } else if (L.cut === 'bun') (f(h2, x + 3, y - 2, 3, 2), f(h3, x + 3, y - 2, 2));
  else if (L.cut === 'mohawk') {
    // 扇形立起来的一排
    f(h2, x + 3, y - 3, 3);
    f(h2, x + 2, y - 2, 5);
    f(h2, x + 1, y - 1, 6);
    f(h2, x + 2, y, 5, 2);
    f(h2, x + 3, y + 2, 3, back ? 4 : 2);
    f(h3, x + 2, y - 2, 2, 3);
    f(h4, x + 3, y - 2, 1, 2);
    f(h1, x + 5, y - 1, 1, 4);
  } else if (hat) {
    f(K[2], x + 1, y - 1, 7);
    f(K[2], x, y, 9, 3);
    f(K[3], x + 2, y - 1, 3, 2);
    f(K[1], x, y + 2, 9);
    if (L.cut === 'cap') !back && f(K[1], x + 3, y + 3, 8);
    else (f(K[4], x + 4, y - 2), [0, 2, 4, 6, 8].forEach((a) => f(K[3], x + a, y + 2)));
  }
  if (!hat && L.cut !== 'mohawk') {
    f(h3, x + 2, y + 1, 3);
    f(h4, x + 3, y + 1);
    f(h3, x + 1, y + 2, 2);
  }
  // 包、围巾、耳机
  if (L.bag === 'pack') {
    if (back) {
      f(K[2], 6, top, 7, bh);
      f(K[3], 7, top, 2);
      f(K[1], 7, y1 - 1, 5);
      f(K[0], 9, y1 - 1);
    } else (f(K[2], 7, top, 1, 3), f(K[1], 11, top, 1, 3));
  } else if (L.bag === 'tote') (f(K[1], 14, top + 2), f(K[2], 14, top + 3, 3, 3), f(K[3], 14, top + 3, 1, 3));
  else if (L.bag === 'side') (f(K[2], 3, top + 2, 2, 3), f(K[1], 3, top + 2, 2), f(K[1], back ? 7 : 10, top, 1, 2));
  else if (L.bag === 'scarf') (f(K[2], 6 + hx, top - 1, 7), f(K[3], 6 + hx, top - 1, 3), f(K[1], back ? 7 : 11, top, 1, run ? 1 : 3));
  else if (L.bag === 'phones' && !hat) (f('#f4f0fa', x - 1, y + 4, 1, 3), f(K[2], x, y + 4, 1, 2), back && f('#f4f0fa', x + 9, y + 4, 1, 3));
}
// 一个人一张：正面六个动作、背面六个动作，再加镜像
const folkC = new Map();
function folkOf(n, kid) {
  const id = n * 2 + (kid ? 1 : 0);
  let c = folkC.get(id);
  if (c) return c;
  const k = POSES.length,
    g = canvas(k * 4 * FW, FH),
    one = canvas(FW, FH);
  for (let i = 0; i < k * 2; i++) {
    one.clearRect(0, 0, FW, FH);
    paintFolk(one, FOLKS[n], POSES[i % k], i >= k, kid);
    g.drawImage(one.canvas, i * FW, 0);
  }
  tintLine(g, 0.24);
  // 镜像
  for (let i = 0; i < k * 2; i++) {
    g.save();
    g.translate((i + k * 2 + 1) * FW, 0);
    g.scale(-1, 1);
    g.drawImage(g.canvas, i * FW, 0, FW, FH, 0, 0, FW, FH);
    g.restore();
  }
  folkC.set(id, (c = g.canvas));
  return c;
}
const lookOf = (p) => ((p.v * 9973) | 0) % NLOOK;

// 伞：八角伞面、伞骨、高光、垂下来的尖角。按开合程度分三档
const umbC = new Map();
function umbrellaOf(um, size) {
  const id = um[0] + size;
  let c = umbC.get(id);
  if (c) return c;
  const g = canvas(21, 13),
    U = paintOf(um[0]),
    clear = um[2],
    f = (h, x, y, w, k = 1) => {
      g.fillStyle = h;
      g.fillRect(x, y, w, k);
    };
  if (size === 0) (f(U[2], 10, 1, 1, 8), f(U[1], 11, 3, 1, 5));
  else {
    const w = size === 1 ? 4 : size === 2 ? 6 : 8,
      m = 10;
    // 一行行加宽的伞面：左边受光，右边背光
    const rows = [w - 5, w - 3, w - 1, w, w].map((v) => Math.max(1, v));
    rows.forEach((r, i) => {
      f(U[2], m - r, i + 2, r * 2 + 1);
      f(U[3], m - r, i + 2, Math.max(1, r - 1));
      f(U[1], m + Math.ceil(r * 0.5), i + 2, r - Math.ceil(r * 0.5) + 1);
    });
    for (let x = -w; x <= w; x += size === 3 ? 4 : 3) f(U[x > w / 2 ? 0 : 1], m + x, 7, 1);
    f(U[1], m - w + 1, 6, w * 2 - 1);
    // 伞骨
    f(U[1], m, 3, 1, 3);
    f(U[1], m - (w >> 1), 5, 1, 1);
    f(U[4], m - (w >> 1), 3, 2);
    f(U[4], m - (w >> 1) - 1, 4, 1);
    f('#f0ecf8', m, 1, 1);
    if (clear) {
      // 透明伞：伞面半透，看得见底下的人，边缘还是清楚的
      const im = g.getImageData(0, 0, 21, 13);
      for (let i = 3; i < im.data.length; i += 4) if (im.data[i]) im.data[i] = ((i >> 2) / 21) | 0 ? 135 : 255;
      g.putImageData(im, 0, 0);
      g.globalAlpha = 0.9;
      f('#ffffff', m - (w >> 1), 3, 2);
      for (let x = -w; x <= w; x += 4) f('#e8f4ff', m + x, 7, 1);
      g.globalAlpha = 1;
    }
  }
  if (!clear) tintLine(g, 0.3);
  umbC.set(id, (c = g.canvas));
  return c;
}

function drawPerson(g, p, ox, oy) {
  const s = Math.round(p.x - p.y) + ox,
    q = Math.round((p.x + p.y) / 2) + oy,
    // 朝向：走路看方向，站着面朝路口
    hx = p.hx ?? -p.x,
    hy = p.hy ?? -p.y,
    back = hx + hy < 0,
    flip = hx - hy < 0,
    still = p.st === 'wait',
    f = Math.floor(p.ph) & 1,
    watch = drift.on && drift.slip > 0.2 && still,
    n = lookOf(p),
    pose =
      p.st === 'panic'
        ? p.shock > 0 || p.stun
          ? 'stand'
          : f
            ? 'run1'
            : 'run2'
        : watch && n % 3 === 0
          ? 'phone'
          : still
            ? 'stand'
            : f
              ? 'a'
              : 'b',
    col = POSE_AT[pose] + (back ? POSES.length : 0) + (flip ? POSES.length * 2 : 0),
    tall = p.kid ? 13 : 15;
  g.fillStyle = 'rgba(5,3,20,.42)';
  g.fillRect(s - 5, q, 10, 1);
  g.fillRect(s - 4, q + 1, 8, 1);
  g.drawImage(folkOf(n, p.kid), col * FW, 0, FW, FH, s - 9, q - 20, FW, FH);
  if (p.open > 0) {
    const o = p.open,
      size = o < 0.35 ? 0 : o < 0.6 ? 1 : o < 0.85 || p.kid ? 2 : 3,
      dx = flip ? -1 : 1;
    if (size) {
      g.fillStyle = '#a8a4c4';
      g.fillRect(s + dx * 5, q - tall + 1, 1, 10);
    }
    g.drawImage(umbrellaOf(p.um, size), s - 10 + dx * 2, q - tall - 5);
  }
  if (p.st === 'panic' && p.bang > 0 && p.open < 0.3) {
    g.fillStyle = '#ffd23f';
    g.fillRect(s, q - tall - 9, 1, 3);
    g.fillRect(s, q - tall - 5, 1, 1);
  }
  if (watch && Math.random() < 0.006) {
    // 围观拍照的闪光
    g.fillStyle = '#fff';
    g.fillRect(s - 2, q - 10, 5, 1);
    g.fillRect(s, q - 12, 1, 5);
  }
}

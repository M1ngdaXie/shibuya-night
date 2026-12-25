// 涩谷的建筑与街区布局

const layer = {
  ground: canvas(WW, WH),
  n: canvas(WW, WH),
  ew: canvas(WW, WH),
  s: canvas(WW, WH),
  refl: canvas(WW, WH),
  mask: canvas(WW, WH),
  glow: canvas(WW, WH),
};

const glows = []; // {x,y,z,r,c,a}

const flickers = []; // 会闪的招牌

const blds = [];

function add(l, x0, y0, x1, y1, h, o = {}) {
  blds.push({
    l,
    x0,
    y0,
    x1,
    y1,
    h,
    p: spick(PAL),
    seed: 1 + ((sr() * 1e6) | 0),
    win: spick(['grid', 'grid', 'strip', 'tall']),
    lit: 0.3 + sr() * 0.35,
    ...o,
  });
}

const DARK_GLASS = { l: '#1c1a46', r: '#161438' },
  GLINTS = { l: '#46558e', r: '#303c70' };

// 一扇窗：窗框、窗台、玻璃；亮着的能看见屋里：窗帘、百叶、人影、书架、吊灯、盆栽
function pane(b, side, u, v, w, h, on, frame) {
  const F = (x, y, a, c, col) => face(b, side, u + x, v + y, a, c, col),
    k = sr();
  F(-1, -1, w + 2, h + 2, frame);
  if (!on) {
    F(0, 0, w, h, DARK_GLASS[side]);
    // 玻璃上斜着一道街上的反光
    F(w - 2, h - 2, 1, 2, GLINTS[side]);
    F(w - 3, h - 4, 1, 2, GLINTS[side]);
    if (k < 0.25) F(0, 0, w, 3, '#2c2858'); // 拉上的窗帘
  } else {
    const warm = sr() < 0.74,
      [hi, mid, lo] = warm ? spick([['#fff0b8', '#ffcf7a', '#e8964e'], ['#ffe4a0', '#ffb860', '#d07c44'], ['#fff6d4', '#ffdc9a', '#f0a860']]) : ['#e4fbff', '#a4dcf8', '#6aa4d8'];
    F(0, 0, w, h, mid);
    F(0, h - 2, w, 2, hi);
    F(0, 0, w, 2, lo);
    if (k < 0.2) {
      const c = spick(['#e87a6a', '#f0e0c8', '#7a9ac8', '#c88ab0']);
      F(0, 0, 1, h, c);
      F(w - 1, 0, 1, h, c);
      if (w > 5) (F(1, 2, 1, h - 2, c), F(w - 2, 2, 1, h - 2, c));
    } else if (k < 0.36) for (let y = 1; y < h; y += 2) F(0, y, w, 1, lo);
    else if (k < 0.5) {
      const q = 1 + ((sr() * (w - 3)) | 0); // 窗边的人
      F(q, 0, 2, 3, '#4a2c54');
      F(q, 3, 2, 2, '#3a2040');
    } else if (k < 0.62) {
      F(0, 3, w, 1, '#8a5038');
      for (let i = 0; i < w; i++) F(i, 4, 1, 1 + ((sr() * 2) | 0), spick(['#c85a50', '#4a7a9a', '#e8d8b0', '#7a5a8a']));
    } else if (k < 0.72) (F(w >> 1, h - 3, 1, 3, '#8a5038'), F((w >> 1) - 1, h - 4, 3, 1, '#fffbe8'));
    else if (k < 0.82) (F(1, 0, 2, 1, '#8a4a3a'), F(1, 1, 2, 2, '#4a8a5a'), F(2, 3, 1, 1, '#6ab070'));
  }
  if (w > 5) F(w >> 1, 0, 1, h, frame);
  F(-1, -2, w + 2, 1, b.p.e);
}

// 空调外机
function aircon(b, side, u, v) {
  const L = side === 'l';
  face(b, side, u, v, 6, 5, L ? '#8a88b0' : '#686690');
  face(b, side, u, v + 4, 6, 1, L ? '#b0aed0' : '#8482ac');
  face(b, side, u + 1, v + 1, 3, 3, '#3a3660');
  face(b, side, u + 2, v + 2, 1, 1, '#6e6a98');
  face(b, side, u, v - 1, 6, 1, b.p.d);
}

// 墙面。四种楼：贴砖的杂居楼、玻璃写字楼、带阳台的公寓、老砖楼
function windows(b, side, base = 20) {
  const L = lenOf(b, side),
    top = b.h - 8,
    { p } = b,
    wall = p[side],
    lite = side === 'l' ? p.t : p.l,
    kind = b.win === 'strip' ? 'glass' : ['tile', 'flat', 'brick', 'tile', 'flat'][b.seed % 5],
    F = (u, v, w, h, c) => w > 0 && h > 0 && face(b, side, u, v, w, h, c);
  if (kind === 'glass') {
    // 整面玻璃：一层一层，加班的那几层亮着
    for (let v = base; v + 9 < top; v += 12) {
      const office = sr() < b.lit + 0.1,
        cool = sr() < 0.6;
      F(3, v - 1, L - 6, 10, DARK_GLASS[side]);
      for (let u = 4; u < L - 4; u += 6) {
        const w = Math.min(5, L - 4 - u),
          on = office ? sr() < 0.82 : sr() < 0.12;
        if (on) {
          F(u, v, w, 8, cool ? '#8cc4ec' : '#f4bc70');
          F(u, v + 6, w, 2, cool ? '#dcf6ff' : '#fff0bc'); // 天花板的灯
          F(u, v, w, 2, cool ? '#5a8cc4' : '#c07c48');
          if (sr() < 0.4) (F(u + 1, v, 2, 3, '#3a3464'), F(u + 1, v + 3, 1, 1, '#2c2650'));
        } else {
          F(u, v, w, 8, sr() < 0.3 ? '#2b3266' : side === 'l' ? '#23265a' : '#1b1c48');
          F(u + 3, v + 4, 1, 4, GLINTS[side]);
          F(u + 2, v + 1, 1, 3, GLINTS[side]);
        }
      }
      F(2, v - 3, L - 4, 2, lite);
      F(2, v - 3, L - 4, 1, p.d);
    }
    for (let u = 3; u < L - 3; u += 18) F(u, base - 2, 1, top - base, p.e);
  } else if (kind === 'flat') {
    // 公寓：每户一个阳台，晾衣服、放外机、种花
    const n = Math.max(2, Math.floor((L - 6) / 19)),
      w = (L - 6) / n;
    for (let v = base; v + 10 < top; v += 13)
      for (let i = 0; i < n; i++) {
        const u = Math.round(3 + i * w),
          W = Math.round(w) - 1,
          on = sr() < b.lit,
          c = spick(['#ffd890', '#ffc070', '#ffeab8', '#b0e0f8']);
        F(u, v - 1, W, 11, p.d);
        F(u + 2, v, 9, 9, lite);
        F(u + 3, v, 3, 8, on ? c : DARK_GLASS[side]);
        F(u + 7, v, 3, 8, on ? c : DARK_GLASS[side]);
        if (on) {
          F(u + 3, v + 6, 3, 2, '#fff8dc');
          F(u + 7, v + 6, 3, 2, '#fff8dc');
          if (sr() < 0.4) F(u + 7, v, 3, 8, spick(['#e8a07a', '#c890a8', '#90a8d0']));
        } else F(u + 5, v + 4, 1, 3, GLINTS[side]);
        const k = sr();
        if (k < 0.35 && W > 16) aircon(b, side, u + 12, v + 2);
        else if (k < 0.65)
          for (let x = u + 11; x < u + W - 2; x += 3) F(x, v + 4, 2, 4, spick(['#e8e4f4', '#e88a80', '#88a8d8', '#f0d090', '#8ac0a0']));
        else if (k < 0.8) (F(u + 13, v + 3, 3, 3, '#4a8a58'), F(u + 14, v + 5, 2, 2, '#78b868'));
        // 栏杆
        F(u - 1, v - 2, W + 1, 1, p.d);
        F(u - 1, v - 1, W + 1, 4, wall);
        F(u - 1, v + 3, W + 1, 1, p.e);
        for (let x = u + 1; x < u + W - 2; x += 4) F(x, v, 1, 2, lite);
      }
  } else {
    // 砖纹：零星几块深浅不一
    for (let i = 0; i < (L * b.h) / (kind === 'brick' ? 70 : 130); i++) {
      const v = base + ((sr() * (top - base)) | 0);
      F(2 + ((sr() * (L - 8)) | 0), v - (v % 2), 3, 1, sr() < 0.5 ? p.d : lite);
    }
    const w = kind === 'brick' ? 5 : b.win === 'tall' ? 4 : 7,
      gap = kind === 'brick' ? 6 : 5,
      n = Math.floor((L - 8 + gap) / (w + gap)),
      off = (L - (n * (w + gap) - gap)) >> 1;
    for (let v = base; v + 9 < top; v += 12) {
      F(0, v - 4, L, 1, p.d);
      F(0, v - 3, L, 1, lite);
      for (let i = 0; i < n; i++) {
        const u = off + i * (w + gap);
        if (kind === 'tile' && sr() < 0.1) {
          aircon(b, side, u, v + 1);
          continue;
        }
        pane(b, side, u, v, w, 7, sr() < b.lit, lite);
        if (kind === 'brick') (F(u - 1, v + 8, w + 2, 1, p.e), F(u + 1, v + 9, w - 2, 1, p.e));
      }
    }
  }
  // 落水管
  if (kind !== 'glass') {
    const u = b.seed & 1 ? 2 : L - 3;
    F(u, 16, 1, b.h - 20, lite);
    F(u + 1, 16, 1, b.h - 20, p.d);
    for (let v = 24; v < b.h - 8; v += 24) F(u - 1, v, 3, 1, p.e);
  }
  // 女儿墙，和街上霓虹映在低处的光
  F(0, b.h - 7, L, 1, p.d);
  F(0, b.h - 6, L, 1, lite);
  for (let v = 16; v < 60; v += 6) F(0, v, L, 6, `rgba(255,96,150,${(0.13 * (1 - (v - 16) / 46)).toFixed(3)})`);
}

// 小路上的小店：条纹雨棚、灯箱、橱窗
const SMALL = [
  { c: '#d8506a', a: '#fff0e0', g: ['#e8a0b8', '#f4e0d0', '#7a5a9a'] }, // 服装
  { c: '#3f8a6a', a: '#f4f0d8', g: ['#e86a7a', '#ffd060', '#f0f0ff'] }, // 花店
  { c: '#3a5cae', a: '#e8f0ff', g: ['#c85a50', '#4a8ab0', '#e8c868'] }, // 书店
  { c: '#c8803a', a: '#fff0c8', g: ['#d89a5a', '#f0c078', '#a86a40'] }, // 面包房
  { c: '#6a4aa8', a: '#f0e0ff', g: ['#4dffb8', '#ff6ab0', '#ffe060'] }, // 杂货
];
function shops(b, side) {
  const L = lenOf(b, side),
    F = (u, v, w, h, c) => w > 0 && face(b, side, u, v, w, h, c);
  let u = 2;
  while (u < L - 12) {
    const w = Math.min(L - u - 2, 17 + ((sr() * 14) | 0)),
      o = spick(SMALL),
      open = sr() < 0.85,
      door = u + (sr() < 0.5 ? 1 : w - 7);
    F(u, 0, w, 11, '#2a1c3e');
    if (open) {
      F(u + 1, 1, w - 2, 9, '#ffdc98');
      F(u + 1, 7, w - 2, 3, '#fff2c8');
      F(u + 1, 1, w - 2, 2, '#c88850');
      for (let i = 2; i < w - 3; i += 3) {
        const h = 2 + ((sr() * 4) | 0),
          c = spick(o.g);
        F(u + i, 3, 2, h, c);
        F(u + i, 2 + h, 2, 1, '#fff8e0');
      }
      F(door, 0, 6, 10, '#6a4058');
      F(door + 1, 1, 4, 8, '#fff0c0');
      F(door + 4, 4, 1, 1, '#6a4058');
    } else {
      // 卷帘门
      F(u + 1, 0, w - 2, 10, '#4c4674');
      for (let v = 1; v < 10; v += 2) F(u + 1, v, w - 2, 1, '#3a3460');
    }
    // 雨棚
    const q = outBox(b, side, u, w, 3);
    face(q, side, 0, 10, w, 3, o.c);
    for (let i = 0; i < w; i += 4) face(q, side, i, 10, 2, 3, o.a);
    face(q, side, 0, 10, w, 1, 'rgba(30,8,50,.35)');
    flat(q.x0, q.y0, q.x1, q.y1, 13, o.c);
    // 灯箱
    F(u + 1, 13, w - 2, 5, open ? o.a : '#3a3460');
    F(u + 1, 13, w - 2, 1, open ? o.c : '#2a2450');
    for (let i = 3; i < w - 5; i += 4) if (sr() < 0.8) (F(u + i, 15, 3, 1, o.c), F(u + i + 1, 14, 1, 3, o.c));
    if (!P.m && open) {
      const m = u + w / 2,
        x = side === 'l' ? b.x0 + m : b.x1 + 9,
        y = side === 'l' ? b.y1 + 9 : b.y1 - m;
      glows.push({ x, y, z: 2, r: 24, c: '#ffb765', a: 0.3 });
    }
    u += w + 2;
  }
}

// 伸出墙面的竖招牌
function blade(b, side, u, v, str, col) {
  const s = [...str],
    h = s.length * 9 + 3;
  const q =
    side === 'l'
      ? { x0: b.x0 + u, x1: b.x0 + u + 3, y0: b.y1, y1: b.y1 + 11 }
      : { x0: b.x1, x1: b.x1 + 11, y0: b.y1 - u - 3, y1: b.y1 - u };
  const f = side === 'l' ? 'r' : 'l';
  // 固定在墙上的铁架
  for (const z of [v + 3, v + h - 4]) face(b, side, u - 1, z, 5, 1, b.p.e);
  box(q, v, h, blend(col, '#ffffff', 0.5), '#2a2050', '#2a2050');
  const paint = (on) => {
    face(q, f, 0, v, 11, h, on ? col : '#2a2148');
    face(q, f, 1, v + 1, 9, h - 2, '#1a1236');
    if (on) face(q, f, 1, v + 1, 9, h - 2, blend(col, '#1a1030', 0.26));
    s.forEach((c, n) => {
      if (on) kana(q, f, 3, v + h - 10 - n * 9, c, '#140c2a');
      kana(q, f, 2, v + h - 9 - n * 9, c, on ? '#fff' : '#5a4a80');
    });
    if (on) for (let n = 0; n < h - 2; n += 3) (face(q, f, 0, v + n, 1, 1, '#fff'), face(q, f, 10, v + n, 1, 1, '#fff'));
  };
  paint(true);
  if (!P.m) glows.push({ x: q.x1, y: q.y1, z: v + h / 2, r: h * 0.9, c: col, a: 0.5 });
  return paint;
}

function board(b, side, u, v, str, k, col, bg = '#1a1236') {
  const w = str.length * 4 * k + k + 2,
    h = 5 * k + 4;
  face(b, side, u, v, w, h, col);
  face(b, side, u + 1, v + 1, w - 2, h - 2, bg);
  face(b, side, u + 1, v + 1, w - 2, 2, blend(col, bg, 0.3));
  face(b, side, u + 1, v + h - 2, w - 2, 1, blend(col, bg, 0.14));
  for (const x of [2, w - 4]) face(b, side, u + x, v - 3, 2, 3, b.p.e);
  // 字下面垫一层暗的，霓虹管才有厚度
  faceText(b, side, u + 2 + k, v + 1, str, k, blend(col, bg, 0.35));
  faceText(b, side, u + 1 + k, v + 2, str, k, col);
  if (!P.m)
    glows.push({
      x: side === 'l' ? b.x0 + u + w / 2 : b.x1,
      y: side === 'l' ? b.y1 : b.y1 - u - w / 2,
      z: v + h / 2,
      r: w * 0.8,
      c: col,
      a: 0.4,
    });
}

// 屋顶上的铁皮、水塔
const METAL = ['#191535', '#28234c', '#3a3566', '#504a84', '#6c659e', '#928bbe'],
  TANK = ['#2a2040', '#4a3450', '#6e4c5c', '#94706c', '#b89484', '#dcc0a4'];
function roof(b) {
  if (P.m) return;
  const { x0, y0, x1, y1, h, p } = b,
    d = p.d || '#1a1738',
    e = p.e || '#6a68a8';
  // 女儿墙里面低一截：靠里两边有影子，外沿有亮边
  flat(x0, y0, x1, y1, h, e);
  flat(x0 + 1, y0 + 1, x1 - 1, y1 - 1, h, p.t);
  flat(x0 + 3, y0 + 3, x1 - 3, y1 - 3, h, d);
  flat(x0 + 6, y0 + 6, x1 - 3, y1 - 3, h, p.l);
  // 防水层的接缝、积水
  for (let x = x0 + 16; x < x1 - 4; x += 14) flat(x, y0 + 6, x + 1, y1 - 3, h, p.r);
  for (let y = y0 + 16; y < y1 - 4; y += 14) flat(x0 + 6, y, x1 - 3, y + 1, h, p.r);
  for (let i = 0; i < 3; i++) {
    const x = (x0 + 10 + sr() * (x1 - x0 - 30)) | 0,
      y = (y0 + 10 + sr() * (y1 - y0 - 24)) | 0;
    flat(x, y, x + 9, y + 5, h, p.t);
    flat(x + 2, y + 1, x + 6, y + 2, h, e);
  }
  const n = 3 + ((sr() * 2) | 0),
    it = [];
  for (let i = 0; i < n; i++) {
    const kind = i === 0 ? 'hut' : spick(['ac', 'ac', 'tank', 'vent']),
      w = kind === 'hut' ? 18 : kind === 'ac' ? 15 : kind === 'tank' ? 12 : 7,
      l = kind === 'hut' ? 14 : kind === 'ac' ? 10 : kind === 'tank' ? 12 : 7;
    it.push([
      (x0 + 8 + sr() * (x1 - x0 - w - 16)) | 0,
      (y0 + 8 + ((i + sr() * 0.3) * (y1 - y0 - l - 12)) / n) | 0,
      w,
      l,
      kind,
    ]);
  }
  it.sort((a, c) => a[0] + a[1] - c[0] - c[1]).forEach(([x, y, w, l, kind]) => {
    flat(x + 1, y + 2, x + w + 4, y + l + 3, h, 'rgba(12,8,36,.4)');
    if (kind === 'hut')
      // 楼梯间：小门，门口一盏灯
      crate(x, y, h, w, l, 13, METAL, {
        l: (u, v) => (u > 6 && u < 12 && v < 9 ? (u === 11 && v === 4 ? '#ffd98a' : v === 8 || u === 7 ? METAL[4] : METAL[1]) : u > 7 && u < 11 && v === 10 ? '#ffe0a0' : METAL[3]),
      });
    else if (kind === 'ac')
      // 空调主机：百叶和两个风扇
      crate(x, y, h, w, l, 7, METAL, {
        l: (u, v) => (u % 7 === 0 ? METAL[2] : v % 2 ? METAL[1] : METAL[3]),
        t: (a, c) => {
          const r = Math.hypot((a % 7.5) - 3.7, c - l / 2);
          return r < 1 ? METAL[4] : r < 3 ? METAL[0] : r < 3.8 ? METAL[2] : METAL[4];
        },
      });
    else if (kind === 'tank') {
      for (const [a, c] of [[1, 9], [9, 9], [9, 1]]) crate(x + a, y + c, h, 1, 1, 6, METAL);
      keg(x + 6, y + 6, h + 5, 11, 7, TANK, TANK[3], (k, v) => (v === 3 || v === 8 ? TANK[1] : 0));
    } else {
      crate(x + 2, y + 2, h, 3, 3, 8, METAL);
      crate(x, y, h + 8, 7, 7, 2, METAL);
    }
  });
  if (h > 120) {
    // 航空警示灯
    const s = x0 + 6 - (y0 + 6) + P.ox,
      q = ((x0 + y0 + 12) >> 1) + P.oy - h;
    P.g.fillStyle = '#6d66a6';
    P.g.fillRect(s, q - 20, 1, 20);
    beacons.push({ s: s - CX, q: q - 21 - CY, l: b.l, o: sr() * 2 });
  }
}

const beacons = [];

function drawBuilding(b) {
  seed = b.seed;
  box(b, 0, b.h, b.p.t, b.p.l, b.p.r);
  face(b, 'r', 0, 0, 1, b.h, b.p.t);
  for (const s of ['l', 'r']) {
    const row = b.shop && b.shop[0] === s;
    windows(b, s, row ? 44 : 20);
    row ? shopRow(b, s, b.shop[1]) : shops(b, s);
    face(b, s, 0, b.h - 2, lenOf(b, s), 2, b.p.t);
    face(b, s, 0, b.h - 1, lenOf(b, s), 1, b.p.e);
  }
  roof(b);
  for (const a of b.signs || []) {
    if (a[0] === 'blade') {
      const p = blade(b, ...a.slice(1, 6));
      if (a[6] && !P.m) flickers.push({ p, l: b.l, z: zoneOf(b.x0, b.y0) });
    } else board(b, ...a.slice(1));
  }
}

// 路口正后方的主楼：屏幕绕过转角
const HERO = { l: 'n', x0: -B - 84, y0: -B - 84, x1: -B, y1: -B, h: 158 };

const SCR = { w: 68, h: 54, v: 46 };

const screen = canvas(SCR.w * 2, SCR.h);

function drawHero() {
  const b = HERO;
  seed = 99;
  box(b, 0, b.h, '#4b4a8a', '#2b2d5e', '#1f2049');
  for (const s of ['l', 'r']) {
    const F = (u, v, w, h, c) => face(b, s, u, v, w, h, c);
    // 玻璃幕墙：每块玻璃上亮下暗，斜着有一道反光
    for (let v = 20, i = 0; v < b.h - 8; v += 9, i++) {
      F(0, v - 2, 84, 1, '#1a1a48');
      F(0, v - 1, 84, 1, s === 'l' ? '#565aa8' : '#40448c');
      for (let u = 2, j = 0; u < 82; u += 8, j++) {
        const k = sr(),
          streak = mod(j * 2 + i * (s === 'l' ? 1 : -1), 13) < 2;
        if (k < 0.3) {
          const cool = sr() < 0.7;
          F(u, v, 7, 7, cool ? '#7cb8e8' : '#f0b468');
          F(u, v + 5, 7, 2, cool ? '#d8f4ff' : '#ffeab0');
          F(u, v, 7, 1, cool ? '#4a7cb8' : '#b87444');
          if (sr() < 0.45) (F(u + 2, v, 2, 3, '#2e2a5c'), F(u + 2, v + 3, 1, 1, '#241e4c'));
        } else {
          F(u, v, 7, 7, streak ? '#4660a4' : k < 0.5 ? '#2f3a78' : '#262c62');
          F(u, v + 5, 7, 2, streak ? '#6a88c8' : '#38468a');
        }
      }
    }
    for (let u = 1; u < 84; u += 24) F(u, 44, 1, b.h - 50, '#6a70c0');
    shopRow(b, s, s === 'l' ? ['izakaya', 'ramen'] : ['sushi', 'konbini']);
    // 大屏幕的边框
    const x = s === 'l' ? 84 - SCR.w - 2 : 0;
    F(x, SCR.v - 3, SCR.w + 2, SCR.h + 6, '#5a5f9c');
    F(x, SCR.v - 2, SCR.w + 2, SCR.h + 4, '#0e0b22');
  }
  for (const s of ['l', 'r']) {
    face(b, s, 5, 109, 74, 22, '#4a4e8c');
    face(b, s, 6, 110, 72, 20, '#151334');
    face(b, s, 6, 110, 72, 3, '#1e1c48');
  }
  faceText(b, 'l', 16, 114, 'SHIBUYA', 2, '#4a4a88');
  faceText(b, 'l', 15, 115, 'SHIBUYA', 2, '#fff');
  faceText(b, 'r', 14, 112, 'TOKYO', 3, '#7a2458');
  faceText(b, 'r', 13, 113, 'TOKYO', 3, '#ff4f9a');
  for (const s of ['l', 'r']) (face(b, s, 0, b.h - 5, 84, 1, '#1a5a80'), face(b, s, 0, b.h - 4, 84, 2, '#3fe0ff'), face(b, s, 0, b.h - 2, 84, 1, '#c8f8ff'));
  if (!P.m) {
    glows.push(
      { x: -B, y: -B, z: 76, r: 100, c: '#5a6cff', a: 0.28 },
      { x: -60, y: -60, z: 0, r: 130, c: '#ff5fa8', a: 0.2 },
    );
  }
  roof({ ...b, p: { t: '#4b4a8a', l: '#2f3168', r: '#262856', e: '#7478c0', d: '#1a1b44' } });
}

let shopN = 0;

const SHOPQ = [
  'ramen',
  'game',
  'cafe',
  'sushi',
  'tako',
  'konbini',
  'izakaya',
  'ramen',
  'sushi',
  'izakaya',
  'game',
  'tako',
];

const nextShops = () => [SHOPQ[shopN++ % 12], SHOPQ[shopN++ % 12]];

function layout() {
  // 北区（画面后方）
  const xs = [-B, -B - 92, -B - 182, -B - 272, -B - 362, -B - 452];
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      if (i + j === 0 || i + j > 5) continue;
      const front = i === 0 || j === 0;
      add(
        'n',
        xs[i] - 84,
        xs[j] - 84,
        xs[i],
        xs[j],
        (front ? 94 : 96) + ((sr() * 52) | 0),
        front
          ? {
              shop: [i === 0 ? 'r' : 'l', nextShops()],
              signs:
                i === 0
                  ? [
                      ['blade', 'r', 6, 46, spick(['カラオケ', 'ホテル', 'スシ']), spick(NEON), sr() < 0.5],
                      ['board', 'r', 30, 58, spick(['DISCO', 'BOOKS', 'GAME']), 2, spick(NEON)],
                    ]
                  : [
                      ['blade', 'l', 70, 46, spick(['ラーメン', 'コーヒー', 'シブヤ']), spick(NEON), sr() < 0.5],
                      ['board', 'l', 8, 58, spick(['CAFE', 'CLUB', 'MUSIC']), 2, spick(NEON)],
                    ],
            }
          : {},
      );
    }
  // 东区与西区
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      const a = B + i * 90,
        c = -B - j * 90,
        corner = !i && !j;
      if (i + j > 5) continue;
      const h = corner ? 98 : (j ? 60 : 78) + ((sr() * 56) | 0) + j * 6;
      add('ew', a, c - 82, a + 82, c, h, {
        shop: j ? 0 : ['l', nextShops()],
        signs: corner
          ? [
              ['blade', 'l', 2, 46, 'カラオケ', '#ff4f9a', true],
              ['board', 'l', 20, 66, 'MUSIC', 2, '#3fe0ff'],
              ['blade', 'l', 74, 46, 'ラーメン', '#ffd23f'],
              ['board', 'r', 10, 50, 'CAFE', 2, '#ff6b4a'],
            ]
          : !j
            ? [['blade', 'l', 10 + ((sr() * 50) | 0), 46, spick(['ホテル', 'スシ', 'コーヒー']), spick(NEON)]]
            : [],
      });
      add('ew', c - 82, a, c, a + 82, h - (corner ? 4 : 8), {
        shop: j ? 0 : ['r', nextShops()],
        signs: corner
          ? [
              ['blade', 'r', 74, 46, 'シブヤ', '#3fe0ff'],
              ['board', 'r', 20, 62, 'DISCO', 2, '#a46bff'],
              ['blade', 'r', 2, 46, 'ホテル', '#ff6b4a', true],
              ['board', 'l', 20, 48, 'BOOKS', 2, '#4dffb8'],
            ]
          : !j
            ? [['blade', 'r', 10 + ((sr() * 50) | 0), 46, spick(['カラオケ', 'スシ', 'ラーメン']), spick(NEON)]]
            : [],
      });
    }
  // 南区：低矮的车站屋顶，不挡视线
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      if ((i < 1 && j < 1) || i + j > 4) continue;
      const x = B + i * 104 + (i ? 30 : 0),
        y = B + j * 104 + (j ? 30 : 0);
      add('s', x, y, x + (i ? 96 : 126), y + (j ? 96 : 126), 30 + ((sr() * 10) | 0), { win: 'strip' });
    }
}

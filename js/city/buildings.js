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

function windows(b, side, base = 20) {
  const L = lenOf(b, side),
    top = b.h - 8;
  const dark = side === 'l' ? '#1b1840' : '#151232';
  for (let v = base; v + 9 < top; v += 12) {
    if (b.win === 'strip') {
      face(b, side, 4, v, L - 8, 6, dark);
      for (let u = 5; u < L - 8; u += 6)
        if (sr() < b.lit) face(b, side, u, v + 1, 5, 4, spick(sr() < 0.6 ? COOL : WARM));
    } else {
      const w = b.win === 'tall' ? 4 : 6,
        gap = b.win === 'tall' ? 4 : 5;
      for (let u = 5; u + w < L - 3; u += w + gap) {
        const on = sr() < b.lit,
          c = spick(sr() < 0.72 ? WARM : COOL);
        face(b, side, u, v, w, 7, on ? c : dark);
        if (on && sr() < 0.4) face(b, side, u, v, w, (2 + sr() * 3) | 0, '#a8683f'); // 窗内家具
        if (on && sr() < 0.22) {
          const q = u + 1 + ((sr() * (w - 3)) | 0);
          face(b, side, q, v, 2, 4, '#33204a');
          face(b, side, q, v + 4, 2, 1, '#33204a');
        }
        if (!on) face(b, side, u, v + 6, w, 1, '#39346b');
      }
    }
  }
}

function shops(b, side) {
  const L = lenOf(b, side);
  let u = 2;
  while (u < L - 12) {
    const w = Math.min(L - u - 2, 16 + ((sr() * 14) | 0)),
      c = spick(NEON);
    face(b, side, u, 0, w, 10, '#fff0c4');
    face(b, side, u, 0, w, 4, '#e8a765');
    for (let i = 2; i < w - 2; i += 3)
      face(b, side, u + i, 1, 2, (2 + sr() * 5) | 0, spick(['#7b4a6e', '#c65a5a', '#4f7f9e', '#5c3b57']));
    const d = u + ((w / 2) | 0);
    face(b, side, d - 3, 0, 1, 10, '#5a4470');
    face(b, side, d + 3, 0, 1, 10, '#5a4470');
    face(b, side, u, 10, w, 4, c);
    for (let i = 2; i < w - 3; i += 3) if (sr() < 0.8) face(b, side, u + i, 11, 2, 2, '#fff');
    if (!P.m) {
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
  box(q, v, h, '#fff', '#19143a', '#19143a');
  const paint = (on) => {
    face(q, f, 0, v, 11, h, on ? col : '#2a2148');
    face(q, f, 1, v + 1, 9, h - 2, '#1a1236');
    s.forEach((c, n) => kana(q, f, 2, v + h - 9 - n * 9, c, on ? '#fff' : '#5a4a80'));
    if (on) for (let n = 0; n < h - 2; n += 3) face(q, f, 0, v + n, 1, 1, '#fff');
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

function roof(b) {
  if (P.m) return;
  const { x0, y0, x1, y1, h, p } = b;
  flat(x0 + 3, y0 + 3, x1 - 3, y1 - 3, h, p.l);
  flat(x0 + 5, y0 + 5, x1 - 3, y1 - 3, h, p.t);
  const n = 2 + ((sr() * 3) | 0),
    it = [];
  for (let i = 0; i < n; i++) {
    const w = 10 + ((sr() * 14) | 0),
      d = 9 + ((sr() * 10) | 0);
    it.push([
      (x0 + 7 + sr() * (x1 - x0 - w - 16)) | 0,
      (y0 + 7 + ((i + sr() * 0.4) * (y1 - y0 - d - 12)) / n) | 0,
      w,
      d,
    ]);
  }
  it.sort((a, c) => a[0] + a[1] - c[0] - c[1]).forEach(([x, y, w, d]) => {
    const q = { x0: x, y0: y, x1: x + w, y1: y + d },
      z = 5 + ((sr() * 7) | 0);
    box(q, h, z, '#5a5392', '#37315f', '#292349');
    if (sr() < 0.6) for (let i = 2; i < w - 2; i += 3) face(q, 'l', i, h + 2, 1, z - 3, '#1c1838');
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
    for (let v = 18; v < b.h - 6; v += 8)
      for (let u = 3; u < 80; u += 7)
        face(b, s, u, v, 6, 6, sr() < 0.3 ? spick(COOL) : sr() < 0.5 ? '#3a4a86' : '#26305f');
    shopRow(b, s, s === 'l' ? ['izakaya', 'ramen'] : ['sushi', 'konbini']);
    face(b, s, s === 'l' ? 84 - SCR.w - 2 : 0, SCR.v - 2, SCR.w + 2, SCR.h + 4, '#0e0b22');
  }
  for (const s of ['l', 'r']) face(b, s, 6, 110, 72, 20, '#151334');
  faceText(b, 'l', 15, 115, 'SHIBUYA', 2, '#fff');
  faceText(b, 'r', 13, 113, 'TOKYO', 3, '#ff4f9a');
  for (const s of ['l', 'r']) face(b, s, 0, b.h - 3, 84, 2, '#3fe0ff');
  if (!P.m) {
    glows.push(
      { x: -B, y: -B, z: 76, r: 100, c: '#5a6cff', a: 0.28 },
      { x: -60, y: -60, z: 0, r: 130, c: '#ff5fa8', a: 0.2 },
    );
  }
  roof({ ...b, p: { t: '#4b4a8a', l: '#2b2d5e' } });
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

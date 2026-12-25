// 街边小店、小吃摊、自动贩卖机

const ICON = {
  ramen: {
    p: { w: '#fff', r: '#e8364f', y: '#ffd98a', g: '#4dcf7a', p: '#ff9cb8', o: '#c98a3a', k: '#7a1c30' },
    a: [
      '...w..w...w...',
      '..w..w...w....',
      '...w..w...w...',
      '.yyyygggyppyy.',
      'yyoyyoggypwpyy',
      'rrrrrrrrrrrrrr',
      'rwrwrwrwrwrwrr',
      '.rrrrrrrrrrrr.',
      '..rrrrrrrrrr..',
      '....kkkkkk....',
    ],
  },
  sushi: {
    p: { o: '#ff8a4f', w: '#fff', l: '#ffc9a0', k: '#1c2a3a', g: '#dfe6f5' },
    a: [
      '..............',
      '..ooooooooo...',
      '.oolooloolooo.',
      'oolooloolooloo',
      'ooloolkkkoloo.',
      '.wwwwwkkkwwwww',
      '.wwwwwkkkwwww.',
      '..ggggkkkggg..',
      '..............',
    ],
  },
  beer: {
    p: { w: '#fff', y: '#ffb92e', l: '#ffe08a', g: '#c9d6f0' },
    a: [
      '...wwwwww.....',
      '..wwwwwwwww...',
      '..wwwwwwwgggg.',
      '..ylyylyy...g.',
      '..ylyylyy...g.',
      '..ylyylyy...g.',
      '..ylyylyygggg.',
      '..yyyyyyy.....',
      '..ggggggg.....',
    ],
  },
  tako: {
    p: { r: '#ff5f4e', d: '#c23a3f', w: '#fff', k: '#2a1a3e', y: '#ffd23f' },
    a: [
      '....yyyyyy....',
      '...rrrrrrrr...',
      '..rrrrrrrrrr..',
      '..rwkrrrrwkr..',
      '..rrrrddrrrr..',
      '...rrrddrrr...',
      '..rrrrrrrrrr..',
      '.rr.rr..rr.rr.',
      '.r..r....r..r.',
    ],
  },
  onigiri: {
    p: { w: '#fff', g: '#d3dcf0', k: '#1c2a3a', r: '#ff5f7e' },
    a: [
      '......ww......',
      '.....wwww.....',
      '....wwrrww....',
      '...wwwrrwww...',
      '...wwwwwwww...',
      '..wwwkkkkwww..',
      '..wwwkkkkwwg..',
      '..wwwkkkkwgg..',
    ],
  },
  invader: {
    p: { g: '#4dffb8' },
    a: [
      '...g......g...',
      '....g....g....',
      '...gggggggg...',
      '..gg.gggg.gg..',
      '.gggggggggggg.',
      '.g.gggggggg.g.',
      '.g.g......g.g.',
      '....gg..gg....',
    ],
  },
  cup: {
    p: { w: '#fff', b: '#8a5a3a', g: '#c9d6f0' },
    a: [
      '....w..w......',
      '.....w..w.....',
      '....w..w......',
      '..bbbbbbbb....',
      '..wwwwwwwwggg.',
      '..wwwwwwww..g.',
      '..wwwwwwwwggg.',
      '...wwwwww.....',
      '.gggggggggg...',
    ],
  },
};

function icon(b, side, u, v, name) {
  const { p, a } = ICON[name];
  a.forEach((r, j) => [...r].forEach((c, i) => p[c] && face(b, side, u + i, v + a.length - 1 - j, 1, 1, p[c])));
}

// c 招牌底色，t 字色，n 门帘
const SHOPS = {
  ramen: {
    s: 'ラ―メン',
    c: '#d42a3f',
    t: '#fff4d0',
    n: '#e8364f',
    i: 'ramen',
    lamp: '#ff4f3a',
    wood: 1,
    glow: '#ff7a4f',
  },
  sushi: { s: 'スシ', c: '#1f3f8f', t: '#fff', n: '#2b56b8', i: 'sushi', lamp: '#fff0c4', wood: 1, glow: '#6fa8ff' },
  izakaya: {
    s: 'ビ―ル',
    c: '#5a2f1f',
    t: '#ffd98a',
    n: '#8a3f24',
    i: 'beer',
    lamp: '#ff5a2f',
    wood: 1,
    glow: '#ff9a3f',
  },
  tako: {
    s: 'タコヤキ',
    c: '#ffb52e',
    t: '#a3202f',
    n: '#ff7a2f',
    i: 'tako',
    lamp: '#ff4f3a',
    wood: 1,
    glow: '#ffb03f',
  },
  konbini: { s: '24H', abc: 1, c: '#2f86dc', t: '#fff', i: 'onigiri', glow: '#d0f4ff' },
  game: { s: 'ゲ―ム', c: '#3a1f8f', t: '#4dffb8', i: 'invader', glow: '#a46bff' },
  cafe: { s: 'CAFE', abc: 1, c: '#174f46', t: '#fff0c4', i: 'cup', glow: '#ffd08a' },
};

const STEAM = [];

const MARTS = [];

const outBox = (b, side, u, w, d) =>
  side === 'l'
    ? { x0: b.x0 + u, x1: b.x0 + u + w, y0: b.y1, y1: b.y1 + d }
    : { x0: b.x1, x1: b.x1 + d, y0: b.y1 - u - w, y1: b.y1 - u };

function shopFront(b, side, u, w, name) {
  const o = SHOPS[name],
    H = 15,
    F = (x, v, ww, h, c) => face(b, side, u + x, v, ww, h, c);
  const FOLK = ['#5c3b57', '#3d4f7a', '#8a4256', '#3f6a5a'];
  F(0, 0, w, 27, '#171330');
  // 街景里的便利店能点进去
  if (name === 'konbini' && !P.m && P.ox === CX) MARTS.push({ side, u, w, x: side === 'l' ? b.x0 : b.x1, y: b.y1 });
  if (o.wood) {
    // 木格门面、吧台和食客
    F(0, 0, w, H, '#6b3d2a');
    F(2, 3, w - 4, H - 3, '#ffd790');
    F(2, 9, w - 4, 6, '#ffbe6b');
    F(2, 3, w - 4, 3, '#a8623a');
    for (let i = 4; i < w - 5; i += 5)
      if (sr() < 0.8) {
        F(i, 4, 3, 4, spick(FOLK));
        F(i, 8, 3, 2, '#3a2233');
      }
    for (let i = 9; i < w - 2; i += 9) F(i, 0, 1, H, '#7a4a30');
    if (name === 'sushi')
      for (let i = 3; i < w - 4; i += 4) {
        F(i, 6, 3, 1, '#fff');
        F(i, 7, 2, 1, spick(['#ff8a4f', '#ff5f6a', '#ffd23f']));
      }
    // 门帘
    for (let i = 3; i < w - 6; i += 6) {
      F(i, 10, 5, 5, o.n);
      F(i + 2, 12, 1, 2, '#fff');
    }
    F(2, 15, w - 4, 1, '#c98f5a');
  } else if (name === 'konbini') {
    F(0, 0, w, H, '#f4fbff');
    for (const v of [2, 5, 8])
      for (let i = 2; i < w - 2; i += 2) F(i, v, 1, 2, spick(['#ff7a4f', '#4fb8e8', '#ffd23f', '#5fc98a', '#e85f8a']));
    F((w / 2 - 5) | 0, 0, 10, 13, '#c9ecf8');
    F((w / 2) | 0, 0, 1, 13, '#7fa8c0');
  } else if (name === 'game') {
    F(0, 0, w, H, '#4a2a9f');
    for (let i = 2; i < w - 7; i += 8) {
      const c = spick(NEON);
      F(i, 1, 6, 11, c);
      F(i + 1, 5, 4, 6, '#fff0ff');
      F(i + 1, 5, 2, 2, spick(NEON));
      F(i + 3, 5, 2, 2, spick(NEON));
      F(i + 1, 2, 4, 1, '#2a1a5e');
    }
  } else {
    F(0, 0, w, H, '#ffe6b0');
    F(0, 0, w, 4, '#8a5a3a');
    for (let i = 3; i < w - 4; i += 7) {
      F(i, 3, 3, 4, spick(FOLK));
      F(i, 7, 3, 2, '#3a2233');
      F(i + 1, 12, 1, 3, '#7a4a30');
      F(i, 11, 3, 1, '#fff');
    }
    for (let i = 10; i < w; i += 11) F(i, 0, 1, H, '#174f46');
  }
  // 雨棚
  const aw = outBox(b, side, u, w, 4);
  box(aw, 15, 1, o.c === '#fff' ? '#5fd0a0' : '#2a1c3a', o.c, o.c);
  // 招牌
  F(0, 17, w, 11, o.c);
  F(0, 28, w, 1, '#ffffff');
  F(0, 17, w, 1, 'rgba(10,5,40,.35)');
  if (name === 'konbini') {
    F(0, 17, w, 2, '#ffffff');
    F(0, 26, w, 2, '#ffffff');
    F(0, 26, w, 1, '#ff6f9f');
  }
  const tw = o.abc ? o.s.length * 4 - 1 : o.s.length * 8 - 1,
    tx = (w - tw) >> 1;
  if (o.abc) faceText(b, side, u + tx, 20, o.s, 1, o.t);
  else kanaRow(b, side, u + tx, 19, o.s, o.t);
  // 灯笼
  if (o.lamp)
    for (const x of [1, w - 5]) {
      F(x, 7, 4, 7, o.lamp);
      F(x + 1, 6, 2, 9, o.lamp);
      F(x + 1, 8, 1, 5, '#fff2c0');
      F(x + 1, 5, 2, 1, '#2a1a2a');
    }
  // 立体图案招牌
  const ix = (w - 18) >> 1;
  F(ix, 29, 18, 13, o.t === '#fff' ? '#6fa8ff' : o.t);
  F(ix + 1, 30, 16, 11, '#1a1236');
  icon(b, side, u + ix + 2, 30, o.i);
  if (!P.m) {
    const m = u + w / 2,
      at = (d) => (side === 'l' ? [b.x0 + m, b.y1 + d] : [b.x1 + d, b.y1 - m]);
    let [x, y] = at(8);
    glows.push({ x, y, z: 2, r: 34, c: '#ffb765', a: 0.26 });
    [x, y] = at(1);
    glows.push({ x, y, z: 34, r: 24, c: o.glow, a: 0.45 });
    if (name === 'ramen' || name === 'tako') {
      [x, y] = at(3);
      STEAM.push({ x, y, z: 18 });
    }
  }
}

// 一整面底层：两家店并排
function shopRow(b, side, names) {
  const L = lenOf(b, side),
    w = ((L - 6) / 2) | 0;
  shopFront(b, side, 2, w, names[0]);
  shopFront(b, side, L - w - 2, w, names[1]);
}

// 广场上的小吃摊
const STALLS = [
  { x0: 154, x1: 188, y0: 113, y1: 125, side: 'l', c: '#e8364f', s: 'ラ―メン' },
  { x0: 113, x1: 125, y0: 154, y1: 188, side: 'r', c: '#2b56b8', s: 'スシ' },
];

const VENDING = [
  [-R - 20, -205],
  [-R - 20, -214],
  [-214, -R - 20],
  [205, -R - 20],
  [214, -R - 20],
  [-R - 20, 214],
  [-R - 20, 205],
];

for (const t of STALLS) STEAM.push({ x: (t.x0 + t.x1) / 2, y: (t.y0 + t.y1) / 2, z: 24 });

function drawStall(t) {
  const f = t.side,
    o = f === 'l' ? 'r' : 'l',
    L = lenOf(t, f),
    W = lenOf(t, o);
  box(t, 2, 7, '#a8623a', '#8a4a2c', '#6b3824');
  face(t, f, 2, 0, 4, 4, '#1a1226');
  face(t, f, L - 6, 0, 4, 4, '#1a1226');
  face(t, f, 1, 9, L - 2, 9, '#ffcf7a');
  face(t, o, 1, 9, W - 2, 9, '#e8a55a');
  face(t, f, 8, 9, 3, 5, '#fff');
  face(t, f, 8, 14, 3, 2, '#ffd9b8');
  face(t, f, 8, 16, 3, 1, '#fff'); // 老板
  face(t, f, 15, 9, 6, 3, '#8a8cab');
  const r = { x0: t.x0 - 2, x1: t.x1 + 2, y0: t.y0 - 2, y1: t.y1 + 2 };
  box(r, 17, 9, t.c, t.c, t.c);
  face(r, o, 0, 17, lenOf(r, o), 9, 'rgba(10,5,40,.35)');
  kanaRow(r, f, (lenOf(r, f) - t.s.length * 8) >> 1, 18, t.s, '#fff4d0');
  flat(r.x0 + 2, r.y0 + 2, r.x1 - 2, r.y1 - 2, 26, '#ffffff22');
  for (const u of [0, lenOf(r, f) - 4]) {
    face(r, f, u, 10, 4, 6, '#ff5a3a');
    face(r, f, u + 1, 11, 1, 4, '#ffe0a0');
  }
}

function drawVending(x, y) {
  const b = { x0: x - 4, x1: x + 4, y0: y - 4, y1: y + 4 },
    red = (x + y) & 1,
    c = red ? '#d6365a' : '#e8f0ff';
  const f = Math.abs(x) > Math.abs(y) ? 'l' : 'r';
  box(b, 0, 16, c, red ? '#a3264a' : '#a9b4d8', red ? '#7a1c3c' : '#8089b4');
  face(b, f, 1, 6, 6, 9, '#e8fbff');
  for (const v of [7, 10, 13])
    for (const u of [1, 3, 5]) face(b, f, u, v, 1, 2, ['#ff5f7e', '#3fb8e8', '#ffb92e', '#4dcf7a'][(u + v) % 4]);
  face(b, f, 1, 2, 6, 2, '#1a1430');
}

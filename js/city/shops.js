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

const HAIR_BACK = ['#2c2038', '#4a2e34', '#6e4430', '#c8904c', '#3a3048'],
  CLOTHES = ['#5c4a80', '#3d5a8a', '#a04a5c', '#4a7a64', '#c88a48', '#e8dcc8'];

function shopFront(b, side, u, w, name) {
  const o = SHOPS[name],
    H = 15,
    F = (x, v, ww, h, c) => ww > 0 && face(b, side, u + x, v, ww, h, c),
    lite = side === 'l',
    dim = (c, k = 0.72) => blend(c, '#2a1040', k),
    glow = (c, k = 0.7) => blend(c, '#fff6d8', k);
  // 吧台前坐着的客人：后脑勺、背、凳子
  const guest = (x, z = 3) => {
    const c = spick(CLOTHES),
      hc = spick(HAIR_BACK);
    F(x, z, 4, 4, c);
    F(x + 3, z, 1, 4, dim(c));
    F(x, z + 4, 4, 3, hc);
    F(x + 1, z + 7, 2, 1, hc);
    F(x + 1, z + 5, 1, 1, glow(hc, 0.75));
    F(x + 1, 0, 2, z, '#5a3038');
  };
  F(0, 0, w, 29, '#171330');
  // 街景里的便利店能点进去
  if (name === 'konbini' && !P.m && P.ox === CX) MARTS.push({ side, u, w, x: side === 'l' ? b.x0 : b.x1, y: b.y1 });
  if (o.wood) {
    // 木头门面：里面是暖光、酒柜、吧台，右边是格子拉门
    const door = w - 12;
    F(0, 0, w, H, '#5e3040');
    F(1, 1, w - 2, H - 1, '#ffc878');
    F(1, 10, w - 2, 5, '#ffe2a0');
    F(1, 5, w - 2, 2, '#f4a85c');
    for (let i = 2; i < door - 1; i += 2) {
      F(i, 9, 1, 2 + ((sr() * 2) | 0), spick(['#a84838', '#5a7a50', '#e8d8a8', '#8a5a34', '#4a6a90']));
    }
    F(1, 8, door - 1, 1, '#a8603c');
    if (name === 'sushi')
      for (let i = 3; i < door - 3; i += 4) {
        F(i, 6, 3, 1, '#fff8f0');
        F(i, 7, 3, 1, spick(['#ff8a5c', '#ff6a70', '#ffd04a', '#f4a8a0']));
      }
    // 掌勺的师傅
    const cx = (door >> 1) - 2;
    F(cx, 6, 4, 4, '#fff8f0');
    F(cx, 10, 4, 2, '#f4c098');
    F(cx, 12, 4, 1, name === 'sushi' ? '#fff' : o.n);
    F(1, 4, door - 1, 2, '#b86a3c');
    F(1, 5, door - 1, 1, '#eea860');
    F(1, 0, door - 1, 4, '#7a4030');
    for (let i = 4; i < door; i += 4) F(i, 0, 1, 4, '#5e3030');
    for (let i = 3; i < door - 5; i += 7) if (sr() < 0.78) guest(i);
    F(door - 1, 0, 1, H, '#8a5038');
    F(door, 0, 11, H, '#8a5038');
    F(door + 1, 1, 9, 12, '#ffe6ac');
    F(door + 1, 1, 9, 3, '#e8a868');
    for (let i = 3; i < 10; i += 3) F(door + i, 1, 1, 12, '#8a5038');
    for (const v of [4, 8]) F(door + 1, v, 9, 1, '#8a5038');
    F(door + 5, 1, 1, 12, '#6a3a30');
    // 门帘：每片有褶，印白色的纹
    F(1, H, w - 2, 1, '#e8b070');
    for (let i = 2; i < w - 6; i += 6) {
      const l = 5 + (((i / 6) | 0) & 1);
      F(i, H - l, 5, l, o.n);
      F(i, H - l, 1, l, glow(o.n, 0.78));
      F(i + 4, H - l, 1, l, dim(o.n));
      F(i + 1, H - 3, 3, 1, '#fff4e4');
      F(i + 2, H - 4, 1, 3, '#fff4e4');
    }
  } else if (name === 'konbini') {
    // 便利店：雪亮的灯管、三层货架、自动门、海报
    F(0, 0, w, H, '#e8f6fc');
    F(0, 12, w, 3, '#ffffff');
    for (let i = 3; i < w - 6; i += 9) F(i, 13, 6, 1, '#c8f0ff');
    const d = ((w / 2) | 0) - 6;
    for (const v of [1, 5, 9]) {
      F(1, v - 1, w - 2, 1, '#9ab8d0');
      for (let i = 1; i < w - 2; i += 2)
        if (i < d - 1 || i > d + 12) {
          const c = spick(['#ff7a4f', '#4fb0e0', '#ffcf3f', '#5fc08a', '#e8689a', '#fff', '#8a6ad0']);
          F(i, v, 1, 3, c);
          F(i, v + 2, 1, 1, glow(c, 0.5));
        }
    }
    F(d, 0, 12, 14, '#7f9cb8');
    F(d + 1, 0, 5, 12, '#d0f0fa');
    F(d + 7, 0, 5, 12, '#d0f0fa');
    F(d + 1, 6, 11, 1, '#ff8ab0');
    F(d + 3, 7, 1, 4, '#ffffff');
    F(d + 9, 7, 1, 4, '#ffffff');
    F(d + 3, 12, 6, 1, '#3a4a6a');
    F(2, 5, 7, 7, '#ff8a4a');
    F(3, 6, 5, 3, '#fff0c0');
    F(3, 10, 5, 1, '#ffffff');
    // 门外的分类垃圾桶
    for (const [i, c] of [[w - 12, '#5f9fe0'], [w - 8, '#6fc08a'], [w - 4, '#f0a050']]) {
      const q = outBox(b, side, u + i, 3, 3);
      box(q, 0, 6, '#d8dcec', '#a8aecc', '#8a90b4');
      face(q, side, 0, 4, 3, 1, c);
    }
  } else if (name === 'game') {
    // 游戏厅：抓娃娃机一排，里面堆满玩偶
    F(0, 0, w, H, '#3a1f7c');
    F(0, 12, w, 3, '#5a34b0');
    for (let i = 1; i < w - 1; i += 3) F(i, 13, 1, 1, spick(['#ffe060', '#ff8ad0', '#8af0ff']));
    for (let i = 2; i < w - 8; i += 10) {
      const c = spick(NEON);
      F(i, 0, 8, 12, dim(c, 0.6));
      F(i, 0, 1, 12, c);
      F(i, 11, 8, 1, glow(c, 0.5));
      F(i + 1, 4, 6, 7, '#fff0ff');
      F(i + 1, 8, 6, 3, '#e8d8ff');
      F(i + 4, 8, 1, 3, '#8a7ab0');
      F(i + 3, 7, 3, 1, '#8a7ab0');
      for (let k = 0; k < 3; k++) (F(i + 1 + k * 2, 4, 2, 2, spick(['#ff9ab8', '#ffd05a', '#8ad0f0', '#a8e0a0', '#f4f0ff'])), F(i + 1 + k * 2, 5, 1, 1, '#4a2a5a'));
      F(i + 2, 2, 2, 1, '#ffe060');
      F(i + 5, 2, 1, 1, '#ff5a7a');
    }
  } else {
    // 咖啡馆：绿木框、大窗、吊灯，窗边有人
    F(0, 0, w, H, '#1f5a4c');
    F(1, 3, w - 13, 11, '#ffd898');
    F(1, 10, w - 13, 4, '#fff0c4');
    F(1, 3, w - 13, 2, '#d89458');
    F(1, 2, w - 13, 1, '#3f8a70');
    for (let i = 4; i < w - 17; i += 9) {
      F(i + 2, 11, 1, 3, '#5a3a38');
      F(i + 1, 10, 3, 1, '#fffbe4');
      const c = spick(CLOTHES);
      F(i, 3, 4, 3, c);
      F(i, 6, 4, 2, '#f4c098');
      F(i, 7, 4, 2, spick(HAIR_BACK));
      F(i + 5, 3, 3, 1, '#7a4a34');
      F(i + 5, 4, 2, 2, '#ffffff');
    }
    for (let i = 10; i < w - 13; i += 10) F(i, 3, 1, 11, '#1f5a4c');
    F(w - 11, 0, 10, 14, '#174438');
    F(w - 10, 1, 8, 12, '#2f7a64');
    F(w - 9, 4, 6, 8, '#ffe4a8');
    F(w - 4, 5, 1, 2, '#ffd060');
    F(w - 7, 8, 3, 2, '#c86a4a');
  }
  // 雨棚：带条纹，伸出来一截
  const aw = outBox(b, side, u, w, 4),
    stripe = name === 'ramen' || name === 'tako' || name === 'cafe';
  box(aw, 15, 2, glow(o.c, 0.8), o.c, dim(o.c));
  if (stripe) for (let i = 0; i < w - 2; i += 6) face(aw, side, i, 15, 3, 2, lite ? '#fff0dc' : '#e0ccc4');
  face(aw, side, 0, 15, w, 1, 'rgba(30,8,50,.3)');
  // 招牌灯箱：上沿亮、下沿暗，字有厚度
  F(0, 17, w, 12, dim(o.c, 0.55));
  F(1, 18, w - 2, 10, o.c);
  F(1, 25, w - 2, 3, glow(o.c, 0.86));
  F(1, 18, w - 2, 1, dim(o.c));
  F(0, 28, w, 1, glow(o.c, 0.35));
  if (o.wood && name !== 'tako') for (const [x, v, l] of [[4, 20, 9], [w - 14, 23, 9], [w >> 1, 19, 6]]) F(x, v, l, 1, dim(o.c, 0.86));
  if (name === 'konbini') {
    F(1, 18, w - 2, 2, '#ffffff');
    F(1, 26, w - 2, 2, '#ffffff');
    F(1, 26, w - 2, 1, '#ff6f9f');
  }
  const tw = o.abc ? o.s.length * 4 - 1 : o.s.length * 8 - 1,
    tx = (w - tw) >> 1;
  // 小字母笔画太细，不加影子才认得清
  if (o.abc) faceText(b, side, u + tx, 20, o.s, 1, o.t);
  else {
    kanaRow(b, side, u + tx + 1, 18, o.s, dim(o.c, 0.45));
    kanaRow(b, side, u + tx, 19, o.s, o.t);
  }
  // 射灯照着招牌
  for (const x of [5, w - 7]) (F(x, 29, 2, 1, '#8a84b0'), F(x, 28, 2, 1, '#fffbe0'));
  // 纸灯笼：一圈圈竹骨
  if (o.lamp)
    for (const x of [0, w - 5]) {
      F(x + 1, 6, 3, 10, o.lamp);
      F(x, 7, 5, 8, o.lamp);
      F(x, 7, 1, 8, dim(o.lamp));
      F(x + 4, 7, 1, 8, dim(o.lamp));
      F(x + 2, 8, 1, 6, '#fff2c0');
      F(x + 1, 9, 3, 1, '#ffd890');
      F(x + 1, 12, 3, 1, '#ffd890');
      F(x + 1, 15, 3, 1, '#2a1a2a');
      F(x + 1, 6, 3, 1, '#2a1a2a');
    }
  // 立体图案招牌
  const ix = (w - 18) >> 1,
    fc = o.t === '#fff' ? '#6fa8ff' : o.t;
  F(ix + 3, 29, 1, 2, '#6a64a0');
  F(ix + 14, 29, 1, 2, '#6a64a0');
  F(ix + 1, 30, 16, 14, fc);
  F(ix, 31, 18, 12, fc);
  F(ix + 1, 31, 16, 12, '#1a1236');
  F(ix + 1, 41, 16, 2, blend(fc, '#1a1236', 0.22));
  F(ix + 2, 43, 6, 1, glow(fc, 0.4));
  icon(b, side, u + ix + 2, 31, o.i);
  // 门口的小黑板和盆栽
  if (name !== 'konbini') {
    const q = outBox(b, side, u + (o.wood ? w - 18 : 3), 4, 6);
    face(q, side, 0, 0, 5, 7, '#8a5038');
    face(q, side, 1, 1, 3, 5, '#2a3a40');
    face(q, side, 1, 4, 2, 1, '#fff0d0');
    face(q, side, 1, 2, 3, 1, '#ffb070');
    if (name === 'cafe' || name === 'izakaya') {
      const g = outBox(b, side, u + (name === 'cafe' ? w - 14 : 7), 4, 4);
      face(g, side, 0, 0, 4, 3, '#a85a48');
      face(g, side, 0, 3, 4, 4, '#3f8a58');
      face(g, side, 1, 5, 2, 3, '#7cc070');
    }
  }
  if (!P.m) {
    const m = u + w / 2,
      at = (d) => (side === 'l' ? [b.x0 + m, b.y1 + d] : [b.x1 + d, b.y1 - m]);
    let [x, y] = at(8);
    glows.push({ x, y, z: 2, r: 34, c: '#ffb765', a: 0.26 });
    [x, y] = at(1);
    glows.push({ x, y, z: 34, r: 24, c: o.glow, a: 0.4 });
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

// 街上不会动的小东西：第一次画好、描上轮廓，以后整张贴
const propC = new Map();
function prop(g, id, x, y, ox, oy, fn) {
  const S = 56,
    U = 64,
    s = Math.round(x - y),
    q = Math.floor((x + y) / 2);
  let c = propC.get(id);
  if (!c) {
    const keep = { ...P };
    c = canvas(S * 2, U + 40);
    use(c, S - s, U - q);
    fn();
    tintLine(c, 0.25);
    Object.assign(P, keep);
    propC.set(id, c);
  }
  g.drawImage(c.canvas, s + ox - S, q + oy - U);
}

const drawStall = (t) => prop(P.g, 'stall' + t.s, t.x0, t.y0, P.ox, P.oy, () => paintStall(t));
function paintStall(t) {
  const f = t.side,
    o = f === 'l' ? 'r' : 'l',
    L = lenOf(t, f),
    W = lenOf(t, o),
    c = t.c,
    hi = blend(c, '#fff0d8', 0.75),
    lo = blend(c, '#2a1040', 0.68);
  // 车轮和木头车身
  box(t, 3, 7, '#c88048', f === 'l' ? '#a86038' : '#8a4a34', f === 'l' ? '#7c4030' : '#a86038');
  for (let u = 3; u < L; u += 5) face(t, f, u, 3, 1, 6, '#7a4030');
  face(t, f, 0, 9, L, 1, '#eeb070');
  for (const u of [3, L - 9]) {
    face(t, f, u, 0, 6, 6, '#3a2438');
    face(t, f, u + 1, 1, 4, 4, '#8a5a48');
    face(t, f, u + 2, 2, 2, 2, '#e0a868');
  }
  // 里面：暖光、调料瓶、热锅、老板
  face(t, f, 1, 10, L - 2, 9, '#ffd48a');
  face(t, f, 1, 16, L - 2, 3, '#fff0bc');
  face(t, o, 1, 10, W - 2, 9, '#e8a05c');
  for (let u = 3; u < L - 3; u += 3) face(t, f, u, 14, 1, 2, ['#a84838', '#5a7a50', '#8a5a34'][u % 3]);
  const m = (L >> 1) - 7;
  face(t, f, m, 10, 5, 4, '#fff8f0');
  face(t, f, m + 1, 10, 3, 3, '#5a78b0');
  face(t, f, m, 14, 5, 3, '#f8c89c');
  face(t, f, m + 1, 15, 1, 1, '#3a2038');
  face(t, f, m + 3, 15, 1, 1, '#3a2038');
  face(t, f, m, 17, 5, 1, '#fff');
  face(t, f, m + 1, 18, 3, 1, c);
  face(t, f, m + 9, 10, 7, 3, '#7c80a4');
  face(t, f, m + 9, 12, 7, 1, '#c0c8dc');
  face(t, f, m + 10, 13, 5, 1, '#ffb870');
  for (const u of [2, 6]) (face(t, f, u, 10, 3, 1, '#fff'), face(t, f, u, 11, 3, 1, '#f08a5c'));
  // 棚顶：条纹布，下沿一片片
  const r = { x0: t.x0 - 2, x1: t.x1 + 2, y0: t.y0 - 2, y1: t.y1 + 2 },
    R1 = lenOf(r, f);
  box(r, 17, 10, hi, f === 'l' ? c : lo, f === 'l' ? lo : c);
  face(r, f, 0, 25, R1, 2, hi);
  face(r, f, 0, 17, R1, 1, lo);
  for (let u = 0; u < R1; u += 4) face(r, f, u, 15, 3, 2, (u >> 2) & 1 ? '#fff0dc' : c);
  for (let u = 0; u < lenOf(r, o); u += 4) face(r, o, u, 15, 3, 2, (u >> 2) & 1 ? '#d8c0b8' : lo);
  const along = f === 'l' ? 'x' : 'y';
  for (let i = 3; i < R1 - 2; i += 8)
    along === 'x' ? flat(r.x0 + i, r.y0 + 1, r.x0 + i + 4, r.y1 - 1, 27, '#fff0dc') : flat(r.x0 + 1, r.y0 + i, r.x1 - 1, r.y0 + i + 4, 27, '#fff0dc');
  const tx = (R1 - t.s.length * 8) >> 1;
  kanaRow(r, f, tx + 1, 17, t.s, lo);
  kanaRow(r, f, tx, 18, t.s, '#fff4d0');
  for (const u of [0, R1 - 5]) {
    face(r, f, u, 7, 5, 7, '#ff5a3a');
    face(r, f, u + 1, 6, 3, 9, '#ff5a3a');
    face(r, f, u + 2, 8, 1, 5, '#fff0b0');
    face(r, f, u, 7, 1, 7, '#c03a34');
    face(r, f, u + 1, 14, 3, 1, '#3a1a2a');
  }
}

const drawVending = (x, y) => prop(P.g, 'vend' + x + ',' + y, x, y, P.ox, P.oy, () => paintVending(x, y));
function paintVending(x, y) {
  const b = { x0: x - 4, x1: x + 5, y0: y - 4, y1: y + 5 },
    red = (x + y) & 1,
    [c, d, hi] = red ? ['#d83a58', '#982848', '#ff8a90'] : ['#dce8fa', '#98a4cc', '#ffffff'];
  const f = Math.abs(x) > Math.abs(y) ? 'l' : 'r';
  box(b, 1, 18, hi, f === 'l' ? c : d, f === 'l' ? d : c);
  face(b, 'l', 0, 0, 9, 1, '#2a2040');
  face(b, 'r', 0, 0, 9, 1, '#2a2040');
  // 亮着灯的橱窗，三排饮料
  face(b, f, 1, 8, 7, 9, '#f4fdff');
  face(b, f, 1, 16, 7, 1, '#ffffff');
  for (const [i, v] of [8, 11, 14].entries()) {
    face(b, f, 1, v, 7, 1, '#a8c0d8');
    for (const u of [1, 3, 5, 7]) face(b, f, u, v + 1, 1, 2, ['#ff5f6e', '#3fa8e0', '#ffb02e', '#4dbf7a', '#8a5a3a'][(u + i * 2) % 5]);
  }
  face(b, f, 1, 5, 4, 1, red ? '#ffd0c0' : '#e85a6a');
  face(b, f, 6, 5, 2, 2, '#2a2040');
  face(b, f, 7, 6, 1, 1, '#5fe0a0');
  face(b, f, 1, 2, 7, 2, '#1c1636');
  face(b, f, 2, 2, 5, 1, '#4a4470');
  face(b, f, 0, 1, 1, 18, hi);
}

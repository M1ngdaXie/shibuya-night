// 海报墙：全部自己画的致敬版。大图 72×100，点开能凑近看；挂在墙上的是缩小后的同一张
const POST_W = 72,
  POST_H = 100;
const posterTools = (g) => {
  const poly = (c, ...p) => {
      g.fillStyle = c;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.fill();
    },
    oval = (c, x, y, a, b = a, turn = 0) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, a, b, turn, 0, 7);
      g.fill();
    },
    line = (c, w, ...p) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.stroke();
    },
    rect = (c, x, y, w, h) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    word = (s, x, y, k, c) => glyphs(s, k, (u, v, w, h) => rect(c, x + u, y + v, w, h));
  return { poly, oval, line, rect, word };
};
// 把抗锯齿的边缘收成固定几种颜色，才是像素画。tidy：混色的边缘只从旁边的纯色里挑，免得冒出杂色
function snapColors(g, cols, tidy) {
  const im = g.getImageData(0, 0, POST_W, POST_H),
    d = im.data,
    pal = cols.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))),
    n = POST_W * POST_H,
    near = (i, list) => {
      let best = 0,
        far = 1e9;
      for (const k of list) {
        const p = pal[k],
          q = (d[i * 4] - p[0]) ** 2 + (d[i * 4 + 1] - p[1]) ** 2 + (d[i * 4 + 2] - p[2]) ** 2;
        if (q < far) ((far = q), (best = k));
      }
      return [best, far];
    },
    all = pal.map((_, k) => k),
    pure = Array.from({ length: n }, (_, i) => near(i, all)).map(([k, far]) => (!tidy || far < 900 ? k : -1)),
    out = pure.map((k, i) => {
      if (k >= 0) return k;
      const x = i % POST_W,
        y = (i / POST_W) | 0,
        round = new Set();
      for (let b = -2; b < 3; b++)
        for (let a = -2; a < 3; a++) {
          const X = x + a,
            Y = y + b;
          if (X >= 0 && Y >= 0 && X < POST_W && Y < POST_H && pure[Y * POST_W + X] >= 0)
            round.add(pure[Y * POST_W + X]);
        }
      return near(i, round.size ? round : all)[0];
    });
  out.forEach((k, i) => {
    [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]] = pal[k];
    d[i * 4 + 3] = 255;
  });
  g.putImageData(im, 0, 0);
}

// 月光下的怪盗：白礼帽、单片眼镜、披风
function paintThief(g) {
  const { poly, oval, line, rect, word } = posterTools(g);
  rect('#101a4a', 0, 0, POST_W, POST_H);
  rect('#1b2a6e', 0, 0, POST_W, 30);
  for (let i = 0; i < 26; i++) rect('#dfe8ff', hash(i, 501) * POST_W, hash(i, 502) * 58, 1, 1);
  oval('#ffe9a8', 36, 40, 31);
  oval('#fff6d4', 38, 38, 27);
  oval('#ffe9a8', 22, 30, 4, 3);
  oval('#ffe9a8', 55, 50, 5, 4);
  // 城市
  for (let i = 0; i < 12; i++) {
    const h = 9 + hash(i, 503) * 15;
    rect('#0a1030', i * 6, 86 - h, 6, h + 20);
    rect('#ffd35c', i * 6 + 2, 89 - h, 1, 1);
    rect('#ffd35c', i * 6 + 4, 93 - h, 1, 1);
  }
  // 披风
  poly('#c4d0ee', 28, 60, 10, 66, 0, 58, 3, 78, 0, 100, 72, 100, 69, 80, 72, 54, 60, 65, 44, 60);
  poly('#ffffff', 28, 60, 12, 69, 5, 64, 9, 82, 6, 100, 66, 100, 63, 82, 67, 61, 59, 68, 44, 60);
  poly('#94a6d6', 14, 72, 18, 100, 12, 100);
  poly('#94a6d6', 58, 72, 60, 100, 54, 100);
  // 西装、蓝衬衫、红领带
  poly('#ffffff', 22, 66, 50, 66, 54, 100, 18, 100);
  poly('#3f6ae0', 29, 60, 43, 60, 41, 88, 36, 94, 31, 88);
  poly('#e0304a', 34, 63, 38, 63, 40, 84, 36, 90, 32, 84);
  poly('#dfe6fa', 27, 62, 32, 64, 34, 92, 24, 78);
  poly('#dfe6fa', 45, 62, 40, 64, 38, 92, 48, 78);
  // 脸
  rect('#e8b490', 32, 54, 8, 8);
  poly('#ffdcbc', 25, 38, 47, 38, 47, 49, 42, 57, 36, 60, 30, 57, 25, 49);
  // 头发
  poly(
    '#2a1e34',
    21,
    36,
    51,
    36,
    52,
    47,
    48,
    44,
    47,
    40,
    42,
    45,
    39,
    40,
    34,
    46,
    31,
    40,
    27,
    46,
    25,
    42,
    23,
    50,
    20,
    45,
  );
  // 眼睛、单片眼镜、坏笑
  line('#2a1e34', 1.3, 27, 46, 33, 47);
  rect('#2f5ad0', 29, 48, 3, 3);
  oval('#8fb8ff', 42, 49, 5);
  oval('#eaf4ff', 42, 49, 3.8);
  rect('#2f5ad0', 41, 48, 2, 3);
  line('#ffffff', 1, 40, 47, 42, 45.6);
  line('#ffd35c', 1, 47, 50, 49, 57, 48, 64);
  poly('#3fc080', 46, 63, 50, 63, 48, 68);
  line('#b0504a', 1.2, 33, 56, 37, 56.6, 40, 54.6);
  // 礼帽
  poly('#ffffff', 23, 34, 25, 9, 48, 9, 50, 34);
  poly('#c4d0ee', 43, 9, 48, 9, 50, 34, 44, 34);
  poly('#3f6ae0', 23.4, 28, 49.6, 28, 50, 34, 23, 34);
  oval('#c4d0ee', 36.5, 36, 20, 4.5);
  oval('#ffffff', 36.5, 34.8, 20, 4);
  poly('#3f6ae0', 25, 31, 48, 31, 48, 35, 25, 35);
  // 手里的预告函
  poly('#fff6d4', 55, 74, 67, 70, 70, 79, 58, 83);
  line('#e0304a', 1, 60, 77, 66, 75);
  oval('#ffffff', 56, 82, 4, 3);
  word('1412', 5, 90, 1, '#ffd35c');
  snapColors(
    g,
    [
      '#101a4a',
      '#1b2a6e',
      '#ffe9a8',
      '#fff6d4',
      '#0a1030',
      '#ffd35c',
      '#c4d0ee',
      '#ffffff',
      '#94a6d6',
      '#3f6ae0',
      '#e0304a',
      '#dfe6fa',
      '#ffdcbc',
      '#e8b490',
      '#2a1e34',
      '#2f5ad0',
      '#8fb8ff',
      '#eaf4ff',
      '#3fc080',
      '#b0504a',
    ],
    true,
  );
}

// 忍者少年：金发、护额、六道胡须
function paintNinja(g) {
  const { poly, oval, line, rect } = posterTools(g);
  rect('#d8402a', 0, 0, POST_W, POST_H);
  // 背后的大漩涡
  g.strokeStyle = '#ff9a3f';
  g.lineWidth = 7;
  g.beginPath();
  for (let a = 0; a < 26; a += 0.15) g.lineTo(36 + Math.cos(a) * a * 2.4, 42 + Math.sin(a) * a * 2.4);
  g.stroke();
  // 头发
  const hair = [
    16, 48, 6, 44, 13, 38, 3, 29, 14, 29, 8, 14, 20, 20, 22, 5, 31, 15, 38, 2, 43, 15, 54, 6, 53, 20, 66, 15, 59, 29,
    70, 31, 60, 38, 67, 46, 56, 48,
  ];
  poly('#e0a020', ...hair.map((v, i) => v + (i & 1 ? 1.5 : 0)));
  poly('#ffd83f', ...hair);
  poly('#fff08a', 24, 12, 30, 21, 26, 24);
  poly('#fff08a', 38, 7, 41, 21, 35, 21);
  poly('#e0a020', 53, 11, 51, 24, 47, 22);
  // 脸
  oval('#f2b080', 17, 52, 3.5, 5);
  oval('#f2b080', 55, 52, 3.5, 5);
  rect('#e09a70', 29, 66, 14, 10);
  poly('#ffd0a0', 18, 38, 54, 38, 54, 56, 48, 67, 36, 73, 24, 67, 18, 56);
  // 护额
  poly('#2a3a6a', 15, 31, 57, 31, 57, 43, 15, 43);
  poly('#1c284c', 15, 40, 57, 40, 57, 43, 15, 43);
  poly('#c8d2dc', 22, 32, 50, 32, 50, 42, 22, 42);
  poly('#eef4f8', 22, 32, 50, 32, 50, 34, 22, 34);
  for (const x of [24, 47]) rect('#6a7686', x, 37, 1.4, 1.4);
  g.strokeStyle = '#4a5666';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let a = 0; a < 9; a += 0.3) g.lineTo(36 + Math.cos(a) * a * 0.42, 37.4 + Math.sin(a) * a * 0.42);
  g.lineTo(42, 40.6);
  g.stroke();
  // 眼睛、胡须、大笑
  for (const [x, s] of [
    [26, 1],
    [46, -1],
  ]) {
    oval('#ffffff', x, 50, 5, 4.4);
    oval('#2f7ae0', x + s, 50.4, 3, 3.6);
    oval('#14203c', x + s, 50.4, 1.3, 2);
    rect('#ffffff', x + s - 2, 48, 1.5, 1.5);
    line('#4a2a20', 1.4, x - 5, 46.4, x, 45, x + 5, 46.4);
  }
  for (const y of [55, 58.5, 62]) {
    line('#a0603f', 1, 19 + (y - 55) * 0.35, y - 0.6, 26, y);
    line('#a0603f', 1, 53 - (y - 55) * 0.35, y - 0.6, 46, y);
  }
  poly('#8a2a2a', 29, 60, 43, 60, 41, 67, 36, 69, 31, 67);
  poly('#ffffff', 29.5, 60, 42.5, 60, 42, 62.6, 30, 62.6);
  oval('#ff8a7a', 36, 67, 3, 1.6);
  // 橙黑外套
  poly('#ff7a1f', 0, 100, 4, 84, 22, 76, 50, 76, 68, 84, 72, 100);
  poly('#1c1c28', 0, 100, 4, 84, 18, 78, 20, 100);
  poly('#1c1c28', 72, 100, 68, 84, 54, 78, 52, 100);
  poly('#ffffff', 22, 72, 30, 76, 36, 84, 42, 76, 50, 72, 53, 80, 40, 90, 32, 90, 19, 80);
  poly('#d0d6e0', 22, 77, 32, 88, 32, 90, 19, 80);
  line('#ffffff', 1.4, 36, 88, 36, 100);
  oval('#ffffff', 60, 93, 4.5);
  g.strokeStyle = '#d8402a';
  g.lineWidth = 1.3;
  g.beginPath();
  for (let a = 0; a < 10; a += 0.3) g.lineTo(60 + Math.cos(a) * a * 0.4, 93 + Math.sin(a) * a * 0.4);
  g.stroke();
  snapColors(g, [
    '#d8402a',
    '#ff9a3f',
    '#ffd83f',
    '#e0a020',
    '#fff08a',
    '#ffd0a0',
    '#f2b080',
    '#e09a70',
    '#2a3a6a',
    '#1c284c',
    '#c8d2dc',
    '#eef4f8',
    '#6a7686',
    '#4a5666',
    '#ffffff',
    '#2f7ae0',
    '#14203c',
    '#4a2a20',
    '#a0603f',
    '#8a2a2a',
    '#ff8a7a',
    '#ff7a1f',
    '#1c1c28',
    '#d0d6e0',
  ]);
}

// 朋克主唱：黑白网点，短发遮住一只眼，只有吊坠是红的
function paintPunk(g) {
  const { poly, oval, line, rect, word } = posterTools(g);
  rect('#ffffff', 0, 0, POST_W, POST_H);
  // 抬起来的手臂
  poly('#d0d0d0', 53, 0, 66, 0, 72, 12, 72, 66, 60, 70);
  poly('#f0f0f0', 53, 0, 62, 0, 69, 14, 66, 64, 60, 68);
  // 肩颈
  poly('#d0d0d0', 28, 54, 44, 54, 45, 68, 64, 74, 68, 100, 4, 100, 7, 74, 27, 68);
  poly('#f0f0f0', 28, 54, 40, 54, 41, 69, 60, 75, 60, 100, 6, 100, 9, 75, 28, 69);
  poly('#8a8a8a', 28, 55, 44, 55, 44, 61, 36, 65, 29, 61);
  line('#b0b0b0', 1, 16, 77, 30, 79, 35, 82);
  line('#b0b0b0', 1, 56, 77, 43, 79, 38, 82);
  // 脸
  poly('#d0d0d0', 21, 24, 52, 24, 52, 42, 46, 54, 37, 60, 28, 54, 22, 43);
  poly('#f6f6f6', 21, 24, 48, 24, 48, 42, 43, 53, 36, 58, 28, 53, 22, 42);
  // 露出来的那只眼：烟熏妆
  oval('#5a5a5a', 44, 36, 6.6, 4.4, -0.12);
  oval('#161616', 44, 36.4, 5.2, 2.9, -0.12);
  oval('#ffffff', 44, 36.8, 3.5, 1.7, -0.12);
  oval('#161616', 44, 36.6, 1.5, 1.7);
  line('#161616', 1.6, 38, 30.5, 44, 28, 51, 30);
  line('#8a8a8a', 1, 36, 38, 34.5, 45, 37.5, 46.4);
  // 嘴
  poly('#161616', 31, 50.5, 34.5, 49, 36.5, 49.8, 38.5, 49, 42.5, 50.5, 38, 53.6, 35, 53.6);
  line('#8a8a8a', 1, 33.5, 51.6, 40, 51.6);
  // 削得很碎的短发
  poly(
    '#161616',
    17,
    38,
    12,
    28,
    15,
    27,
    9,
    17,
    15,
    17,
    12,
    6,
    21,
    8,
    22,
    0,
    54,
    0,
    58,
    10,
    60,
    24,
    57,
    34,
    53,
    42,
    52,
    26,
    47,
    19,
    44,
    27,
    42,
    20,
    39,
    36,
    35,
    25,
    34,
    44,
    29,
    31,
    27,
    47,
    23,
    35,
    22,
    44,
  );
  for (const p of [
    [20, 6, 17, 26],
    [27, 3, 25, 34],
    [34, 2, 32, 34],
    [42, 2, 45, 20],
    [50, 3, 55, 26],
  ])
    line('#5a5a5a', 1, ...p);
  for (const p of [
    [30, 4, 28, 24],
    [38, 3, 38, 24],
  ])
    line('#8a8a8a', 1, ...p);
  // 三圈珠链和红吊坠
  for (const [r, y, n] of [
    [10, 62, 11],
    [13, 65, 14],
    [16, 68, 13],
  ])
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (0.05 + (0.9 * i) / n),
        X = 36 + Math.cos(a) * r,
        Y = y + Math.sin(a) * r * 0.55;
      oval('#161616', X, Y + 0.6, 1.5);
      oval(i & 1 ? '#ffffff' : '#b0b0b0', X, Y, 1.1);
    }
  line('#5a5a5a', 1, 36, 77, 36, 81);
  oval('#161616', 36, 84.5, 4, 4.6);
  oval('#e0203a', 36, 84.5, 2.8, 3.4);
  rect('#ff8a9a', 35, 82.4, 1.4, 1.4);
  // 手镯和锁链
  poly('#161616', 56, 6, 69, 10, 67, 19, 55, 14);
  for (let i = 0; i < 8; i++) oval('#ffffff', 58 + (i % 4) * 2.8, 9.4 + (i % 4) * 0.9 + ((i / 4) | 0) * 3.6, 1);
  poly('#161616', 58, 29, 70, 27, 70, 32, 59, 34);
  for (const x of [60, 64, 68]) poly('#8a8a8a', x, 29, x + 2, 29, x + 1, 25);
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = '#161616';
    g.lineWidth = 1.3;
    g.beginPath();
    g.ellipse(64 + (i & 1), 37 + i * 5, i & 1 ? 1.2 : 2.2, 3, 0, 0, 7);
    g.stroke();
  }
  // 黑色抹胸
  poly('#161616', 5, 94, 20, 90, 30, 93, 36, 97, 43, 93, 53, 90, 67, 94, 67, 100, 5, 100);
  snapColors(g, ['#161616', '#5a5a5a', '#8a8a8a', '#b0b0b0', '#d0d0d0', '#f0f0f0', '#ffffff', '#e0203a', '#ff8a9a']);
  // 印刷网点：灰的地方打成黑点
  const im = g.getImageData(0, 0, POST_W, POST_H),
    d = im.data;
  for (let y = 0; y < POST_H; y++)
    for (let x = 0; x < POST_W; x++) {
      const i = (y * POST_W + x) * 4;
      if (d[i] === 208 && ((x + y) & 1) === 0 && x % 2 === 0) d[i] = d[i + 1] = d[i + 2] = 138;
      if (d[i] === 240 && x % 4 === (y % 4 === 0 ? 0 : 9)) d[i] = d[i + 1] = d[i + 2] = 176;
    }
  g.putImageData(im, 0, 0);
  rect('#e0203a', 3, 77, 3, 20);
  word('7', 3, 3, 3, '#e0203a');
}

const POSTERS = [
  { x: 146, z: 75, n: '忍者少年', s: '护额擦得很亮。说到做到，这就是他的忍道。', paint: paintNinja },
  { x: 166, z: 75, n: '朋克主唱', s: '707 号房间的歌。声音开大一点。', paint: paintPunk, song: true },
  { x: 4, z: 40, n: '月下的怪盗', s: '预告函写着：今夜零点，来取走小花最喜欢的罐头。', paint: paintThief },
];
function buildPosters() {
  for (const p of POSTERS) {
    if (p.big) continue;
    p.big = canvas(POST_W, POST_H);
    p.paint(p.big);
    const m = canvas(18, 25);
    m.imageSmoothingEnabled = true;
    m.imageSmoothingQuality = 'high';
    m.drawImage(p.big.canvas, 0, 0, 18, 25);
    p.small = m;
  }
}
function drawPosters(g, ox, oy) {
  use(g, ox, oy);
  for (const p of POSTERS) {
    onR(p.x - 1, p.z - 1, 20, 27, '#e8ecf4');
    blitFace(g, p.small.canvas, 'l', p.x, 0, p.z, ox, oy);
    onR(p.x + 1, p.z + 25, 3, 1, '#ffe07a');
    onR(p.x + 14, p.z + 25, 3, 1, '#ffe07a');
  }
}
// 凑近看
function showPoster(p) {
  const c = $('pcan').getContext('2d');
  c.drawImage(p.big.canvas, 0, 0);
  $('pname').textContent = p.n;
  $('ptext').textContent = p.s;
  $('psong').hidden = !p.song;
  $('psong').textContent = base.music ? '关掉音箱' : '放首吵的';
  $('poster').hidden = false;
  clack(0, 0.2);
}
function togglePunk() {
  base.music = !base.music;
  $('psong').textContent = base.music ? '关掉音箱' : '放首吵的';
  if (base.music && !soundLive()) $('snd').onclick();
  clack(0, 0.5);
  if (base.music) emote('note', me, 3);
}
function initPosters() {
  $('pclose').onclick = () => ($('poster').hidden = true);
  $('psong').onclick = togglePunk;
  addEventListener('keydown', (e) => e.key === 'Escape' && ($('poster').hidden = true));
}

// 海报墙：全部自己画的致敬版，不画脸，只用剪影、光和标志物。大图 108×150，点开能凑近看；墙上挂的是缩小后的同一张
const POST_W = 108,
  POST_H = 150;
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

// 曲线轮廓：点之间用圆滑的线连起来，画剪影用
function blob(g, c, pts) {
  g.fillStyle = c;
  g.beginPath();
  const n = pts.length / 2,
    p = (i) => [pts[mod(i, n) * 2], pts[mod(i, n) * 2 + 1]],
    mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  g.moveTo(...mid(p(-1), p(0)));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(...p(i), ...mid(p(i), p(i + 1)));
  g.fill();
}

// 怪盗：满月、天台、迎风的白披风
function paintThief(g) {
  const { poly, oval, line, rect } = posterTools(g);
  ['#0b1238', '#101a4c', '#162462', '#1d3078', '#27408e'].forEach((c, i) => rect(c, 0, i * 26, POST_W, 60));
  for (let i = 0; i < 46; i++)
    rect(i % 5 ? '#6f8ad0' : '#ffffff', (hash(i, 501) * 108) | 0, (hash(i, 502) * 90) | 0, 1, 1);
  oval('#24408c', 54, 62, 50);
  oval('#3a5aa8', 54, 62, 46);
  oval('#ffe08a', 54, 62, 42);
  oval('#ffeeb4', 56, 60, 38);
  for (const [x, y, r] of [
    [34, 46, 6],
    [78, 42, 5],
    [82, 72, 8],
    [30, 76, 4],
    [70, 30, 3],
  ])
    oval('#ffe08a', x, y, r, r * 0.8);
  // 远处的城
  for (let i = 0; i < 19; i++) {
    const h = 12 + hash(i, 505) * 22;
    rect('#16245e', i * 6 - 2, 122 - h, 7, 40);
  }
  for (let i = 0; i < 17; i++) {
    const h = 6 + hash(i, 506) * 15;
    rect('#0b1238', i * 7 - 3, 132 - h, 8, 40);
    for (let k = 0; k < 3; k++)
      if (hash(i, k + 60) > 0.4) rect('#ffe08a', i * 7 - 1 + (k & 1) * 3, 135 - h + k * 3, 1, 1);
  }
  // 披风向右上方扬起
  blob(
    g,
    '#8ea6e0',
    [
      46, 70, 62, 72, 78, 62, 98, 60, 106, 50, 104, 68, 107, 80, 96, 92, 98, 106, 84, 108, 74, 122, 60, 118, 48, 126,
      40, 118, 44, 92,
    ],
  );
  blob(
    g,
    '#ffffff',
    [
      46, 70, 60, 70, 76, 60, 96, 57, 104, 49, 101, 65, 103, 77, 91, 88, 92, 101, 78, 102, 68, 117, 56, 112, 46, 122,
      40, 112, 43, 90,
    ],
  );
  for (const p of [
    [58, 76, 78, 68, 98, 58],
    [58, 84, 76, 82, 98, 76],
    [56, 92, 72, 96, 88, 99],
    [52, 96, 56, 106, 64, 114],
  ])
    line('#c4d2f4', 1.6, ...p);
  // 人：双腿、上衣、插袋的手
  poly('#dfe8ff', 41, 98, 46, 98, 46, 131, 41, 131);
  poly('#ffffff', 47, 98, 53, 98, 55, 131, 50, 131);
  poly('#8ea6e0', 45.4, 100, 47.4, 100, 48.5, 131, 46, 131);
  rect('#ffffff', 39, 130, 8, 2.4);
  rect('#ffffff', 50, 130, 8, 2.4);
  poly('#ffffff', 39, 72, 55, 72, 54, 86, 56, 101, 39, 101, 41, 86);
  poly('#c4d2f4', 39, 72, 43, 72, 43, 101, 39, 101, 41, 86);
  poly('#3c66dc', 45, 70, 51, 70, 48.4, 84);
  line('#e8304a', 1.8, 48, 72, 48.3, 82);
  poly('#dfe8ff', 38, 73, 42, 74, 37, 88, 42, 96, 39, 98, 33, 88);
  // 帽檐压低，只看得见单片眼镜的一点反光
  oval('#1a2350', 47, 65, 6, 6);
  poly('#f2c4a0', 45, 63, 53, 63, 53, 68, 50, 72, 46, 70);
  poly('#c98f80', 45, 63, 53, 63, 53, 65, 45, 65);
  rect('#ffffff', 50, 65, 3, 3);
  line('#ffe08a', 0.9, 51, 67, 53, 72);
  oval('#c4d2f4', 48, 62, 12, 2.7);
  oval('#ffffff', 48, 61, 12, 2.4);
  poly('#ffffff', 40.6, 61, 41.6, 44, 54.4, 44, 55.4, 61);
  poly('#c4d2f4', 40.6, 61, 41.6, 44, 44, 44, 43.6, 61);
  poly('#3c66dc', 40.7, 57, 55.3, 57, 55.4, 61, 40.6, 61);
  // 天台边沿
  rect('#070b24', 0, 132, POST_W, 18);
  rect('#27408e', 0, 132, POST_W, 1);
  // 飞走的扑克牌和鸽子
  for (const [x, y, a] of [
    [16, 100, 0.5],
    [24, 88, -0.4],
    [12, 82, 0.9],
    [70, 126, 0.3],
  ]) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    rect('#ffffff', -3, -4, 6, 8);
    rect('#e8304a', -1, -1, 2, 2);
    g.restore();
  }
  for (const [x, y, k] of [
    [18, 26, 1],
    [30, 17, 0.7],
    [90, 22, 0.8],
  ]) {
    blob(g, '#ffffff', [
      x - 9 * k,
      y - 6 * k,
      x - 1,
      y - 2,
      x + 8 * k,
      y - 7 * k,
      x + 4 * k,
      y + 2,
      x + 6 * k,
      y + 5 * k,
      x,
      y + 4 * k,
      x - 4 * k,
      y + 2,
    ]);
  }
  // 签名：礼帽和笑脸的简笔
  line('#ffffff', 1, 84, 141, 98, 141);
  line('#ffffff', 1, 87, 141, 88, 136, 94, 136, 95, 141);
  snapColors(
    g,
    [
      '#0b1238',
      '#101a4c',
      '#162462',
      '#1d3078',
      '#27408e',
      '#6f8ad0',
      '#ffffff',
      '#3a5aa8',
      '#ffe08a',
      '#ffeeb4',
      '#16245e',
      '#ff7a4a',
      '#8ea6e0',
      '#c4d2f4',
      '#dfe8ff',
      '#3c66dc',
      '#e8304a',
      '#f2c4a0',
      '#c98f80',
      '#1a2350',
      '#070b24',
    ],
    true,
  );
}

// 忍者：夕阳里的背影，护额的带子和火焰纹大衣在风里飘
function paintNinja(g) {
  const { poly, oval, line, rect } = posterTools(g);
  ['#ffcf6a', '#ffb452', '#ff943f', '#f8702f', '#e24a2a', '#b8302c'].forEach((c, i) =>
    rect(c, 0, 125 - (i + 1) * 24, POST_W, 26 + (i === 5 ? 40 : 0)),
  );
  rect('#b8302c', 0, 0, POST_W, 8);
  rect('#ffcf6a', 0, 122, POST_W, 30);
  // 太阳，里面一圈淡淡的木叶漩涡
  oval('#ffe28a', 54, 62, 43);
  oval('#fff3c4', 54, 62, 38);
  g.strokeStyle = '#ffe28a';
  g.lineWidth = 5;
  g.beginPath();
  for (let a = 1; a < 17; a += 0.1) g.lineTo(54 + Math.cos(a) * a * 2.1, 62 + Math.sin(a) * a * 2.1);
  g.stroke();
  // 云
  for (const [x, y, w] of [
    [2, 40, 30],
    [78, 30, 34],
    [-4, 92, 34],
    [84, 84, 30],
  ]) {
    rect('#ffcf6a', x, y, w, 3);
    rect('#ffcf6a', x + 6, y - 3, w * 0.5, 3);
    rect('#ffb452', x + 3, y + 3, w * 0.8, 2);
  }
  // 远山
  poly('#c8502c', 0, 122, 16, 104, 28, 114, 46, 100, 64, 116, 82, 102, 96, 112, 108, 104, 108, 150, 0, 150);
  poly('#8a2c28', 0, 132, 20, 120, 40, 128, 70, 122, 92, 130, 108, 122, 108, 150, 0, 150);
  const K = '#1c1220';
  // 护额的两条长带子
  blob(g, K, [54, 56, 70, 51, 84, 56, 98, 47, 106, 50, 98, 53, 85, 61, 70, 56, 56, 60]);
  blob(g, K, [54, 59, 68, 60, 80, 68, 94, 63, 102, 69, 93, 68, 79, 73, 66, 65, 55, 62]);
  // 大衣：红色，下摆黑色火焰
  blob(
    g,
    '#a01c24',
    [
      38, 72, 54, 69, 70, 72, 76, 84, 76, 100, 86, 116, 98, 126, 84, 128, 72, 134, 58, 131, 44, 135, 32, 132, 30, 116,
      34, 96, 32, 84,
    ],
  );
  blob(
    g,
    '#d42c30',
    [40, 73, 54, 71, 64, 73, 67, 86, 66, 104, 72, 122, 62, 128, 48, 130, 36, 128, 35, 114, 39, 96, 37, 84],
  );
  poly(
    K,
    29,
    134,
    31,
    118,
    35,
    125,
    38,
    114,
    43,
    125,
    48,
    112,
    53,
    125,
    59,
    113,
    64,
    124,
    70,
    112,
    75,
    123,
    82,
    115,
    86,
    123,
    98,
    126,
    84,
    131,
    70,
    136,
  );
  // 腿和石台
  poly(K, 42, 128, 52, 128, 51, 142, 42, 142);
  poly(K, 57, 128, 67, 128, 68, 142, 58, 142);
  poly(K, 0, 150, 0, 146, 22, 141, 88, 141, 108, 147, 108, 150);
  // 背上的漩涡
  g.strokeStyle = '#ffe28a';
  g.lineWidth = 1.5;
  g.beginPath();
  for (let a = 0; a < 14; a += 0.2) g.lineTo(53 + Math.cos(a) * a * 0.55, 90 + Math.sin(a) * a * 0.55);
  g.stroke();
  // 立领、头、炸开的头发
  blob(g, K, [42, 73, 45, 66, 54, 65, 63, 66, 66, 73, 54, 76]);
  oval(K, 54, 58, 11, 11);
  poly(
    K,
    42,
    62,
    34,
    62,
    40,
    56,
    29,
    52,
    39,
    49,
    31,
    39,
    42,
    43,
    40,
    30,
    49,
    39,
    54,
    26,
    58,
    39,
    68,
    30,
    66,
    43,
    77,
    39,
    69,
    49,
    79,
    52,
    68,
    56,
    74,
    62,
    66,
    62,
  );
  // 逆光的亮边
  for (const p of [
    [40, 31, 48.6, 39.6],
    [54, 27, 57.6, 39],
    [68, 31, 65.6, 43],
    [31.6, 39.6, 41, 43.6],
  ])
    line('#ff943f', 1, ...p);
  rect('#5a6078', 43, 53, 22, 4);
  rect('#8a92ac', 43, 53, 22, 1);
  // 飘过的叶子
  for (const [x, y, a] of [
    [14, 66, 0.4],
    [22, 24, -0.6],
    [92, 104, 0.9],
    [84, 16, 0.2],
    [10, 114, -0.3],
  ]) {
    oval('#3f7a4a', x, y, 4, 1.7, a);
    line('#8fc06a', 0.9, x - Math.cos(a) * 4, y - Math.sin(a) * 4, x + Math.cos(a) * 4, y + Math.sin(a) * 4);
  }
  snapColors(
    g,
    [
      '#ffcf6a',
      '#ffb452',
      '#ff943f',
      '#f8702f',
      '#e24a2a',
      '#b8302c',
      '#ffe28a',
      '#fff3c4',
      '#c8502c',
      '#8a2c28',
      '#1c1220',
      '#a01c24',
      '#d42c30',
      '#5a6078',
      '#8a92ac',
      '#3f7a4a',
      '#8fc06a',
    ],
    true,
  );
}

// 朋克：黑白网点里一朵红玫瑰，缠着锁链
function paintPunk(g) {
  const { poly, oval, line, rect, word } = posterTools(g);
  rect('#0e0c10', 0, 0, POST_W, POST_H);
  // 放射状的网点光
  for (let y = 0; y < 150; y += 4)
    for (let x = (y / 4) & 1 ? 2 : 0; x < 110; x += 4) {
      const d = Math.hypot(x - 54, (y - 58) * 0.9),
        ray = 0.5 + 0.5 * Math.sin(Math.atan2(y - 58, x - 54) * 14),
        r = clamp(2.9 - d / 34 + ray * 0.9, 0, 2.7);
      // 一格一格画圆点，边缘才干净
      for (let b = -2; b < 3; b++)
        for (let a = -2; a < 3; a++) if (a * a + b * b <= r * r) rect('#f4f2ee', x + a, y + b, 1, 1);
    }
  // 花茎、刺、叶子
  line('#0e0c10', 8, 55, 84, 57, 104, 52, 124, 54, 150);
  line('#2f5a40', 4, 55, 84, 57, 104, 52, 124, 54, 150);
  line('#5a9068', 1, 54, 88, 56, 104, 51, 124, 53, 150);
  for (const [x, y, d] of [
    [58, 98, 1],
    [53, 112, -1],
    [54, 132, 1],
  ])
    poly('#2f5a40', x, y, x + d * 6, y - 4, x, y + 4);
  for (const f of [1, -1]) {
    const q = (x, y) => [54 + f * x, y];
    poly('#0e0c10', ...q(0, 120), ...q(14, 98), ...q(38, 94), ...q(30, 114), ...q(12, 124));
    poly('#2f5a40', ...q(2, 118), ...q(15, 101), ...q(34, 97), ...q(27, 112), ...q(12, 121));
    poly('#5a9068', ...q(3, 118), ...q(16, 102), ...q(33, 97.6), ...q(18, 109));
    line('#1c3a28', 1, ...q(3, 118), ...q(32, 98));
  }
  // 花：从外到里一层层花瓣，边缘亮、根部暗
  const petal = (a, r, w, h, c, e) => {
    const x = 54 + Math.cos(a) * r,
      y = 56 + Math.sin(a) * r * 0.86;
    oval('#3a0610', x, y + 1.2, w + 1.4, h + 1.2, a + Math.PI / 2);
    oval(e, x, y, w, h, a + Math.PI / 2);
    oval(c, x - Math.cos(a) * 2.2, y - Math.sin(a) * 2 + 0.4, w - 1.6, h - 1.4, a + Math.PI / 2);
  };
  oval('#0e0c10', 54, 57, 41, 37);
  for (let i = 0; i < 5; i++) petal(0.35 + i * 1.2566, 21, 19, 16, '#a00c24', '#d81c38');
  for (let i = 0; i < 5; i++) petal(0.98 + i * 1.2566, 14, 15.5, 12.5, '#b81028', '#ee2c46');
  for (let i = 0; i < 4; i++) petal(0.2 + i * 1.5708, 8.6, 11.5, 9, '#c81830', '#ff4a5e');
  for (let i = 0; i < 3; i++) petal(0.9 + i * 2.0944, 4.4, 8, 6, '#a00c24', '#ff4a5e');
  oval('#6a0818', 54, 55, 5.4, 4.6);
  g.strokeStyle = '#ff4a5e';
  g.lineWidth = 1.3;
  g.beginPath();
  for (let a = 0; a < 11; a += 0.2) g.lineTo(54 + Math.cos(a) * a * 0.44, 55 + Math.sin(a) * a * 0.36);
  g.stroke();
  for (const [x, y] of [
    [32, 40],
    [76, 66],
    [46, 80],
  ]) {
    oval('#ff8a96', x, y, 1.6, 1.2);
    rect('#ffffff', x - 1, y - 1, 1, 1);
  }
  // 锁链斜着缠过去，坠着一把小锁
  const LINK = [
      '.kkkkkkkkk.',
      'kggggggggwk',
      'kgkkkkkkkgk',
      'kgk.....kgk',
      'kdkkkkkkkdk',
      'kddddddddkk',
      '.kkkkkkkkk.',
    ],
    KNOT = ['kkkkkkk', 'kwwggdk', 'kkkkkkk'],
    pal = { k: '#0e0c10', g: '#9a98a2', w: '#f4f2ee', d: '#5c5a66' };
  for (let x = 0; x < POST_W; x++) rect('#0e0c10', x, Math.round(110 + Math.sin((x / POST_W) * Math.PI) * 12), 1, 15);
  for (let i = -1; i < 9; i++) {
    const x = i * 13 + 2,
      y = Math.round(114 + Math.sin(((x + 6) / POST_W) * Math.PI) * 12);
    g.drawImage(sprite(LINK, pal), x, y);
  }
  for (let i = -1; i < 9; i++) {
    const x = i * 13 + 11,
      y = Math.round(116 + Math.sin(((x + 3) / POST_W) * Math.PI) * 12);
    g.drawImage(sprite(KNOT, pal), x, y);
  }
  rect('#0e0c10', 47, 124, 14, 8);
  rect('#9a98a2', 48, 125, 12, 8);
  rect('#f4f2ee', 49, 125, 10, 1);
  rect('#0e0c10', 51, 128, 6, 5);
  rect('#0e0c10', 44, 130, 20, 17);
  rect('#d8a83a', 45, 131, 18, 15);
  rect('#ffe08a', 45, 131, 18, 2);
  oval('#0e0c10', 54, 137, 2.2, 2.2);
  rect('#0e0c10', 53, 137, 2, 5);
  // 撕纸条上的字
  poly('#f4f2ee', 0, 4, 46, 2, 44, 6, 47, 10, 45, 18, 0, 20);
  word('ROSE', 5, 6, 2, '#0e0c10');
  poly('#e02038', 74, 132, 108, 129, 108, 146, 76, 147, 78, 140);
  word('LOUD', 82, 134, 1, '#f4f2ee');
  word('707', 84, 140, 1, '#f4f2ee');
  snapColors(
    g,
    [
      '#0e0c10',
      '#f4f2ee',
      '#2f5a40',
      '#5a9068',
      '#1c3a28',
      '#3a0610',
      '#a00c24',
      '#d81c38',
      '#b81028',
      '#ee2c46',
      '#c81830',
      '#ff4a5e',
      '#6a0818',
      '#ff8a96',
      '#ffffff',
      '#9a98a2',
      '#5c5a66',
      '#d8a83a',
      '#ffe08a',
      '#e02038',
    ],
    true,
  );
}

// 宣言：打字机打在旧纸上，盖着一个钥匙孔的章
function paintManifesto(g) {
  const { poly, oval, line, rect, word } = posterTools(g);
  rect('#e8dcc0', 0, 0, POST_W, POST_H);
  for (let i = 0; i < 240; i++)
    rect(i % 3 ? '#dfd0ae' : '#f2e8d0', (hash(i, 521) * 108) | 0, (hash(i, 522) * 150) | 0, 2 + hash(i, 523) * 5, 1);
  rect('#c8b48a', 0, 74, POST_W, 1);
  rect('#f2e8d0', 0, 75, POST_W, 1);
  rect('#241c20', 7, 7, 94, 34);
  word('CYPHERPUNK', 14, 12, 2, '#f2e8d0');
  word('MANIFESTO', 18, 26, 2, '#ff6a8a');
  word('1993', 47, 45, 1, '#8a3040');
  // 一行行打字
  for (let y = 56, n = 0; y < 130; y += 5, n++) {
    if (n % 6 === 5) continue;
    const end = n % 6 === 4 ? 40 + hash(n, 1) * 30 : 96;
    for (let x = 12, k = 0; x < end; k++) {
      const w = 3 + ((hash(k, n + 530) * 11) | 0);
      if (x + w > 98) break;
      for (let q = 0; q < w; q += 2) rect('#5a4a48', x + q, y + (hash(q + k, n) > 0.7 ? 0 : 1), 1, 2);
      x += w + 2;
    }
  }
  rect('#ff9ab0', 11, 85, 62, 5);
  for (let q = 0; q < 60; q += 2) if (q % 14 < 11) rect('#241c20', 12 + q, 86, 1, 3);
  // 印章
  for (const [r, c] of [
    [15, '#c8283c'],
    [12.6, '#e8dcc0'],
    [11, '#c8283c'],
  ])
    oval(c, 84, 126, r);
  oval('#e8dcc0', 84, 123, 4);
  poly('#e8dcc0', 82.4, 124, 85.6, 124, 88, 133, 80, 133);
  line('#241c20', 1.4, 14, 138, 20, 133, 24, 140, 30, 134, 36, 139, 48, 135);
  snapColors(
    g,
    ['#e8dcc0', '#dfd0ae', '#f2e8d0', '#c8b48a', '#241c20', '#ff6a8a', '#8a3040', '#5a4a48', '#ff9ab0', '#c8283c'],
    true,
  );
}

const POSTERS = [
  { x: 146, z: 75, n: '夕阳下的忍者', s: '说到做到，这就是他的忍道。', paint: paintNinja },
  { x: 166, z: 75, n: 'ROSE', s: '707 号房间的歌。声音开大一点。', paint: paintPunk, song: true },
  { x: 4, z: 40, n: '月下的怪盗', s: '预告函写着：今夜零点，来取走小花最喜欢的罐头。', paint: paintThief },
  { x: 9, z: 74, left: true, n: '密码朋克宣言', s: '', paint: paintManifesto, text: true },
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
    if (p.left) {
      onL(p.x - 1, p.z - 1, 20, 27, '#4a3428');
      blitOnLeft(g, p.small.canvas, p.x, p.z, 18, 25, ox, oy);
      continue;
    }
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
  $('manifesto').hidden = !p.text;
  readManifesto(false);
  $('psong').textContent = base.music ? '关掉音箱' : '放首吵的';
  $('poster').hidden = false;
  clack(0, 0.2);
}
// 全文直接显示原网页，点了才加载，不用自己存一份
function readManifesto(open) {
  $('poster').classList.toggle('reading', open);
  $('mread').textContent = open ? '收起全文' : '展开英文全文';
  $('mpage').textContent = '';
  if (!open) return;
  const f = document.createElement('iframe');
  f.title = '密码朋克宣言英文全文';
  f.setAttribute('sandbox', '');
  f.referrerPolicy = 'no-referrer';
  f.src = 'https://www.activism.net/cypherpunk/manifesto.html';
  $('mpage').append(f);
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
  $('mread').onclick = () => readManifesto(!$('mpage').firstChild);
  addEventListener('keydown', (e) => e.key === 'Escape' && ($('poster').hidden = true));
}

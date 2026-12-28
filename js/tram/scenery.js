// 窗外：天空、远景、中景、近景四层，越近退得越快。每层的东西按编号随机生成，不用存
const SKIES = {
  shibuya: ['#141034', '#1d1848', '#2c2160', '#472c70', '#6b3a7c', '#8f4a80'],
  homes: ['#0f1030', '#161740', '#20204e', '#2c2a5c', '#3c3568', '#50426e'],
  river: ['#0e1234', '#161a46', '#212658', '#303468', '#474476', '#625280'],
  bridge: ['#090c28', '#0e1338', '#151c4a', '#20295c', '#30386e', '#4a4a80'],
  sea: ['#080a22', '#0c1030', '#121840', '#1a2250', '#26305e', '#38406c'],
  tunnel: ['#0a0812', '#0a0812', '#0a0812', '#0a0812', '#0a0812', '#0a0812'],
};
const mixHex = (a, b, k) => {
  const p = (s, i) => parseInt(s.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map((i) => Math.round(p(a, i) * (1 - k) + p(b, i) * k)).join()})`;
};
const GROUND = {
  shibuya: '#1c1838',
  homes: '#1a1a34',
  river: '#141a3c',
  bridge: '#0b1030',
  sea: '#090d28',
  tunnel: '#0a0812',
};
const drawHead = (g, o, x, y, flip, s = 1, back = false) =>
  g.drawImage(humanSprite(o, 'stand', back, flip, false), 0, 0, 17, 21, x, y, 17 * s, 21 * s);

// 远近层里第 i 个东西正对窗口时，车开到哪了
const passAt = (u, w, p) => Math.max(0, (u - w / 2) / p);

function tower(f, x, y, b, tall, c, e, s, on, warm = 0.5) {
  f(c, x, y - tall, b, tall);
  f(e, x, y - tall, b, 1);
  f(e, x, y - tall, 1, tall);
  for (let v = y - tall + 4; v < y - 3; v += 5)
    for (let u = 3; u < b - 2; u += 4)
      if (hash(u + s * 31, v - y) > (on ? 0.5 : 0.96))
        f(hash(v - y, u + s) > 1 - warm * 0.5 ? '#9fdcff' : '#ffd08a', x + u, v, 2, 3);
}
// 竖着的霓虹招牌
const SIGNS2 = [
  ['ラーメン', '#ff4f6a'],
  ['カラオケ', '#3fe0ff'],
  ['ホテル', '#ff9ad0'],
  ['スシ', '#ffd23f'],
  ['タコヤキ', '#ff9a3f'],
  ['ゲーム', '#4dffb8'],
  ['コーヒー', '#ffb84a'],
  ['ビール', '#a46bff'],
];
function neonSign(g, f, n, x, y, on, t) {
  const [s, c0] = SIGNS2[n % 8],
    c = on && !(Math.sin(t * 1.1 + n * 2) > 0.96 && Math.sin(t * 37) > 0) ? c0 : '#35305c',
    H = s.length * 9 + 4;
  f('#0e0b22', x, y, 11, H);
  f(c, x, y, 11, 1);
  f(c, x, y + H - 1, 11, 1);
  g.fillStyle = c;
  [...s].forEach((ch, k) => {
    for (let i = 0; i < 49; i++)
      if (KANA[ch]?.[i] === '#') g.fillRect(x + 2 + (i % 7), y + 3 + k * 9 + ((i / 7) | 0), 1, 1);
  });
  if (c === c0) {
    g.globalCompositeOperation = 'lighter';
    light(g, x + 5, y + H / 2, 24, c0, 0.3);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
}
function tokyoTower(f, x, y, H, t) {
  for (let v = 0; v < H; v++) {
    const k = v / H,
      w = k < 0.22 ? 0 : ((k - 0.22) / 0.78) ** 1.9 * H * 0.17,
      c = v % 9 < 5 ? '#ff7a3a' : '#ffb27a';
    f(c, x - w, y - H + v, 1.4, 1);
    f(c, x + w, y - H + v, 1.4, 1);
    if (v % 6 === 0) f('#ff8f4f', x - w, y - H + v, w * 2, 1);
    else if (w > 2) (f('rgba(255,120,60,.35)', x - w, y - H + v, w * 2, 1), 0);
  }
  f('#fff0c8', x - H * 0.05, y - H * 0.42, H * 0.1 + 1, 3);
  f('#fff0c8', x - 2, y - H * 0.7, 5, 2);
  if (t % 2 < 1) f('#ff3b4e', x, y - H - 1, 1, 2);
}
function skytree(f, x, y, H, t) {
  for (let v = 0; v < H; v++) {
    const k = v / H,
      w = k < 0.2 ? 0.5 : 1 + k * 3.4;
    f((v + Math.floor(t * 6)) % 14 < 2 ? '#d8c8ff' : '#6f7fd0', x - w, y - H + v, w * 2, 1);
  }
  f('#cfd8ff', x - 5, y - H * 0.72, 10, 4);
  f('#cfd8ff', x - 4, y - H * 0.6, 8, 3);
}
function ferris(g, f, x, y, r, t) {
  f('#8a92b8', x - r * 0.5, y - 1, r, 1);
  for (let i = 0; i < r; i++)
    (f('#5a628c', x - i * 0.45, y - r + i, 1, 1), f('#5a628c', x + i * 0.45, y - r + i, 1, 1));
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * 6.283;
    f(
      ['#ff5f9a', '#ffd23f', '#5fe0c0', '#6fa8ff'][Math.floor(i / 6 + t * 1.5) & 3],
      x + Math.cos(a) * r,
      y - r - 3 + Math.sin(a) * r,
      2,
      2,
    );
    if (i % 6 === 0)
      for (let q = 2; q < r; q += 3) f('#6a78c8', x + Math.cos(a) * q, y - r - 3 + Math.sin(a) * q, 1, 1);
    if (i % 4 === 0) f('#fff0c8', x + Math.cos(a + t * 0.03) * r - 1, y - r - 3 + Math.sin(a + t * 0.03) * r, 2, 2);
  }
}

// ---------- 别人家的窗 ----------
// 每扇窗里都有一点小生活，27x22
function homeLife(g, x, y, n, t) {
  const W = 27,
    H = 22,
    k = Math.floor(hash(n, 401) * 12),
    warm = ['#ffd890', '#ffc878', '#ffe2a8', '#f8c890'][n & 3],
    f = art(g);
  g.save();
  g.beginPath();
  g.rect(x, y, W, H);
  g.clip();
  f(warm, x, y, W, H);
  f('rgba(180,90,60,.22)', x, y + H - 7, W, 7);
  const o = 'c' + (Math.floor(hash(n, 402) * 8) % 8),
    o2 = 'c' + (Math.floor(hash(n, 403) * 8) % 8),
    bob = Math.round(Math.sin(t * 2 + n));
  if (k === 0) {
    // 做饭
    f('#8a5a3a', x, y + 17, W, 5);
    drawHead(g, o, x + 3, y + 1 + (bob > 0 ? 1 : 0), false);
    f('#4a4658', x + 18, y + 14, 8, 4);
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.6 + i / 5) % 1;
      f(`rgba(255,255,255,${0.7 * (1 - p)})`, x + 21 + Math.sin(p * 6 + i) * 2, y + 13 - p * 11, 2, 2);
    }
  } else if (k === 1) {
    // 窗台上的猫
    const c = catSprite(t % 9 < 6 ? 'sit' : 'loaf', n & 1, t % 3.7 < 0.15, strayCoat(n % 12));
    g.drawImage(c, x + 13 - (c.width >> 1), y + H - c.height);
  } else if (k === 2) {
    // 关了灯看电视
    f(['#3a5a9a', '#4a78b8', '#6a4a9a'][Math.floor(t * 3 + n) % 3], x, y, W, H);
    f('#1a1c34', x + 15, y + 6, 11, 9);
    f(['#bfe8ff', '#ffe0b0', '#d8b8ff'][Math.floor(t * 3 + n) % 3], x + 16, y + 7, 9, 7);
    drawHead(g, o, x - 3, y + 6, false, 1, true);
  } else if (k === 3) {
    // 写作业
    drawHead(g, o, x + 2, y + 4, false);
    f('#7a4a30', x, y + 18, W, 4);
    f('#ffffff', x + 14, y + 16, 7, 2);
    f('#5fb88a', x + 22, y + 9, 3, 2);
    f('#5fb88a', x + 23, y + 11, 1, 7);
    f('#fff8d0', x + 20, y + 11, 5, 3);
  } else if (k === 4) {
    // 两个人吃饭
    drawHead(g, o, x - 3, y + 3, false);
    drawHead(g, o2, x + 13, y + 3, true);
    f('#8a5a3a', x + 4, y + 18, 19, 4);
    f('#ffffff', x + 9, y + 16, 4, 2);
    f('#e8604a', x + 15, y + 16, 4, 2);
  } else if (k === 5) {
    // 弹琴
    drawHead(g, o, x + 1, y + 3 + (Math.sin(t * 5 + n) > 0 ? 1 : 0), false);
    f('#2a2034', x + 15, y + 8, 12, 14);
    f('#ffffff', x + 13, y + 15, 6, 2);
    const p = (t * 0.5 + n * 0.3) % 1;
    g.globalAlpha = 1 - p;
    g.drawImage(EMOTE.note, x + 17 + Math.sin(p * 5) * 2, y + 8 - p * 9);
    g.globalAlpha = 1;
  } else if (k === 6) {
    // 托着脸看雨
    drawHead(g, o, x + 5, y + 5, n & 1);
    f('#a86f42', x, y + 19, W, 3);
    f('#ffffff', x + 21, y + 15, 3, 4);
  } else if (k === 7) {
    // 小孩在跳
    const j = Math.abs(Math.sin(t * 4 + n)) * 7;
    drawHead(g, o, x + 5, y + 9 - j, Math.sin(t * 2) > 0);
  } else if (k === 8) {
    // 浴室的磨砂玻璃
    f('#ffe8c0', x, y, W, H);
    f('rgba(180,120,100,.35)', x + 9 + bob, y + 7, 8, 8);
    f('rgba(180,120,100,.35)', x + 7 + bob, y + 14, 12, 8);
    for (let i = 0; i < 9; i++) f('rgba(255,255,255,.4)', x + i * 3, y, 1, H);
  } else if (k === 9) {
    // 没人，灯留着
    f('#7a4a30', x + 3, y + 16, 21, 2);
    f('#e8604a', x + 6, y + 12, 3, 4);
    f('#4f8a4a', x + 18, y + 8, 5, 5);
    f('#d9705f', x + 19, y + 13, 3, 3);
    f('#fff8d8', x + 11, y, 5, 4);
  } else if (k === 10) {
    // 打游戏
    f('#4a3f88', x, y, W, H);
    f(NEON[Math.floor(t * 4 + n) % 6], x + 17, y + 7, 9, 8);
    drawHead(g, o, x + 1, y + 5, false);
  } else {
    // 拉上了窗帘，只有影子
    f('#f0c890', x, y, W, H);
    for (let i = 0; i < 9; i++) f('rgba(170,90,50,.18)', x + i * 3, y, 1, H);
    const p = Math.sin(t * 0.4 + n) * 8;
    f('rgba(120,60,50,.4)', x + 9 + p, y + 5, 8, 8);
    f('rgba(120,60,50,.4)', x + 7 + p, y + 13, 12, 9);
  }
  g.restore();
  f('#3a2a3c', x - 1, y - 1, W + 2, 1);
  f('#5a4458', x - 2, y + H, W + 4, 2);
  f('#3a2a3c', x - 1, y, 1, H);
  f('#3a2a3c', x + W, y, 1, H);
  if (k !== 1 && k !== 8) f('#3a2a3c', x + 13, y, 1, H);
}
function house(g, f, i, x, h, t) {
  const w = 86 + Math.floor(hash(i, 411) * 22),
    rows = (h > 190 ? 2 : 1) + (hash(i, 412) > 0.3 ? 1 : 0), // 窗子高，就看得见更多层
    c = ['#3a3456', '#43364e', '#2f3a54', '#4a3c48', '#363050'][Math.floor(hash(i, 413) * 5)],
    e = ['#544c78', '#5f4c68', '#465474', '#66545f', '#504870'][Math.floor(hash(i, 413) * 5)],
    base = h + 6,
    H = Math.min(h * 0.86, 20 + rows * 40),
    top = base - H;
  f(c, x, top, w, H);
  for (let v = top + 4; v < base; v += 4) f('rgba(255,255,255,.035)', x, v, w, 1);
  f(e, x, top, 2, H);
  // 瓦屋顶
  const roof = ['#2a2f52', '#4a2f3c', '#26384a'][i % 3 < 0 ? 0 : Math.abs(i) % 3];
  for (let q = 0; q < 14; q++)
    f(q % 4 === 3 ? 'rgba(10,8,30,.6)' : roof, x - 6 + q * 0.7 - 1, top - q, w + 12 - q * 1.4, 1);
  f(e, x - 7, top, w + 14, 2);
  f(e, x + 4, top - 14, w - 8, 1);
  const cols = 2,
    gap = (w - cols * 27) / 3;
  for (let r = 0; r < rows; r++)
    for (let q = 0; q < cols; q++) {
      const n = i * 7 + r * 3 + q,
        X = Math.round(x + gap + q * (27 + gap)),
        Y = Math.round(top + 10 + r * 40);
      if (hash(n, 414) > 0.24) homeLife(g, X, Y, n, t);
      else {
        f('#181630', X, Y, 27, 22);
        f('#2c2a50', X + 2, Y + 2, 10, 18);
        f('#3a2a3c', X + 13, Y, 1, 22);
      }
      // 阳台上晾着的衣服
      if (r < rows - 1 && hash(n, 415) > 0.55) {
        f('#7a7898', X - 3, Y + 26, 34, 1);
        for (let s = 0; s < 4; s++)
          f(
            ['#e8e4f0', '#7fa8d0', '#e88a9a', '#ffd88a'][(s + n) & 3],
            X + s * 8,
            Y + 27,
            5,
            7 + (s & 1) * 2 + Math.round(Math.sin(t * 3 + s) * 0.6),
          );
      }
    }
  // 空调外机、信箱
  f('#a8a8c0', x + w - 13, base - 26, 11, 9);
  f('#6a6a88', x + w - 11, base - 24, 6, 6);
  return w;
}
// 道口：警报灯、栏杆、等着的人和自行车
function railCross(g, f, x, h, t) {
  const y = h - 4,
    on = Math.floor(t * 3.6) & 1;
  // 栏杆后面那条往远处去的小路，两排路灯
  const hz = Math.round(h * 0.6);
  for (let v = hz; v < h; v++) {
    const k = (v - hz) / (h - hz);
    f(`rgb(${44 + k * 26},${42 + k * 24},${76 + k * 26})`, x - 5 - k * 62, v, 10 + k * 124, 1);
    if (v % 9 < 4) f('#8a88b0', x - 0.5 - k * 2, v, 1 + k * 3, 1);
  }
  for (const k of [0.06, 0.2, 0.46])
    for (const d of [-1, 1]) {
      const X = x + d * (9 + k * 78),
        Y = hz + k * (h - hz),
        T = 14 + k * 76;
      f('#5a5880', X, Y - T, 1 + k * 2, T);
      f('#fff0c0', X - 2 - k * 3 * d, Y - T, 4 + k * 5, 2 + k * 2);
      g.globalCompositeOperation = 'lighter';
      light(g, X, Y - T, Math.round(12 + k * 40), '#ffd890', 0.5);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
  f('#4a4868', x - 70, y - 26, 140, 40);
  for (let i = 0; i < 9; i++) f('#64628a', x - 66 + i * 16, y - 14, 9, 2);
  for (const d of [-1, 1]) {
    const X = x + d * 58;
    f('#e8c03a', X, y - 78, 3, 82);
    for (let v = 0; v < 82; v += 12) f('#22202e', X, y - 78 + v, 3, 6);
    for (let i = -9; i <= 9; i++)
      (f(Math.abs(i) % 5 < 3 ? '#ffd23f' : '#22202e', X + 1 + i, y - 84 + i * 0.6, 2, 2),
        f(Math.abs(i) % 5 < 3 ? '#ffd23f' : '#22202e', X + 1 + i, y - 84 - i * 0.6, 2, 2));
    f('#16141f', X - 9, y - 70, 21, 9);
    f(on ? '#ff2f3e' : '#4a141c', X - 7, y - 68, 5, 5);
    f(on ? '#4a141c' : '#ff2f3e', X + 5, y - 68, 5, 5);
    g.globalCompositeOperation = 'lighter';
    light(g, X + (on ? -4 : 8), y - 66, 26, '#ff2f3e', 0.6);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  // 等着的人
  person2(g, 'c2', x - 30, y - 2, 1, false, true);
  person2(g, 'c5', x + 4, y - 2, 6, true, true);
  f('#d8dcec', x + 21, y - 8, 1, 1);
  for (const a of [22, 38])
    for (let i = 0; i < 26; i++) f('#c8d0e8', x + a + Math.cos(i * 0.242) * 6, y - 6 + Math.sin(i * 0.242) * 6, 1, 1);
  for (let i = 0; i < 12; i++) f('#5fc9a0', x + 22 + i, y - 7 - i * 0.6, 2, 1);
  for (let i = 0; i < 10; i++) f('#5fc9a0', x + 28 + i, y - 7 - i * 0.7, 2, 1);
  // 放下来的栏杆在最前面
  for (let i = 0; i < 116; i++) f(((i / 10) | 0) & 1 ? '#ffd23f' : '#22202e', x - 58 + i, y - 22, 1, 3);
}
// 站着的人，2 倍大
function person2(g, o, x, y, u, flip, still, ph = 0, s = 2, back = false) {
  const fr = still ? 'stand' : ['a', 'stand', 'b', 'stand'][Math.floor(ph) % 4],
    im = humanSprite(o, fr, back, flip, false),
    top = Math.round(y - im.height * s);
  g.drawImage(im, 0, 0, im.width, im.height, Math.round(x - 8 * s), top, im.width * s, im.height * s);
  if (u !== undefined && u !== null && u >= 0 && st.rain > 0.04) {
    const d = flip ? -1 : 1;
    g.fillStyle = '#d8dcec';
    g.fillRect(x + 6 * s * d, top - 5 * s, s, 20 * s);
    drawBrolly(g, Math.round(x + 2 * s * d), top - 8 * s, 12 * s, BROLLY[u]);
  }
}
// 擦身而过的另一辆电车
function otherTrain(g, f, x, y, len, c, t) {
  f(c, x, y - 40, len, 40);
  f('#e8ecf4', x, y - 40, len, 4);
  f('#e8ecf4', x, y - 12, len, 3);
  f('#1a1830', x, y - 1, len, 4);
  for (let u = 6, i = 0; u < len - 26; u += 34, i++) {
    f('#fff0c0', x + u, y - 34, 27, 19);
    f('#ffe0a0', x + u, y - 20, 27, 5);
    if (hash(i, 421) > 0.25) drawHead(g, 'c' + (i % 8), x + u + 4, y - 31, i & 1);
    f('#8a90a8', x + u + 13, y - 34, 1, 19);
  }
}

// ---------- 一整幅窗外 ----------
function drawView(g, w, h, D, t, rain) {
  const f = art(g),
    [A, Bm, mk] = mixAt(D),
    hy = Math.round(h * 0.6),
    dim = !lit('w'),
    now = legAt(D).id;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 12; i++) {
    const a = Math.floor(i / 2);
    f(mixHex(SKIES[A][a], SKIES[Bm][a], mk), 0, Math.floor((i * hy) / 12), w, Math.ceil(hy / 12) + 1);
  }
  // 云底被城市照亮的地方，慢慢移动
  g.fillStyle = 'rgba(255,190,220,.05)';
  for (let i = 0; i < 14; i++) {
    const x = mod(hash(i, 431) * 900 - D * 0.02 - t * 1.5, 900) - 160;
    g.fillRect(x, hash(i, 432) * hy * 0.5, 60 + hash(i, 433) * 110, 3 + hash(i, 434) * 5);
  }
  // 远景
  const layer = (p, step, fn) => {
    const a = Math.floor((D * p - 140) / step),
      b = Math.ceil((D * p + w + 20) / step);
    for (let i = a; i <= b; i++) {
      const u = i * step,
        c = legAt(passAt(u, w, p)).id;
      fn(i, Math.round(u - D * p), c);
    }
  };
  layer(0.09, 19, (i, x, c) => {
    const k = { shibuya: 0.62, homes: 0.2, river: 0.36, bridge: 0.17, sea: 0.03 }[c];
    if (!k) return;
    const tall = hy * k * (0.45 + hash(i, 441) * 0.9);
    tower(
      f,
      x,
      hy,
      20 + ((hash(i, 442) * 7) | 0),
      Math.min(hy - 6, tall | 0),
      i & 1 ? '#1f1c48' : '#262254',
      '#34306c',
      i,
      !(dim && c === 'shibuya'),
    );
  });
  // 地标：开到 at 的时候正好在窗子中间
  for (const l of tram.plan) {
    const put = (at, p, fn) => {
      const x = Math.round(w / 2 + (l.a + at - D) * p);
      if (x > -160 && x < w + 160) fn(x);
    };
    if (l.id === 'bridge') {
      put(2400, 0.085, (x) => tokyoTower(f, x, hy, Math.min(hy * 0.62, 96), t));
      put(5200, 0.085, (x) => skytree(f, x, hy, Math.min(hy * 0.6, 92), t));
      put(7600, 0.1, (x) => ferris(g, f, x, hy, Math.min(36, hy * 0.26), t));
    } else if (l.id === 'homes') put(1500, 0.085, (x) => tokyoTower(f, x, hy, Math.min(hy * 0.5, 70), t));
  }
  // 中景
  layer(0.34, 58, (i, x, c) => {
    if (c === 'shibuya') {
      const b = 50 + ((hash(i, 451) * 18) | 0),
        tall = Math.round(hy * (0.45 + hash(i, 452) * 0.42));
      tower(f, x, hy + 8, b, tall, i & 1 ? '#1a1640' : '#241d50', '#3c3270', i * 3, !dim, 0.8);
      f(dim ? '#24224a' : '#fff0c8', x + 1, hy - 1, b - 2, 9);
      for (let u = 3; u < b - 4; u += 5)
        f(dim ? '#1c1a3c' : ['#ff7a5f', '#ffd23f', '#5fc9a0', '#6ab0ff'][(u + i) & 3], x + u, hy + 2, 4, 6);
      neonSign(g, f, Math.abs(i), hash(i, 453) > 0.5 ? x + 2 : x + b - 13, hy + 8 - tall + 7, !dim, t);
    } else if (c === 'homes') {
      const b = 52,
        tall = Math.round(hy * (0.24 + hash(i, 454) * 0.3));
      f('#262448', x, hy - tall, b, tall + 20);
      f('#3c3a68', x, hy - tall, b, 1);
      for (let v = hy - tall + 5; v < hy + 14; v += 11)
        for (let u = 4; u < b - 8; u += 12) {
          f(
            hash(i * 5 + u, v - hy) > 0.45
              ? ['#ffd08a', '#ffe6b0', '#ffb870'][(u + i) % 3 < 0 ? 0 : Math.abs(u + i) % 3]
              : '#1a1836',
            x + u,
            v,
            7,
            6,
          );
          f('#4a4878', x + u - 1, v + 6, 9, 1);
        }
    } else if (c === 'river') {
      // 对岸：石墙、树、坡上的楼
      const tall = Math.round(hy * (0.22 + hash(i, 455) * 0.3));
      tower(f, x + 4, hy - 16, 48, tall, '#201f4a', '#38366c', i * 5, true);
      for (let q = 0; q < 5; q++) {
        const r = 7 + hash(i, q + 460) * 6;
        for (let v = -r; v < r; v++)
          f(
            v < -2 ? '#2c5a50' : '#1c4040',
            x + q * 13 - Math.sqrt(r * r - v * v),
            hy - 14 + v * 0.8,
            Math.sqrt(r * r - v * v) * 2,
            1,
          );
      }
      f('#44425e', x, hy - 9, 58, 10);
      for (let q = 0; q < 8; q++) f('#585678', x + ((q * 15) % 56), hy - 8 + (q % 3) * 3, 9, 2);
    }
  });
  // 地面或水面，然后把上面的东西倒映下来
  f(mixHex(GROUND[A], GROUND[Bm], mk), 0, hy, w, h - hy);
  f('rgba(140,140,200,.35)', 0, hy, w, 1);
  const wet = { shibuya: 0.34, homes: 0.1, river: 0.6, bridge: 0.66, sea: 0.6, tunnel: 0 };
  const amp = wet[A] * (1 - mk) + wet[Bm] * mk;
  if (amp > 0.12) {
    g.globalCompositeOperation = 'lighter';
    const n = Math.min(h - hy, hy);
    for (let y = 0; y < n; y++) {
      g.globalAlpha = amp * (1 - y / n) ** 1.2;
      g.drawImage(
        g.canvas,
        0,
        hy - 1 - Math.floor(y * 0.85),
        w,
        1,
        Math.round(Math.sin(y * 0.55 + t * 2.6) * (1 + y * 0.035)),
        hy + y,
        w,
        1,
      );
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  drawLow(g, f, w, h, hy, D, t, rain, layer, dim);
  if (now === 'tunnel' || A === 'tunnel' || Bm === 'tunnel') drawBore(g, f, w, h, D, t);
  weather2(g, w, h, t, rain, D);
  if (storm.light > 0.02) f(`rgba(205,215,255,${storm.light * 0.35})`, 0, 0, w, hy);
}
// 脚下和近处
function drawLow(g, f, w, h, hy, D, t, rain, layer, dim) {
  // 高架下面的马路：车灯、伞
  layer(0.5, 34, (i, x, c) => {
    if (c === 'shibuya') {
      const y = hy + 12 + hash(i, 471) * (h - hy) * 0.3,
        way = i & 1 ? 1 : -1,
        X = x + mod(t * 16 * way + hash(i, 472) * 60, 60) - 30;
      f(['#e8edf6', '#f4c03f', '#c83a4a', '#3a4a78'][Math.abs(i) & 3], X, y, 17, 5);
      f('#20203c', X + 4, y - 2, 9, 3);
      f('#fff4c8', way > 0 ? X + 17 : X - 3, y + 1, 3, 2);
      f('#ff3b4e', way > 0 ? X - 1 : X + 17, y + 1, 1, 2);
    } else if ((c === 'bridge' || c === 'sea') && hash(i, 473) > 0.93) {
      // 屋形船，挂着红灯笼
      const y = hy + 10 + hash(i, 474) * (h - hy) * 0.28 + Math.round(Math.sin(t + i));
      f('#2a1c30', x, y, 42, 5);
      f('#4a2c34', x + 3, y - 8, 36, 8);
      f('#ffd890', x + 4, y - 6, 34, 4);
      f('#1c1428', x + 1, y - 10, 40, 2);
      for (let q = 0; q < 7; q++) f('#ff4f3a', x + 4 + q * 5.4, y - 8, 3, 3);
      for (let q = 0; q < 9; q++)
        f(
          q & 1 ? 'rgba(255,90,60,.4)' : 'rgba(255,216,140,.35)',
          x + 4 + Math.sin(t * 2 + q) * 2,
          y + 6 + q * 2,
          34 - q * 3,
          1,
        );
    }
  });
  for (const l of tram.plan) {
    const put = (at, p, wide, fn) => {
      const x = Math.round(w / 2 + (l.a + at - D) * p);
      if (x > -wide && x < w + wide) fn(x);
    };
    if (l.id === 'sea')
      put(l.len + 1000, 0.34, 270, (x) => {
        // 灯塔，光一圈一圈扫过海面
        f('#2a3050', x - 22, hy - 3, 50, 5);
        f('#d8dcec', x, hy - 44, 8, 42);
        f('#aab0cc', x + 5, hy - 44, 3, 42);
        for (const v of [12, 28]) f('#e8404f', x, hy - 44 + v, 8, 8);
        f('#3a4060', x - 2, hy - 46, 12, 2);
        const a = Math.max(0, Math.sin(t * 0.9)),
          s = Math.cos(t * 0.45) * 260;
        f(`rgba(255,248,210,${0.35 + a * 0.65})`, x + 1, hy - 53, 6, 7);
        f('#e8404f', x - 1, hy - 56, 10, 3);
        g.globalCompositeOperation = 'lighter';
        light(g, x + 4, hy - 49, 60, '#fff0b0', 0.2 + a * 0.6);
        const beam2 = g.createLinearGradient(x + 4, 0, x + s, 0);
        beam2.addColorStop(0, 'rgba(255,244,200,.34)');
        beam2.addColorStop(1, 'rgba(255,244,200,0)');
        g.globalAlpha = 1;
        g.fillStyle = beam2;
        g.beginPath();
        g.moveTo(x + 4, hy - 50);
        g.lineTo(x + s, hy - 82);
        g.lineTo(x + s, hy - 8);
        g.fill();
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      });
    else if (l.id === 'shibuya') {
      // 路口和那块大屏幕：从高架上往下看
      put(1500, 0.34, 170, (x) => {
        const b = Math.min(110, h * 0.5),
          H = b * 0.72;
        drawScreen(st.t);
        f('#181338', x - b / 2 - 5, hy - H - 30, b + 10, H + 36);
        f('#0c0a1c', x - b / 2 - 1, hy - H - 19, b + 2, H + 2);
        g.drawImage(
          screen.canvas,
          0,
          0,
          SCR.w,
          SCR.h,
          Math.round(x - b / 2),
          Math.round(hy - H - 18),
          Math.round(b),
          Math.round(H),
        );
        const word = pixText('SHIBUYA', 9, lit('n') ? '#ffffff' : '#34345c');
        g.drawImage(word, x - word.width / 2, hy - H - 31);
        // 斑马线和伞
        f('#26224a', x - 150, hy + 7, 300, h * 0.24);
        for (let i = 0; i < 17; i++) f('#aaa6cc', x - 136 + i * 16, hy + 10 + h * 0.06, 9, h * 0.1);
        for (let i = 0; i < 46; i++) {
          const u = mod(hash(i, 481) * 250 + t * (5 + hash(i, 482) * 6) * (i & 1 ? 1 : -1), 260) - 130,
            v = hy + 9 + hash(i, 483) * h * 0.19;
          if (rain > 0.03) {
            f(BROLLY[i & 7], x + u, v, 9, 3);
            f(BROLLY[i & 7], x + u + 2, v - 1, 5, 1);
          } else f(['#2a1c33', '#6b4030', '#d8a860'][i % 3], x + u + 2, v, 4, 3);
          f(['#5a7ac8', '#c84f6a', '#e8e4f0', '#3a3f58'][i & 3], x + u + 3, v + 3, 3, 4);
        }
      });
    } else if (l.id === 'river') {
      // 圣桥：白色大拱
      put(3300, 0.34, 260, (x) => {
        const R0 = 118;
        f('#c8c8dc', x - 210, hy - 58, 420, 9);
        f('#e8e8f4', x - 210, hy - 59, 420, 2);
        for (let i = -R0; i <= R0; i++) {
          const y = Math.sqrt(1 - (i / R0) ** 2) * 46;
          f('#b4b4cc', x + i, hy - 49, 1, 46 - y + 3 - 0);
          f('#e8e8f4', x + i, hy - y - 2, 1, 3);
        }
        f('#a4a4c0', x - 210, hy - 49, 92, 60);
        f('#a4a4c0', x + R0, hy - 49, 92, 60);
        for (let i = -4; i < 5; i++) {
          f('#6a6888', x + i * 46, hy - 74, 2, 16);
          f('#fff0c0', x + i * 46 - 2, hy - 77, 6, 4);
        }
        for (let i = 0; i < 6; i++)
          f(['#e8edf6', '#f4c03f', '#c83a4a'][i % 3], x - 200 + mod(t * 22 + i * 71, 400), hy - 64, 14, 5);
      });
      // 另一辆电车从桥下交错开过
      put(3300, 0.34, 900, (x) => {
        const d = l.a + 3300 - D;
        otherTrain(g, f, x - 260 + d * 0.5, hy + 36, 330, '#ff8a2f', t);
      });
    }
  }
  // 贴着轨道的近景
  layer(1, 122, (i, x, c) => {
    if (c === 'homes') {
      const l = tram.plan.find((q) => q.id === 'homes' && i * 122 > q.a - 900 && i * 122 < q.b + 900),
        gone = l && Math.abs(i * 122 - w / 2 + 61 - l.a - CROSS_AT) < 150;
      if (!gone) house(g, f, i, x + 6, h, t);
    } else if (c === 'river') {
      // 河边的栏杆和灌木
      f('#3a4468', x, h - 15, 122, 2);
      for (let q = 0; q < 122; q += 11) f('#3a4468', x + q, h - 15, 1, 15);
      if (hash(i, 491) > 0.4)
        for (let q = 0; q < 6; q++) {
          const r = 8 + hash(i, 492 + q) * 7;
          for (let v = -r; v < 5; v++)
            f(
              v < -r * 0.4 ? '#2f5f52' : '#1b3d3e',
              x + 20 + q * 10 - Math.sqrt(r * r - v * v),
              h - 4 + v,
              Math.sqrt(Math.max(0, r * r - v * v)) * 2,
              1,
            );
        }
    } else if (c === 'shibuya') {
      f('#4a4670', x, h - 13, 123, 14);
      f('#6a6594', x, h - 13, 123, 2);
      for (let q = 0; q < 122; q += 24) f('#3a3660', x + q, h - 11, 1, 12);
    } else if (c === 'sea') {
      for (let q = 0; q < 122; q += 5)
        f(q % 2 ? '#22304a' : '#1a2540', x + q, h - 5 - hash(i, q) * 8 - Math.sin(t * 2 + q * 0.3 + i) * 1.5, 2, 16);
    }
  });
  for (const l of tram.plan)
    if (l.id === 'homes') {
      const x = Math.round(w / 2 + l.a + CROSS_AT - D);
      if (x > -110 && x < w + 110) railCross(g, f, x, h, t);
    }
  bridgeWorks(g, f, w, h, hy, D, t);
  // 站台
  for (const l of tram.plan) if (l.id !== 'tunnel' && l.id !== 'bridge') stationAt(g, f, w / 2 + l.b - D, w, h, l, t);
  // 一闪而过的电线杆，还有两根起伏的电线
  const lid = legAt(D).id;
  if (lid === 'homes' || lid === 'shibuya') {
    const S = 420,
      p = 1.35;
    g.fillStyle = '#12102a';
    for (let x = 0; x < w; x += 1) {
      const u = mod(x + D * p, S) / S,
        q = Math.round(h * 0.1 + 4 * u * (1 - u) * h * 0.09);
      g.fillRect(x, q, 1, 1);
      g.fillRect(x, q + 9, 1, 1);
    }
    const x = Math.round(S - mod(D * p, S));
    for (let X = x - S; X < w + 20; X += S) {
      f('#1c1a34', X - 2, 0, 5, h);
      f('#3a3660', X - 2, 0, 1, h);
      f('#1c1a34', X - 14, h * 0.1 - 2, 29, 3);
      f('#8a90b0', X - 12, h * 0.1 - 5, 3, 3);
      f('#8a90b0', X + 10, h * 0.1 - 5, 3, 3);
    }
  }
}
// 彩虹桥：白色主塔、主缆、一根根吊索从窗前扫过
function bridgeWorks(g, f, w, h, hy, D, t) {
  for (const l of tram.plan) {
    if (l.id !== 'bridge') continue;
    const a = l.a + 1500,
      b = l.b - 900,
      SPAN = 2300;
    if (D + w < a || D - w > b) continue;
    // 护栏
    for (let x = 0; x < w; x++) {
      const u = D + x - w / 2;
      if (u < a || u > b) continue;
      const k = mod(u - a, SPAN) / SPAN,
        q = Math.round(h * 0.86 - (2 * k - 1) ** 2 * h * 1.05);
      if (q > -8) {
        f('#cfd6ee', x, q, 1, 4);
        f('#8c96bc', x, q + 4, 1, 2);
        // 缆上的灯，会变颜色
        if (Math.floor(u) % 46 === 0) f(['#7fffd0', '#ffffff', '#ff9ad0'][Math.floor(t / 8) % 3], x - 1, q - 3, 3, 3);
      }
      if (Math.floor(u) % 58 < 2) f('rgba(190,200,235,.6)', x, Math.max(0, q + 5), 1, h);
      f('#aab2d0', x, h - 12, 1, 3);
      f('#5a6288', x, h - 9, 1, 9);
      if (Math.floor(u) % 29 === 0) f('#aab2d0', x, h - 12, 2, 12);
    }
    for (let n = 0; a + n * SPAN < b; n++) {
      const x = Math.round(w / 2 + a + n * SPAN - D);
      if (x < -60 || x > w + 60) continue;
      f('#e8ecfa', x - 17, 0, 34, h);
      f('#b8c0dc', x + 7, 0, 10, h);
      f('#ffffff', x - 17, 0, 3, h);
      for (let y = 8; y < h; y += 26) f('#c8d0e8', x - 17, y, 34, 1);
      g.globalCompositeOperation = 'lighter';
      light(g, x, h * 0.5, 90, ['#7fffd0', '#ffffff', '#ff9ad0'][Math.floor(t / 8) % 3], 0.3);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
  }
}
// 途中的小站：站台、柱子、站名牌、等车的人
function stationAt(g, f, x0, w, h, l, t) {
  const W = 940,
    x = Math.round(x0 - W / 2);
  if (x > w || x + W < 0) return;
  const next = tram.plan[tram.plan.indexOf(l) + 1] || LINE[4],
    name = l.id === 'sea' ? '海边' : next.n,
    y = h - 24;
  // 站台后面的矮墙和雨棚
  f('#8a7a68', x, y - 22, W, 22);
  f('#a8967e', x, y - 22, W, 2);
  for (let u = 0; u < W; u += 12) f('#74664f', x + u, y - 20, 1, 20);
  f('#5a5470', x, 0, W, 12);
  f('#7a7494', x, 11, W, 2);
  for (let u = 40; u < W; u += 130) {
    f('#6a4a3a', x + u, 12, 5, y - 12);
    f('#8a6448', x + u, 12, 1, y - 12);
    f('#fff2c8', x + u + 50, 13, 30, 3);
    g.globalCompositeOperation = 'lighter';
    light(g, x + u + 65, 20, 70, '#ffd890', 0.35);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  f('#b0a898', x, y, W, 26);
  f('#d0c8b4', x, y, W, 2);
  f('#ffd23f', x, y + 12, W, 4);
  for (let u = 0; u < W; u += 8) f('#c89a20', x + u, y + 13, 3, 2);
  // 站名牌
  for (const u of [250, 560]) {
    f('#4a4460', x + u + 8, y - 60, 3, 60);
    f('#4a4460', x + u + 88, y - 60, 3, 60);
    f('#fffaf0', x + u, y - 66, 100, 32);
    f('#e8823a', x + u, y - 44, 100, 5);
    const c = pixText(name, 17, '#2a2438');
    g.drawImage(c, Math.round(x + u + 50 - c.width / 2), y - 65);
    paw((a, b, ww, hh, col) => f(col, x + u + 45 + a, y - 40 - b + 1, ww, hh), 0, 0, '#e8823a');
  }
  // 长椅和贩卖机
  f('#c9803f', x + 400, y - 14, 60, 4);
  f('#c9803f', x + 400, y - 24, 60, 3);
  f('#6a4a3a', x + 406, y - 10, 3, 10);
  f('#6a4a3a', x + 450, y - 10, 3, 10);
  f('#d6365a', x + 480, y - 48, 26, 48);
  f('#e8fbff', x + 483, y - 44, 20, 24);
  for (let i = 0; i < 12; i++) f(NEON[(i * 5) % 6], x + 485 + (i % 4) * 5, y - 42 + ((i / 4) | 0) * 8, 3, 6);
}
function drawBore(g, f, w, h, D, t) {
  for (const l of tram.plan) {
    if (l.id !== 'tunnel') continue;
    const a = Math.round(w / 2 + l.a - 500 - D),
      b = Math.round(w / 2 + l.b - D);
    if (a > w || b < 0) continue;
    const x0 = Math.max(0, a),
      x1 = Math.min(w, b);
    if (x1 <= x0) continue;
    f('#0d0b18', x0, 0, x1 - x0, h);
    for (let u = Math.floor((D - w) / 90) * 90; u < D + w; u += 90) {
      const x = Math.round(w / 2 + u - D);
      if (x < x0 || x > x1 - 10) continue;
      f('#1c1930', x, 0, 3, h);
      f('#ffb060', x + 40, h * 0.3, 12, 3);
      g.globalCompositeOperation = 'lighter';
      light(g, x + 46, h * 0.3, 50, '#ff9a4a', 0.5);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    f('#3a3450', x0, h * 0.62, x1 - x0, 2);
    f('#6a3a5a', x0, h * 0.66, x1 - x0, 1);
  }
}
function weather2(g, w, h, t, rain, D) {
  if (rain < 0.02 || legAt(D).id === 'tunnel') return;
  if (xmas()) return drawSnow(g, rain * 0.6, { x: D * 0.9, y: 0, w, h });
  const v = tram.v / 145;
  g.fillStyle = '#c4dcff';
  for (let i = 0; i < rain * 190; i++) {
    const s = 230 + hash(i, 3) * 150,
      x = mod(hash(i, 1) * w - t * 26 - D * 0.9, w),
      y = mod(hash(i, 2) * h + t * s, h),
      L = 5 + hash(i, 5) * 7;
    g.globalAlpha = 0.14 + hash(i, 4) * 0.26;
    for (let q = 0; q < L; q += 2) g.fillRect((x + (q / 2) * (0.3 + v * 0.9)) | 0, (y - q) | 0, 1, 2);
  }
  g.globalAlpha = 1;
}

// 屏幕墙：画面是活的。涩谷路口和楼上小屋是真的在拍，其余的是数据
const SCREENS = [
  { id: 'main', x: 60, z: 47, w: 62, h: 38, ch: 0 },
  { x: 38, z: 67, w: 19, h: 18, ch: 1 },
  { x: 38, z: 47, w: 19, h: 17, ch: 4 },
  { x: 125, z: 67, w: 17, h: 18, ch: 2 },
  { x: 125, z: 47, w: 17, h: 17, ch: 8 },
  { x: 38, z: 88, w: 30, h: 14, ch: 3 },
  { x: 71, z: 88, w: 40, h: 14, ch: 9 },
  { x: 114, z: 88, w: 28, h: 14, ch: 7 },
];
for (const s of SCREENS) s.g = canvas(s.w, s.h);
const camC = { city: canvas(62, 38), home: canvas(62, 38) };
for (const g of Object.values(camC)) g.imageSmoothingEnabled = true;

// 借主画布拍一张：把取景框挪过去画一帧，缩小存下来
function shoot(into, x, y, w, h, draw) {
  const v = { ...view };
  w = Math.min(w, v.w);
  h = Math.min(h, v.h);
  Object.assign(view, { x: Math.round(x - w / 2), y: Math.round(y - h / 2), w, h });
  G.save();
  G.beginPath();
  G.rect(0, 0, w, h);
  G.clip();
  try {
    draw();
  } finally {
    G.restore();
    Object.assign(view, v);
  }
  into.globalAlpha = 1;
  into.drawImage(cv, 0, 0, w, h, 0, 0, into.canvas.width, into.canvas.height);
}
let shotN = 0;
function updateFeeds() {
  shotN++;
  if (ctl.open && shotN % 2 === 0) shootConsole();
  const showing = (k) => SCREENS.some((s) => s.ch === k);
  if (shotN & 1 && showing(0)) shoot(camC.city, CX, CY, 186, 114, renderCity);
  else if (shotN % 4 === 0 && showing(1)) upstairs(() => shoot(camC.home, 13, 40, 232, 148, renderRoom));
}

const METRO = [
  [
    '#7fc040',
    [
      [2, 6],
      [12, 6],
      [18, 12],
      [18, 24],
      [30, 32],
      [44, 32],
      [56, 24],
    ],
  ],
  [
    '#ff5a4a',
    [
      [2, 30],
      [18, 24],
      [26, 16],
      [40, 16],
      [56, 6],
    ],
  ],
  [
    '#ffb03f',
    [
      [6, 1],
      [18, 12],
      [26, 16],
      [30, 32],
      [30, 36],
    ],
  ],
  [
    '#5a9aff',
    [
      [1, 18],
      [18, 24],
      [44, 32],
      [54, 36],
    ],
  ],
];
const CHANNELS = [
  {
    n: '涩谷路口，实时画面',
    f(g, w, h, t) {
      cctv(g, camC.city, w, h, t);
    },
  },
  {
    n: '楼上的小屋，实时画面',
    f(g, w, h, t) {
      cctv(g, camC.home, w, h, t);
      put(g)('rgba(20,20,60,.42)', 0, 0, w, h); // 屋里灯太亮，压一压
    },
  },
  {
    // 高架上的车流
    n: '首都高，车流监控',
    f(g, w, h, t) {
      const f = put(g);
      f('#1a1740', 0, 0, w, h);
      f('#3a2560', 0, h * 0.35, w, h * 0.3);
      for (let x = 0; x < w + 6; x += 5) {
        const a = Math.floor(x / 5) + Math.floor(t * 0.6),
          b = 4 + hash(a, 5) * h * 0.4;
        f('#0f0d28', x - ((t * 3) % 5), h * 0.62 - b, 5, b);
        f('#ffcf7a', x + 1 - ((t * 3) % 5), h * 0.62 - b + 2, 1, 1);
      }
      const y = Math.round(h * 0.62);
      f('#5a5a78', 0, y, w, 2);
      f('#34344c', 0, y + 2, w, h - y);
      for (let i = 0; i < 7; i++) {
        const v = 14 + hash(i, 1) * 20,
          r = i & 1,
          p = mod(hash(i, 2) * 99 + t * v, w + 16) - 8,
          x = Math.round(r ? p : w - p),
          q = y + 3 + r * Math.round((h - y) * 0.4);
        f(['#ff5a6a', '#ffd23f', '#dfe8ff', '#3fe0ff'][i % 4], x, q, 5, 2);
        f(r ? '#fff6c0' : '#ff3040', x + (r ? 5 : -1), q + 1, 1, 1);
      }
      if (t % 14 < 4) f(Math.sin(t * 16) > 0 ? '#ff3b4e' : '#3f7aff', Math.round(((t % 14) / 4) * w), y + 3, 3, 1);
    },
  },
  {
    n: '代码雨。没人看得懂，但很好看',
    f(g, w, h, t) {
      const f = put(g);
      f('#04140c', 0, 0, w, h);
      for (let x = 0; x < w; x += 2) {
        const v = 5 + hash(x, 1) * 12,
          y = mod(t * v + hash(x, 2) * 60, h + 14);
        for (let k = 0; k < 9; k++) {
          const q = Math.floor(y) - k;
          if (hash(x, q + Math.floor(t * 2)) > 0.25) f(k ? (k < 4 ? '#3fd07a' : '#1a6a40') : '#d8ffe4', x, q, 1, 1);
        }
      }
    },
  },
  {
    // 地铁图
    n: '东京地铁，每个光点是一班车',
    f(g, w, h, t) {
      const f = put(g),
        k = w / 58,
        m = h / 37;
      f('#0a1428', 0, 0, w, h);
      METRO.forEach(([c, p], i) => {
        let len = 0;
        const segs = p.slice(1).map((b, n) => {
          const a = p[n],
            d = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let q = 0; q <= d; q += 0.5)
            f(c, (a[0] + ((b[0] - a[0]) * q) / d) * k, (a[1] + ((b[1] - a[1]) * q) / d) * m, 1, 1);
          len += d;
          return [a, b, d];
        });
        if (k > 0.6) for (const a of p) f('#fff', a[0] * k - 0.5, a[1] * m - 0.5, 2, 2);
        for (let n = 0; n < 2; n++) {
          let q = mod(t * (5 + i) + n * len * 0.5, len);
          const s = segs.find((z) => (q -= z[2]) <= 0) || segs[0],
            e = clamp(1 + q / s[2], 0, 1);
          f(
            Math.sin(t * 9) > 0 ? '#fff' : '#ffe27a',
            (s[0][0] + (s[1][0] - s[0][0]) * e) * k,
            (s[0][1] + (s[1][1] - s[0][1]) * e) * m,
            2,
            2,
          );
        }
      });
    },
  },
  {
    // 声波
    n: '雨声的波形。今晚的雨很大',
    f(g, w, h, t) {
      const f = put(g);
      f('#160a20', 0, 0, w, h);
      for (let y = 3; y < h; y += 4) f('#2a1638', 0, y, w, 1);
      const amp = 0.15 + st.rain * 0.7 + storm.light;
      for (let x = 0; x < w; x++) {
        const v = Math.abs(noise(x * 0.4 + t * 9, 3) - 0.5) * 2 * amp * h * 0.5;
        f(v > h * 0.2 ? '#ffb0d8' : '#ff4fa0', x, h / 2 - v, 1, Math.max(1, v * 2));
      }
    },
  },
  {
    // 十六进制
    n: '一段还没解开的密文',
    f(g, w, h, t) {
      const f = put(g);
      f('#0c0c18', 0, 0, w, h);
      const sc = Math.floor(t * (base.hack ? 12 : 3));
      for (let y = 1; y < h - 1; y += 3) {
        const r = sc + y;
        f('#5a5a88', 1, y, 3, 2);
        for (let x = 6; x < w - 2; x += 3) {
          const v = hash(x, r);
          if (v > 0.12) f(v > 0.93 ? '#ffd23f' : v > 0.6 ? '#7fe0ff' : '#3f8ab0', x, y, 2, v > 0.4 ? 2 : 1);
        }
      }
    },
  },
  {
    n: '小花的头像，兼屏保',
    f(g, w, h, t) {
      const f = put(g);
      f('#1a1030', 0, 0, w, h);
      for (let i = 0; i < 12; i++) f('#6a5a9a', mod(hash(i, 1) * w - t * (4 + (i % 3) * 3), w), hash(i, 2) * h, 1, 1);
      const im = catSprite('loaf', Math.sin(t * 0.5) > 0, t % 3 < 0.15),
        x = Math.abs(mod(t * 5, (w - im.width) * 2) - (w - im.width)),
        y = Math.abs(mod(t * 3.3, (h - im.height) * 2) - (h - im.height));
      g.drawImage(im, Math.round(x), Math.round(y));
    },
  },
  {
    // 雷达：一圈圈扫，扫到的亮一下
    n: '雷达。那个会动的点，好像是小花',
    f(g, w, h, t) {
      const f = put(g),
        x = w / 2,
        y = h / 2,
        r = Math.min(w, h) / 2 - 1,
        a = (t * 1.6) % 6.283;
      f('#04140f', 0, 0, w, h);
      for (let i = 0; i < 44; i++) for (const k of [r, r * 0.55]) f('#1a5a42', x + Math.cos(i / 7) * k, y + Math.sin(i / 7) * k, 1, 1);
      f('#123c2e', x, 0, 1, h);
      f('#123c2e', 0, y, w, 1);
      for (let k = 0; k < 5; k++) for (let i = 0; i < r; i++) f(['#c8ffe0', '#5fe0a0', '#2f9a6a', '#1c6a4a', '#144a36'][k], x + Math.cos(a - k * 0.13) * i, y + Math.sin(a - k * 0.13) * i, 1, 1);
      for (let i = 0; i < 4; i++) {
        const b = hash(i, 51) * 6.28 + (i ? 0 : t * 0.2),
          d = mod(a - b, 6.283);
        if (d < 3) f(i ? '#8dffb8' : '#ffb060', x + Math.cos(b) * r * (0.35 + hash(i, 52) * 0.5), y + Math.sin(b) * r * (0.35 + hash(i, 52) * 0.5), 2, 2);
      }
    },
  },
  {
    // 机器状态：转动的地球、柱状图、曲线
    n: '全站状态：一切正常，小花体重偏高',
    f(g, w, h, t) {
      const f = put(g),
        r = Math.min(h / 2 - 1, w / 4),
        x = r + 2,
        y = h / 2;
      f('#0a0c1e', 0, 0, w, h);
      for (let a = 0; a < 6; a++)
        for (let i = -8; i <= 8; i++) {
          const la = (i / 8) * 1.5,
            lo = (a / 6) * 3.14 + t * 0.5,
            z = Math.cos(la) * Math.sin(lo);
          f(z > 0 ? '#5fc8ff' : '#234a7a', x + Math.cos(la) * Math.cos(lo) * r, y + Math.sin(la) * r, 1, 1);
        }
      const m = x + r + 3,
        n = w - m - 1;
      if (n < 5) return;
      for (let i = 0; i < n; i += 2) {
        const v = noise(i * 0.5 + 3, t * 1.4) * (h * 0.45);
        f(v > h * 0.3 ? '#ff7ab8' : '#7a6ae8', m + i, h - 1 - v, 1, v);
      }
      for (let i = 0; i < n; i++) f('#ffd27a', m + i, h * 0.28 + (noise(i * 0.35 + t * 2.4, 9) - 0.5) * h * 0.36, 1, 1);
      if (t % 1 < 0.5) f('#5fe08a', w - 3, 1, 2, 1);
    },
  },
];
const put = (g) => (c, x, y, w, h) => {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
};
function cctv(g, src, w, h, t) {
  const f = put(g);
  g.imageSmoothingEnabled = true;
  g.drawImage(src.canvas, 0, 0, w, h);
  f('rgba(180,230,255,.10)', 0, 0, w, h);
  f('rgba(255,255,255,.10)', 0, mod(t * 11, h), w, 2);
  if (t % 1 < 0.6) f('#ff3b4e', w - 3, 1, 2, 2);
  if (w < 40) return;
  // 大屏上多一层取景框：四角、编号、追着人和车跑的方框、底下的时间条
  const L = '#8ff0ff';
  for (const [x, y, a, b] of [
    [1, 1, 1, 1],
    [w - 2, 1, -1, 1],
    [1, h - 5, 1, -1],
    [w - 2, h - 5, -1, -1],
  ]) {
    for (let i = 0; i < 5; i++) f(L, x + i * a, y, 1, 1);
    for (let i = 0; i < 4; i++) f(L, x, y + i * b, 1, 1);
  }
  glyphs('CAM 07', 1, (x, y, a, b) => f('#ffffff', 4 + x, 3 + y, a, b));
  for (let i = 0; i < 3; i++) {
    const k = Math.floor(t * 0.4 + i * 0.33),
      p = mod(t * 0.4 + i * 0.33, 1),
      x = Math.round(12 + hash(k, i + 61) * (w - 30) + p * 6),
      y = Math.round(11 + hash(i + 62, k) * (h - 26)),
      c = i ? '#ffe27a' : '#ff7ab8',
      s = p < 0.12 ? 11 : 7;
    for (const [a, b, m, n] of [
      [0, 0, 2, 1],
      [0, 0, 1, 2],
      [s - 2, 0, 2, 1],
      [s - 1, 0, 1, 2],
      [0, s - 1, 2, 1],
      [0, s - 2, 1, 2],
      [s - 2, s - 1, 2, 1],
      [s - 1, s - 2, 1, 2],
    ])
      f(c, x + a, y + b, m, n);
  }
  f('rgba(10,8,30,.6)', 0, h - 3, w, 3);
  f('#3a4a7a', 2, h - 2, w - 4, 1);
  f(L, 2, h - 2, ((t * 2) % 60 / 60) * (w - 4), 1);
}
let scrT = 0;
function stepScreens(dt) {
  if ((scrT -= dt) > 0) return;
  scrT = 0.09;
  base.due = true;
}
function paintScreens() {
  if (!base.due) return;
  base.due = false;
  updateFeeds();
  for (const s of SCREENS) {
    const g = s.g;
    g.globalAlpha = 1;
    CHANNELS[s.ch].f(g, s.w, s.h, base.t);
    if (s.snow > 0) {
      s.snow -= 0.09;
      for (let i = 0; i < s.w * s.h; i++) {
        const v = (Math.random() * 200) | 0;
        g.fillStyle = `rgb(${v},${v},${v + 20})`;
        g.fillRect(i % s.w, (i / s.w) | 0, 1, 1);
      }
    }
  }
}
function flipChannel(s) {
  s.ch = (s.ch + 1) % CHANNELS.length;
  s.snow = 0.25;
  clack(0, 0.3);
  rumble(0.2, 3000, 0.05, 0.01, 'highpass');
  note(CHANNELS[s.ch].n);
}

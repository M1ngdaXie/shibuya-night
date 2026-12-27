// 地面：露天的大黑停车场。背后是盘旋的高架匝道，三面是港口和海，车塔从地里冒出一截
const LOT = { w: 430, d: 300, ox: 620, oy: 350, W: 1330, H: 860 };
const TIP = { x: 40, y: 7, cut: 114 }; // 车塔露出地面的一截：从塔的多高处开始
const HOLE = { x: 6, y: 214, w: 62, d: 50 }; // 往地下的坡道口
let lotC = null;
const RAMPS = [
  { r: 345, z: 106, a0: 2.2, a1: 5.62, end: 106 },
  { r: 292, z: 60, a0: 2.3, a1: 6.36, end: 0 }, // 这一圈右边慢慢落到地面，接到停车场入口
];
const LOT_MID = { x: 215, y: 158 };
// 匝道上角度 a 处的高度
const ringZ = (R, a) => R.end + (R.z - R.end) * ease(clamp((R.a1 - a) / 1.15, 0, 1));
const TOP_ROWS = [
  { y: 58, n: 14, x: 116, up: 0 },
  { y: 134, n: 13, x: 104, up: 1 },
  { y: 170, n: 13, x: 104, up: 0 },
];

function paintLot() {
  const { w, d, ox, oy, W, H } = LOT;
  lotC = canvas(W, H);
  const im = lotC.createImageData(W, H);
  for (let py = 0, k = 0; py < H; py++)
    for (let px = 0; px < W; px++, k += 4) {
      const s = px - ox,
        q = (py - oy) * 2,
        x = (q + s) / 2,
        y = (q - s) / 2,
        h = hash(px, py),
        e = Math.max(-x, x - w, -y, y - d);
      let c;
      if (e < 0) {
        // 柏油：深浅的补丁、水光
        const n = noise(x / 24, y / 24) * 12 + noise(x / 6, y / 6) * 5 + (h > 0.95 ? 9 : h < 0.05 ? -6 : 0),
          wet = noise(px / 40, py / 14);
        c = [44 + n, 46 + n, 72 + n];
        if (wet > 0.66) c = [c[0] - 8, c[1] - 4, c[2] + 14];
      } else if (e < 5) c = e < 1.5 ? [150, 150, 182] : [98, 98, 134];
      else if (e < 30) {
        const n = noise(px / 5, py / 4) * 22 + (h > 0.9 ? 12 : 0);
        c = [20 + n * 0.5, 40 + n, 48 + n * 0.6];
      } else if (y > -330 && x < -30 && y < 330 && x > -250) {
        // 左边是堆场的水泥地
        const n = noise(x / 16, y / 16) * 10 + h * 4;
        c = mod(x, 46) < 1 || mod(y, 46) < 1 ? [30, 30, 54] : [40 + n, 40 + n, 66 + n];
      } else {
        // 海：一道道碎光
        const v = noise((x - y) / 22, (x + y) / 5) + noise((x - y) / 7, (x + y) / 3) * 0.5,
          g = noise((x - y) / 15, 3);
        c = v > 1.17 ? (g > 0.62 ? [200, 120, 150] : g > 0.42 ? [96, 170, 210] : [80, 96, 160]) : [13 + v * 14, 20 + v * 18, 50 + v * 26];
      }
      im.data[k] = c[0];
      im.data[k + 1] = c[1];
      im.data[k + 2] = c[2];
      im.data[k + 3] = 255;
    }
  lotC.putImageData(im, 0, 0);
  use(lotC, ox, oy);
  paintPort();
  paintLotLines();
  for (const R of RAMPS) paintRing(R);
}
// 港口：集装箱、红白吊车、远处的大桥
function paintPort() {
  const C = [TONE.red, TONE.blue, TONE.teal, TONE.orange, TONE.gun, TONE.brass];
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 3; i++) {
      const x = -226 + i * 62,
        y = -190 + j * 66;
      if (hash(i, j + 20) < 0.14) continue;
      const n = 1 + ((hash(i, j) * 3) | 0);
      for (let k = 0; k < 2; k++)
        for (let z = 0; z < n; z++) {
          const r = C[(hash(i * 7 + z, j * 3 + k) * 6) | 0].map((c) => blend(c, '#1a1840', 0.62));
          crate(x, y + k * 20, z * 15, 48, 17, 15, r, { l: (u, v) => (v < 1 || v > 13 ? r[1] : u % 3 ? r[3] : r[2]), r: (u, v) => (u % 8 === 4 ? r[1] : r[2]) });
        }
    }
  const g = P.g;
  for (const [x, y] of [[-250, 40], [-250, -120], [-90, -300]]) {
    const [s, q] = at(x, y, 0);
    for (let i = 0; i < 120; i++) {
      g.fillStyle = ((i / 16) | 0) & 1 ? '#a8a4c0' : '#a83c4c';
      g.fillRect(s - 24, q - i, 4, 1);
      g.fillRect(s + 18, q - i + 8, 4, 1);
    }
    for (let i = -44; i < 100; i++) {
      g.fillStyle = Math.floor(i / 14) & 1 ? '#a8a4c0' : '#a83c4c';
      g.fillRect(s + i, q - 116 - ((i * 0.32) | 0), 1, 4);
    }
    g.fillStyle = '#ffe3a0';
    g.fillRect(s - 6, q - 112, 9, 6);
    g.fillStyle = '#7a78a8';
    g.fillRect(s + 66, q - 134, 1, 70);
  }
  // 海湾大桥：两座塔，拉索上一排灯
  const [s0, q0] = at(520, -260, 0),
    deck = (u) => q0 - 60 - Math.round(u * 0.1);
  for (let u = -330; u < 220; u++) {
    g.fillStyle = '#8a88b8';
    g.fillRect(s0 + u, deck(u), 1, 3);
    g.fillStyle = '#4a4878';
    g.fillRect(s0 + u, deck(u) + 3, 1, 3);
    if (mod(u, 9) < 2) ((g.fillStyle = '#ffe6a8'), g.fillRect(s0 + u, deck(u) - 2, 1, 1));
  }
  for (const u0 of [-190, 60]) {
    for (const m of [-6, 6]) for (let v = 0; v < 150; v++) ((g.fillStyle = m < 0 ? '#dcd8f0' : '#a8a4cc'), g.fillRect(s0 + u0 + m + Math.round((v / 150) * -m * 0.5), deck(u0) + 60 - v, 4, 1));
    g.fillStyle = '#c8c4e4';
    g.fillRect(s0 + u0 - 5, deck(u0) - 40, 12, 3);
    for (let k = 1; k < 9; k++)
      for (const m of [-1, 1])
        for (let i = 0; i <= k * 13; i++) {
          g.fillStyle = i % 6 === 0 ? '#9fe8ff' : '#5a588c';
          g.fillRect(s0 + u0 + m * i, Math.round(deck(u0) - 84 + ((84 + -m * i * 0.1) * i) / (k * 13)), 1, 1);
        }
    g.fillStyle = '#ff5a5a';
    g.fillRect(s0 + u0 - 1, deck(u0) - 93, 3, 3);
  }
}
function paintLotLines() {
  const { w } = LOT,
    c = '#c4c8e0';
  for (const r of TOP_ROWS)
    for (let i = 0; i <= r.n; i++) flat(r.x + i * 22, r.y - 2, r.x + i * 22 + 1, r.y + 36, 0, c);
  for (const r of TOP_ROWS) flat(r.x, r.up ? r.y + 35 : r.y - 2, r.x + r.n * 22 + 1, r.up ? r.y + 36 : r.y - 1, 0, c);
  // 大车位
  for (let i = 0; i < 6; i++) flat(206 + i * 26, 232, 207 + i * 26, 288, 0, '#e0c878');
  // 行车箭头和限速
  const arrow = (x, y, m) => {
    flat(m > 0 ? x : x + 1, y - 1, m > 0 ? x + 15 : x + 16, y + 2, 0, '#b4b8d4');
    for (let i = 0; i < 8; i++) flat(m > 0 ? x + 22 - i : x - 7 + i, y - i, m > 0 ? x + 23 - i : x - 6 + i, y + i + 1, 0, '#b4b8d4');
  };
  for (const x of [130, 230, 330]) (arrow(x, 114, -1), arrow(x, 218, 1));
  // 人行横道通到休息站
  for (let i = 0; i < 7; i++) flat(98 + i * 0, 96 + i * 5, 114, 99 + i * 5, 0, '#c8cce4');
  // 入口：右边接匝道的一截路
  for (let y = 142; y < 178; y++) flat(w - 2, y, w + 82, y + 1, 0, y === 142 || y === 177 ? '#a8accc' : hash(y, 3) > 0.7 ? '#3e4062' : '#383a5a');
  for (let x = w - 26; x < w + 76; x += 14) flat(x, 159, x + 8, 160, 0, '#e8c060');
  // 坡道口：往下沉的一块，三面是墙
  const H = HOLE,
    b = { x0: H.x, x1: H.x + H.w, y0: H.y, y1: H.y + H.d };
  flat(b.x0 - 3, b.y0 - 3, b.x1, b.y1 + 3, 0, '#d8a840');
  for (let x = b.x0 - 3; x < b.x1; x += 8) (flat(x, b.y0 - 3, x + 4, b.y0, 0, '#23213a'), flat(x, b.y1, x + 4, b.y1 + 3, 0, '#23213a'));
  flat(b.x0, b.y0, b.x1, b.y1, 0, '#1a1830');
  for (let i = 0; i < H.w; i++) {
    const z = -Math.round(((H.w - i) / H.w) ** 1.1 * 40);
    // 坡面一截截往下，后墙露出来
    for (let v = z; v < 0; v++) dot1(...at(b.x0 + i, b.y0, v), v > -3 ? '#d8dcea' : v % 9 === 0 ? '#2a2c48' : '#454a6a');
    P.g.save();
    P.g.beginPath();
    const p = (x, y) => [x - y + P.ox, (x + y) / 2 + P.oy];
    for (const q of [p(b.x0, b.y0), p(b.x1, b.y0), p(b.x1, b.y1), p(b.x0, b.y1)]) P.g.lineTo(...q);
    P.g.clip();
    flat(b.x0 + i, b.y0, b.x0 + i + 1, b.y1, z, i % 7 < 2 ? '#565a7e' : i < 16 ? '#7a5e68' : i < 30 ? '#54506c' : '#40435f');
    P.g.restore();
  }
}
// 高架匝道的后半圈：桥面、护栏、桥墩、栏杆上的灯
function paintRing(R) {
  const { x, y } = LOT_MID,
    g = P.g,
    put = (a, r, z, h, c) => {
      const X = x + Math.cos(a) * r,
        Y = y + Math.sin(a) * r;
      g.fillStyle = c;
      g.fillRect(Math.round(X - Y) + P.ox, Math.round((X + Y) / 2 - z) + P.oy - h, 1, h);
    },
    da = 0.62 / R.r;
  for (let a = R.a0 + 0.16; a < R.a1 - 0.5; a += 0.3)
    for (let k = -4; k < 5; k++) {
      const z = ringZ(R, a);
      if (z < 14) continue;
      put(a + k * 0.004, R.r - 6, 0, z, k < -1 ? '#6a6894' : k < 2 ? '#54527c' : '#3a385e');
    }
  for (let a = R.a0; a < R.a1; a += da) {
    const z = ringZ(R, a),
      m = a * R.r;
    for (let e = 17; e >= -17; e--) {
      const r = R.r + e;
      if (Math.abs(e) > 15) put(a, r, z, 5, e > 0 ? (mod(m, 30) < 1.5 ? '#6a6894' : '#9a98c4') : '#c8c6e4');
      else put(a, r, z, 1, Math.abs(Math.abs(e) - 13) < 0.6 ? '#c8c8e0' : e === 0 && mod(m, 26) < 13 ? '#d8d4ec' : hash((m / 2) | 0, e) > 0.9 ? '#4a4a70' : '#3c3c5e');
    }
    // 靠镜头这边的桥身和一条青色灯带
    if (z > 4) {
      put(a, R.r - 18, z - 8, 8, '#4a4872');
      put(a, R.r - 18, z - 2, 1, mod(m, 12) < 8 ? '#7fe8ff' : '#3a6a90');
      put(a, R.r - 18, z - 8, 2, '#2a284a');
    }
  }
}
// 匝道上流动的车
const RING_CARS = Array.from({ length: 11 }, (_, i) => {
  const R = RAMPS[i % 2],
    t = hash(i, 61);
  return { R, a: R.a0 + hash(i, 62) * (R.a1 - R.a0), v: (i & 1 ? 1 : -1) * (46 + hash(i, 63) * 34), k: t < 0.4 ? 'coupe' : t < 0.6 ? 'taxi' : t < 0.8 ? 'sedan' : 'truck', c: t < 0.4 ? COUPES[i % 12] : t < 0.6 ? TAXIS[i % 2] : t < 0.8 ? SEDANS[i % 4] : TRUCK };
});
function stepRing(dt) {
  for (const c of RING_CARS) {
    c.a += (c.v * dt) / c.R.r;
    if (c.a > c.R.a1 - 0.02) c.a = c.R.a0;
    if (c.a < c.R.a0) c.a = c.R.a1 - 0.03;
  }
}
function drawRingCars(g, ox, oy, glow) {
  for (const c of RING_CARS) {
    const r = c.R.r + (c.v > 0 ? 7 : -7),
      x = LOT_MID.x + Math.cos(c.a) * r,
      y = LOT_MID.y + Math.sin(c.a) * r,
      z = ringZ(c.R, c.a),
      h = c.a + (c.v > 0 ? Math.PI / 2 : -Math.PI / 2),
      s = Math.round(x - y) + ox,
      q = Math.round((x + y) / 2 - z) + oy;
    if (s < -60 || s > view.w + 60 || q < -40 || q > view.h + 60) continue;
    if (!glow) {
      drawCarZ(g, [c.k, c.c], false, x, y, z, h, ox, oy);
      continue;
    }
    g.globalAlpha = 0.7;
    const bx = x + Math.cos(h) * 28,
      by = y + Math.sin(h) * 28;
    g.drawImage(beam, (bx - by + ox - 26) | 0, ((bx + by) / 2 - z + oy - 14) | 0);
    g.globalAlpha = 1;
  }
}

// ---------- 地面上的东西 ----------
function paintHouse() {
  const { gun: G, white: W } = TONE;
  // 休息站：一整排亮着的玻璃，屋檐一条灯，屋顶上立着大字
  crate(0, 0, 0, 176, 34, 34, W, {
    l: (u, v) => {
      if (v < 3) return '#4a4a72';
      if (v > 27) return v === 28 ? '#ffd86a' : v > 32 ? W[4] : '#2a6a9a';
      const k = u % 22,
        n = (u / 22) | 0;
      if (k < 2) return W[2];
      if (n === 1 || n === 5) return k > 5 && k < 18 && v < 24 ? (k === 11 ? '#6a88b0' : v > 21 ? '#e8f8ff' : '#a8dcf0') : W[3];
      // 食堂和小卖部：灯下的人影、货架、暖帘
      if (v > 23) return '#fffbe0';
      if (n === 2 || n === 3) return v > 17 && k % 5 !== 4 ? '#c8404c' : v < 9 ? (k % 6 < 3 ? '#8a5a40' : '#ffcf80') : hash(u, n) > 0.8 && v < 15 ? '#4a3050' : '#ffe0a0';
      return v % 6 === 0 ? '#c8a070' : v % 6 < 4 && k % 3 ? ['#e8604f', '#4fa8d8', '#ffc83a', '#5fc08a', '#e88ab0'][(k + v + n) % 5] : '#fff0c0';
    },
    r: (u, v) => (v < 3 ? '#3a3a60' : v > 27 ? (v > 32 ? W[3] : '#1f5078') : u % 11 < 1 ? W[1] : W[2]),
    t: (a, b) => ((a | 0) % 16 === 0 || (b | 0) % 12 === 0 ? G[1] : G[3]),
  });
  for (const [x, y] of [[20, 8], [130, 10]]) crate(x, y, 34, 18, 12, 8, METAL, { l: (u, v) => (v % 2 ? METAL[1] : METAL[3]) });
  crate(66, 22, 34, 46, 2, 3, G);
}
function drawHouseSign(g, i, ox, oy) {
  const c = pixText('大黑ＰＡ', 20, '#fff4c8'),
    d = pixText('大黑ＰＡ', 20, '#d8582a'),
    s = i.x + 88 - i.y - 23 + ox,
    q = ((i.x + 88 + i.y + 23) >> 1) + oy - 62;
  g.drawImage(d, s - (c.width >> 1) + 1, q + 1);
  g.drawImage(c, s - (c.width >> 1), q);
}
function paintPole() {
  const G = TONE.gun;
  crate(0, 0, 0, 5, 5, 4, TONE.brass, { l: (u, v) => ((u + v) % 4 < 2 ? '#e8b030' : '#26243a'), r: (u, v) => ((u + v) % 4 < 2 ? '#b08428' : '#1c1a2e') });
  const [s, q] = at(2.5, 2.5, 4);
  bar(s - 1, q - 74, 3, 74, G[3]);
  bar(s - 1, q - 74, 1, 74, G[5]);
  for (const m of [-1, 1]) {
    bar(m > 0 ? s : s - 13, q - 75, 14, 2, G[4]);
    bar(s + m * 11 - 3, q - 73, 7, 3, '#fff6d8');
  }
}
const FOOD = {
  draw() {
    // 热咖啡车：面包车，侧面掀开，挂一串灯
    const p = carSprite('van', { a: '#e8b060', b: '#fff4dc' }, false, 0),
      [s, q] = at(17, 9, 0);
    P.g.drawImage(p.c, s - p.x, q - p.y);
    inkL(4, 18, 7, 18, 8, (u, v) => (v === 0 ? TONE.wood[4] : v > 6 ? '#fff0b8' : u % 5 === 2 ? '#8a5038' : '#ffd890'));
    inkT(3, 18, 24, 25, 16, (a) => ((a | 0) % 6 < 3 ? '#d8504a' : '#fff4e0'));
    inkL(3, 25, 14, 21, 2, (u) => (u % 6 < 3 ? '#a83844' : '#d8ccc0'));
  },
};
const FILL = (i) => {
  const t = hash(i, 71);
  if (t < 0.7) {
    const c = COUPES[(hash(i, 72) * 12) | 0],
      a = ['#e8e6f4', '#2a2c44', '#d83a4a', '#3a6ad8', '#e8c03a', '#5ab87a', '#8a5ad0', '#e87a3a', '#9aa0bc', '#4ac0d8', '#e88ab8', '#6a2a3c'][(hash(i, 73) * 12) | 0];
    return ['coupe', { ...c, a, b: ['#2a2142', '#d8405a', '#c8d0e4'][(hash(i, 74) * 3) | 0], n: pick(NEON), r: ['#e8e4f0', '#5a5474', '#d8b050'][(hash(i, 75) * 3) | 0] }];
  }
  return t < 0.86 ? ['sedan', SEDANS[i % 4]] : ['van', VANS[i % 3]];
};
const LOOK_AT = [
  '车主不在，仪表台上放着一只会点头的小花摆件',
  '引擎盖掀着，里面擦得比你家厨房还干净',
  '后窗贴着：初心者。旁边又贴了一张：骗你的',
  '轮毂比车贵，车主说的时候很骄傲',
  '有人在车里睡着了，座椅放得很平',
  '底盘低得连猫都钻不进去',
  '车牌架上写着：慢慢开，也能到海边',
];
function fillerItem(n, x, y, turn, back) {
  const [t, c] = FILL(n);
  return {
    ...carItem(t, c, turn, back),
    n: c.name || '车',
    x,
    y,
    car: [t, c],
    stand: turn ? [42, 9, 2] : back ? [9, -7, 1] : [9, 42, 3],
    tap: (i, then) =>
      then(() =>
        openCard({
          title: c.name || (t === 'van' ? '面包车' : '老轿车'),
          line: LOOK_AT[(hash(n, 9) * LOOK_AT.length) | 0],
          h: 120,
          draw: (g, tt) => paintStage(g, [t, c], tt),
          buttons: [
            ['合张影', () => (closeCard(), emote('heart', me), sound.on && sound.tone(2200, sound.ctx.currentTime, 0.05, 0.08), (park.flash = 1), note('咔嚓。照片里你比车还紧张')), 1],
            ['走开', closeCard],
          ],
        }),
      ),
  };
}
const topItems = () => {
  const L = {
    pk_tip: {
      n: '车塔顶',
      x: TIP.x,
      y: TIP.y,
      w: TOWER.w,
      d: TOWER.d,
      h: TOWER.h - TIP.cut,
      draw() {
        // 只留地面以上的一截
        const g = P.g,
          p = (a, b, z) => at(a, b, z);
        g.save();
        g.beginPath();
        for (const q of [p(-4, 40, 130), p(-1, 37, 0), p(54, 36, 0), p(56, -2, 0), p(58, -4, 140)]) g.lineTo(...q);
        g.clip();
        P.oy += TIP.cut;
        paintTower();
        P.oy -= TIP.cut;
        g.restore();
        inkL(-2, 38, 0, 58, 3, (u, v) => TONE.gun[v === 2 ? 5 : 2]);
        inkR(56, 38, 0, 38, 3, (u, v) => TONE.gun[v === 2 ? 4 : 1]);
      },
      before: (g, ox, oy) => drawTowerInside(g, ...tipAt(ox, oy), TIP.cut),
      live: (g, i, ox, oy) => drawTowerLeds(g, ...tipAt(ox, oy), TIP.cut + 4),
      glow(g, i, ox, oy) {
        g.globalAlpha = 0.6;
        drawTowerInside(g, ...tipAt(ox, oy), TIP.cut);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'destination-out';
        const im = itemSprite(i, 'draw');
        g.drawImage(im.c, i.x - i.y + ox - im.ox, ((i.x + i.y) >> 1) + oy - im.oy);
        g.globalCompositeOperation = 'source-over';
        drawTowerLeds(g, ...tipAt(ox, oy), TIP.cut + 4);
      },
      stand: [27, 46, 3],
      tap: (i, then) => then(() => (note('玻璃后面，车一台台从地下升上来，又沉下去。门在 B2'), emote('dots', me))),
    },
    pk_house: {
      n: '休息站',
      x: 126,
      y: 4,
      w: 176,
      d: 34,
      h: 37,
      draw: paintHouse,
      live: drawHouseSign,
      glow: drawHouseSign,
      stand: [56, 42, 3],
      tap: (i, then) => then(() => note(pick(['食堂阿姨隔着暖帘喊：“咖喱饭最后一份！”', '玻璃上贴着：长时间停车请熄火', '电视里在放天气预报：湾岸，雨，风速六米']))),
    },
    pk_food: { n: '热咖啡车', x: 96, y: 232, w: 34, d: 25, h: 18, draw: FOOD.draw, stand: [14, 32, 3], tap: (i, then) => then(() => (note(pick(['“拿铁，加一份浓缩？”老板没等你点头就开始磨豆子', '杯套上画着一台小小的 AE86', '暖的。雨夜喝热咖啡，再吵的引擎也变温柔了'])), emote('heart', me))) },
  };
  TOP_ROWS.forEach((r, k) => {
    for (let i = 0; i < r.n; i++) {
      const n = k * 20 + i;
      if (hash(n, 77) < 0.16) continue; // 空着几个
      L['pk_t' + n] = fillerItem(n + 40, r.x + 2 + i * 22, r.y, 0, r.up);
    }
  });
  // 装饰卡车和大巴
  [['truck', TRUCK], ['truck', { ...TRUCK, a: '#a83a5a', b: '#5fe8ff' }], ['bus', BUS], ['truck', { ...TRUCK, a: '#2f7a6a', b: '#ff8a5a' }]].forEach(([t, c], i) => {
    const len = CARLEN[t];
    L['pk_big' + i] = {
      n: '大车',
      x: 209 + i * 26,
      y: 288 - len - 2,
      w: 20,
      d: len,
      h: 20,
      raw: 1,
      draw() {
        const p = carSprite(t, c, false, Math.PI / 2),
          [s, q] = at(10, len / 2, 0);
        P.g.drawImage(p.c, s - p.x, q - p.y);
      },
      stand: [10, -8, 1],
      tap: (e, then) => then(() => note(pick(['满身彩灯的卡车，司机在驾驶室里吃饭团', '大叔说：“我这台？灯比发动机贵。”', '车厢上画着海浪和太阳，像开着一幅画']))),
      spots: { cat: [10, 20, 19] },
    };
  });
  [[108, 116], [246, 116], [404, 116], [108, 222], [400, 222]].forEach(([x, y], i) => (L['pk_pole' + i] = { n: '灯杆', x, y, w: 5, d: 5, h: 80, draw: paintPole, stand: [2, 12, 3], tap: (e, then) => then(() => note('灯杆上贴满了各地车队的贴纸，一层盖一层')) }));
  for (let i = 0; i < 4; i++) L['pk_v' + i] = { ...PARK_ITEMS.pk_vend, x: 306 + i * 18, y: 22, stand: [8, 22, 3] };
  return L;
};
const tipAt = (ox, oy) => [ox + TIP.x - TIP.y - TOWER.x + TOWER.y, oy + (TIP.x + TIP.y - TOWER.x - TOWER.y) / 2 + TIP.cut];

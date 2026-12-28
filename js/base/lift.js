// 货梯：坐着它从二楼一路降到 B7，沿途是涩谷地下的剖面
const LIFT = { W: 640, H: 1060, cx: 320, r: 38, top: 78, end: 985 };
const FLOORS = [
  [0, '2F'],
  [126, '1F'],
  [228, 'B1'],
  [276, 'B2'],
  [326, 'B3'],
  [436, 'B4'],
  [590, 'B5'],
  [730, 'B6'],
  [880, 'B7'],
];
const ride = { on: false, t: 0, T: 8, dir: 1, cat: false, floor: '' };
let liftC = null;

function paintStrata() {
  if (liftC) return;
  const g = (liftC = canvas(LIFT.W, LIFT.H)),
    { W, H, cx, r } = LIFT,
    f = (c, x, y, w, h) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    L = cx - r,
    Rr = cx + r;
  // 每一层都往两边铺满；重复的东西用循环画
  const each = (step, fn) => {
    for (let x = L - step, i = 0; x > -step; x -= step, i++) fn(x, i, -1);
    for (let x = Rr, i = 0; x < W; x += step, i++) fn(x, i, 1);
  };
  const soil = (y0, y1, a, b, stone) => {
    f(a, 0, y0, W, y1 - y0);
    for (let i = 0; i < ((y1 - y0) * W) / 90; i++) {
      const x = hash(i, y0) * W,
        y = y0 + hash(y0, i) * (y1 - y0 - 3),
        w = 2 + hash(i, 7) * 7;
      f(hash(i, 3) > 0.8 ? stone : b, x | 0, y | 0, w | 0, 1 + ((hash(i, 9) * 3) | 0));
    }
  };
  const people = (x, y, o, flip, back) => g.drawImage(humanSprite(o, 'stand', back, flip, false), x, y - 25);

  // 2F 小屋的墙里
  f('#e9d5b0', 0, 0, W, 78);
  f('#b97a48', 0, 78, W, 40);
  each(10, (x) => f('#96603a', x, 78, 1, 40));
  f('#7d4c30', 0, 76, W, 3);
  each(150, (x, i, s) => {
    const a = x + (s < 0 ? 70 : 20);
    f('#6e4229', a, 22, 44, 34);
    f('#2a2055', a + 3, 25, 38, 28);
    for (let k = 0; k < 14; k++) f(k & 1 ? '#ffcf7a' : '#ff5f9a', a + 5 + hash(k, i) * 33, 30 + hash(i, k) * 20, 2, 1);
    f('#6e4229', a + 21, 22, 2, 34);
    f('#ffe0a0', a + 60, 62, 16, 50);
    f('#fff4d0', a + 64, 66, 8, 42);
    f('#6e4229', a + 58, 58, 20, 4);
  });
  f('#6e4229', 0, 118, W, 8);

  // 1F 拉面店
  f('#c9703f', 0, 126, W, 92);
  f('#a8552f', 0, 126, W, 22);
  each(120, (x, i, s) => {
    const a = x + (s < 0 ? 4 : 8);
    for (let k = 0; k < 4; k++) {
      f('#e8402f', a + 6 + k * 26, 134, 12, 14);
      f('#ffb060', a + 9 + k * 26, 137, 6, 8);
      f('#2a1a1a', a + 8 + k * 26, 132, 8, 2);
      f('#fff0d0', a + 4 + k * 26, 156, 17, 9);
      f('#b0402f', a + 6 + k * 26, 159, 13, 1);
      f('#b0402f', a + 6 + k * 26, 162, 9, 1);
    }
    people(a + 16, 190, (i + 1) % 4, s > 0);
    people(a + 70, 190, (i + 2) % 4, s < 0);
    f('#7d4a2a', a, 184, 106, 5);
    f('#5a3420', a, 189, 106, 29);
    for (let k = 0; k < 3; k++) {
      f('#fff6e4', a + 22 + k * 28, 179, 11, 5);
      f('#e8b04a', a + 24 + k * 28, 178, 7, 2);
      f('#3a2420', a + 18 + k * 34, 200, 12, 3);
      f('#3a2420', a + 23 + k * 34, 203, 2, 15);
    }
  });
  f('#8a8698', 0, 218, W, 4);
  f('#3a3850', 0, 222, W, 8);

  // B1-B2 泥土、水管、下水道
  soil(230, 326, '#4a3630', '#5c443a', '#8a7a70');
  each(170, (x, i, s) => {
    const y = 248 + (i & 1) * 8;
    f('#6a7a8a', x, y, 170, 9);
    f('#9aaaba', x, y + 1, 170, 2);
    f('#4a5a6a', x, y + 7, 170, 2);
    for (let k = 0; k < 170; k += 42) f('#8a98a8', x + k, y - 2, 5, 13);
    f('#c9803f', x, y + 20, 170, 4);
    f('#e8a860', x, y + 20, 170, 1);
    // 圆形下水道，里面有只老鼠
    const c = x + (s < 0 ? 60 : 110);
    for (let q = -22; q <= 22; q++) {
      const w = Math.sqrt(484 - q * q);
      f('#7a7480', c - w, 298 + q, w * 2, 1);
      const w2 = q > -18 && q < 18 ? Math.sqrt(324 - q * q) : 0;
      f(q > 8 ? '#2f6a5a' : '#1c1828', c - w2, 298 + q, w2 * 2, 1);
    }
    f('#8a7a80', c - 4, 302, 7, 4);
    f('#8a7a80', c + 3, 303, 3, 2);
    f('#d89aa0', c - 9, 305, 5, 1);
    f('#ffd35c', c + 4, 303, 1, 1);
  });

  // B3 地铁站
  f('#d8dcd4', 0, 326, W, 88);
  for (let y = 326; y < 414; y += 6) f('#b8beb8', 0, y, W, 1);
  each(9, (x) => f('#b8beb8', x, 326, 1, 88));
  f('#fff8e0', 0, 330, W, 4);
  each(260, (x, i, s) => {
    const a = x + 6;
    f('#e8ecf0', a, 352, 246, 50);
    f('#7fc040', a, 378, 246, 5);
    f('#5a6070', a, 398, 246, 6);
    for (let k = 0; k < 6; k++) {
      f('#2a3448', a + 8 + k * 40, 358, 26, 17);
      f('#ffeeb0', a + 10 + k * 40, 360, 22, 13);
      if (hash(k, i) > 0.3) {
        f('#4a3a50', a + 15 + k * 40, 364, 6, 9);
        f('#6b4030', a + 15 + k * 40, 362, 6, 4);
      }
    }
    for (let k = 0; k < 3; k++) f('#a8b0ba', a + 40 + k * 80, 354, 1, 46);
    f('#1f5a9a', a + 70, 338, 70, 11);
    glyphs('SHIBUYA', 2, (u, v, w, h) => f('#fff', a + 77 + u, 339 + v, w, h));
    people(x + (s < 0 ? 200 : 24), 414, i & 3, s > 0, true);
    people(x + (s < 0 ? 150 : 80), 414, (i + 3) & 3, s < 0);
  });
  f('#f0c030', 0, 410, W, 3);
  f('#6a6e78', 0, 413, W, 12);
  f('#4a4e5a', 0, 425, W, 11);

  // B4 更深的石头，埋着恐龙和钱币
  soil(436, 590, '#33303f', '#403c4e', '#66617a');
  each(210, (x, i, s) => {
    const a = x + (s < 0 ? 60 : 40),
      y = 500;
    const bone = '#d8d0b8';
    f(bone, a, y, 30, 14);
    f(bone, a + 22, y + 6, 22, 9);
    f('#33303f', a + 8, y + 4, 7, 6);
    f('#33303f', a + 34, y + 8, 3, 2);
    for (let k = 0; k < 6; k++) f('#33303f', a + 24 + k * 3, y + 12, 1, 3);
    f(bone, a + 20, y + 17, 20, 3);
    for (let k = 0; k < 7; k++) {
      f(bone, a - 6 - k * 8, y + 8 + k, 6, 3);
      if (k < 5) f(bone, a - 5 - k * 8, y + 11 + k, 2, 15 - k * 2);
    }
    for (let k = 0; k < 5; k++) f('#e8b04a', a + 80 + ((k * 7) % 15), 550 + (k % 3) * 3, 5, 2);
  });

  // B5 废弃站台
  f('#3f4a52', 0, 590, W, 104);
  for (let y = 590; y < 680; y += 7) f('#35404a', 0, y, W, 1);
  each(11, (x, i) => {
    f('#35404a', x, 590, 1, 90);
    if (hash(i, 5) > 0.6) f('#28323c', x + 1, 597 + ((hash(i, 6) * 10) | 0) * 7, 10, 6);
  });
  each(220, (x, i, s) => {
    glyphs(s < 0 ? 'WAKE UP' : 'PUNKS', 4, (u, v, w, h) => f(s < 0 ? '#ff4f9a' : '#3fe0c0', x + 40 + u, 616 + v, w, h));
    for (let k = 0; k < 4; k++) f(s < 0 ? '#ff4f9a' : '#3fe0c0', x + 44 + k * 22, 636, 1, 5 + hash(k, i) * 10);
    f('#5a4a40', x + 30, 662, 46, 4);
    f('#4a3a34', x + 33, 666, 3, 12);
    f('#4a3a34', x + 70, 666, 3, 12);
    f('#fff0c0', x + 100, 596, 26, 2);
  });
  f('#2a323a', 0, 680, W, 14);
  f('#8a7a40', 0, 680, W, 2);

  // B6 岩层里的线缆，越往下越亮
  soil(694, 880, '#241f36', '#2f2946', '#4a4268');
  each(78, (x, i) => {
    for (const [k, c] of [
      [8, '#2f9ab0'],
      [12, '#b03f80'],
      [15, '#3a7a5a'],
    ])
      for (let y = 694; y < 880; y++) f(c, Math.round(x + k + Math.sin(y * 0.03 + i + k) * 5), y, 2, 1);
  });

  // B7
  f('#5a6480', 0, 880, W, H - 880);
  each(31, (x) => f('#48526c', x, 880, 1, 180));
  f('#48526c', 0, 930, W, 1);
  each(300, (x, i, s) => {
    glyphs('B7', 12, (u, v, w, h) => f('#ff4f9a', x + 90 + u, 905 + v, w, h));
    f('#1c2030', x + 20, 900, 40, 90);
    for (let k = 0; k < 40; k++) f(k % 3 ? '#4dffb8' : '#3fe0ff', x + 24 + (k % 8) * 4, 906 + ((k / 8) | 0) * 14, 2, 1);
  });
  f('#2a2e40', 0, 1010, W, 50);
  each(14, (x) => f('#f0c030', x, 1010, 7, 5));

  // 井道：铁轨、横梁、楼层号
  f('#1c1a28', L, 0, r * 2, H);
  for (let y = 0; y < H; y += 9) f('#262435', L, y, r * 2, 1);
  for (const x of [L, Rr - 4]) {
    f('#4a4e60', x, 0, 4, H);
    f('#7a8098', x + 1, 0, 1, H);
  }
  for (let y = 30; y < H; y += 48) {
    f('#3a3e50', L, y, r * 2, 5);
    f('#5a6078', L, y, r * 2, 1);
  }
  for (const [y, s] of FLOORS) glyphs(s, 3, (u, v, w, h) => f('#8a7a48', cx - 10 + u, y + 8 + v, w, h));
}

function rideLift(dir, withCat) {
  if (ride.on) return;
  standUp();
  paintStrata();
  ride.seen ||= 0;
  Object.assign(ride, { on: true, t: 0, dir, cat: !!withCat, T: ride.seen++ < 2 ? 8.5 : 5, floor: '' });
  setPlace('lift');
  me.at = 'lift';
  me.path = [];
  me.then = null;
  if (withCat) {
    cat.path = [];
    cat.then = cat.jump = cat.on = cat.act = null;
    cat.at = 'lift';
    cat.z = 0;
  }
  room.emotes = [];
  clack(0, 0.8);
  rumble(ride.T, 170, 0.8, 0.8);
  rumble(ride.T, 900, 0.05, 0.8, 'bandpass');
  document.body.classList.add('lift');
}
function stepLift(dt) {
  if (!ride.on) return;
  const was = ride.t;
  ride.t = Math.min(ride.T, ride.t + dt);
  if (Math.floor(was * 2.6) !== Math.floor(ride.t * 2.6)) clack(0, 0.12);
  const y = liftDepth();
  for (const [a, s] of FLOORS) if (y >= a - 4) ride.next = s;
  if (ride.next !== ride.floor) {
    ride.floor = ride.next;
    beep(660, 0.05, 0.03);
  }
  if (ride.t >= ride.T) {
    ride.on = false;
    fade(ride.dir > 0 ? arriveBase : arriveHome);
  }
}
const liftDepth = () => {
  const p = ride.t / ride.T,
    e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2,
    k = ride.dir > 0 ? e * 0.55 + p * 0.45 : 1 - (e * 0.55 + p * 0.45);
  return LIFT.top - 78 + k * (LIFT.end - LIFT.top);
};
function renderLift() {
  const g = G,
    { w, h } = view,
    y = liftDepth(),
    t = room.t,
    sway = Math.round(Math.sin(t * 7) * 0.6),
    sx = Math.round(w / 2 - LIFT.cx),
    cy = Math.round(h * 0.56), // 轿厢地板在屏幕上的高度
    sy = Math.round(cy - 78 - y);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#0c0a16';
  g.fillRect(0, 0, w, h);
  g.drawImage(liftC.canvas, sx, sy);
  // 剖面图上面是屋顶和下雨的夜空
  if (sy > 0) {
    const sky = ['#120f2c', '#1b1740', '#2a2055', '#432a68'];
    sky.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, Math.round((sy * i) / 4), w, Math.ceil(sy / 4) + 1);
    });
    for (let i = 0; i * 26 < w; i++) {
      const b = 24 + hash(i, 171) * 60;
      g.fillStyle = i & 1 ? '#1a1538' : '#221a46';
      g.fillRect(i * 26, sy - b, 26, b);
      g.fillStyle = '#ffcf7a';
      for (let k = 0; k < 9; k++)
        if (hash(i, k) > 0.5) g.fillRect(i * 26 + 4 + (k % 3) * 7, sy - b + 6 + ((k / 3) | 0) * 9, 3, 3);
    }
    g.fillStyle = '#b4d4ff';
    g.globalAlpha = 0.35;
    for (let i = 0; i < st.rain * 160; i++)
      g.fillRect((hash(i, 1) * w) | 0, mod(hash(i, 2) * sy + t * 260, sy) | 0, 1, 6);
    g.globalAlpha = 1;
    g.fillStyle = '#6e4229';
    g.fillRect(0, sy - 7, w, 7);
    g.fillStyle = '#96603a';
    g.fillRect(0, sy - 7, w, 2);
  }
  const X = w >> 1;
  const f = (c, x, yy, a, b) => {
    g.fillStyle = c;
    g.fillRect(X + x, cy + yy, a, b);
  };
  // 四周暗下来，视线留在货梯上
  const n0 = 12,
    band = Math.ceil(w / 2 / n0) - 2;
  for (let i = 0; i < n0; i++) {
    g.fillStyle = `rgba(8,6,20,${0.66 * (1 - i / n0) ** 1.3})`;
    g.fillRect(i * band, 0, band, h);
    g.fillRect(w - (i + 1) * band, 0, band, h);
  }
  // 钢缆
  f('#8a92a8', -3, -cy, 1, cy - 66);
  f('#5a6078', 2, -cy, 1, cy - 66);
  // 轿厢
  const c = sway;
  f('#2a2e3c', -31 + c, -68, 62, 4);
  f('#c9a34a', -31 + c, -64, 62, 2);
  f('#5d6a72', -30 + c, -62, 60, 62);
  for (let i = -30; i < 30; i += 6) f('#4b575f', i + c, -62, 1, 62);
  f('#c9a34a', -30 + c, -24, 60, 2);
  f('#8a7030', -30 + c, -22, 60, 1);
  const flick = (Math.sin(t * 2.3) > 0.985 || (ride.t > 0.6 && ride.t < 1.3 && Math.sin(t * 40) > 0)) && !calm;
  f(flick ? '#8a8468' : '#fff2c4', -10 + c, -62, 20, 3);
  // 楼层显示
  f('#1a1218', -12 + c, -56, 24, 11);
  glyphs(ride.floor, 1, (u, v, a, b) => f('#ff9a3f', (ride.dir > 0 ? -8 : -8) + u + c, -53 + v, a, b));
  const ar = Math.floor(t * 4) % 3;
  for (let i = 0; i < 3; i++) {
    const v = ride.dir > 0 ? -53 + ar + i : -49 - ar - i;
    f('#ff5a3f', 4 + i + c, v, 5 - i * 2, 1);
  }
  // 里面的人和猫
  const lean = sway;
  g.drawImage(humanSprite(room.outfit, 'stand', false, false, me.blink < 0.13), X - 14 + lean, cy - 25);
  if (ride.cat) {
    const c = catSprite('sit', true, t % 3.7 < 0.14);
    g.drawImage(c, X + 15 + lean - (c.width >> 1), cy + 1 - c.height);
  }
  // 地板、栅栏门
  f('#3a3e4c', -31 + c, 0, 62, 4);
  for (let i = -31; i < 31; i += 8) f('#f0c030', i + c, 1, 4, 2);
  f('#22242f', -31 + c, 4, 62, 3);
  const shut = clamp(ride.t * 2.2, 0, 1) * clamp((ride.T - ride.t) * 2.4, 0, 1),
    n = 7,
    span = 6 + shut * 54;
  g.globalAlpha = 0.6;
  for (let i = 0; i <= n; i++) {
    const x = -30 + Math.round((i / n) * span);
    f('#a8b0c0', x + c, -60, 1, 60);
    if (i < n)
      for (let k = 0; k < 3; k++) {
        const m = Math.max(1, Math.round(span / n));
        for (let q = 0; q < m; q++)
          f('#737b8e', x + q + c, -58 + k * 10 + Math.round((q / m) * 5) * (k & 1 ? 1 : -1) + 5, 1, 1);
      }
  }
  g.globalAlpha = 1;
  f('#2a2e3c', -32 + c, -66, 2, 72);
  f('#2a2e3c', 30 + c, -66, 2, 72);
  // 每经过一层，外面的光扫过轿厢
  const pass = mod(y, 96);
  if (pass < 26) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.16 * (1 - Math.abs(pass - 13) / 13);
    f('#ffd9a0', -30 + c, -62 + Math.round((ride.dir > 0 ? 1 - pass / 26 : pass / 26) * 50), 60, 12);
  }
  g.globalCompositeOperation = 'lighter';
  light(g, X + c, cy - 40, 60, '#ffcf80', flick ? 0.12 : 0.34);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

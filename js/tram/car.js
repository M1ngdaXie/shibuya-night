// 车厢里：木头墙、绿绒长椅、猫头吊环、中吊广告、驾驶室，还有同车的人
const CAR = { L: 748, seat: 36 };
const WINS = [
  [76, 96],
  [180, 96],
  [380, 96],
  [484, 96],
]; // 窗的位置和宽
const DOORS2 = [
  [290, 76],
  [592, 60],
];
const SEATS = [...Array(6)].map((_, i) => 92 + i * CAR.seat).concat([...Array(6)].map((_, i) => 396 + i * CAR.seat));
const ME_SEAT = 7;
const cabin = { g: null, h: 0, riders: [], me: null, cat: null, t: 0, beads: [] };
const lay = (h) => {
  const fy = h - Math.round(26 + (h - 180) * 0.12);
  return { top: Math.round(h * 0.13), wT: Math.round(h * 0.13) + 13, wB: fy - 46, back: fy - 44, seat: fy - 23, fy };
};
function paintCabin(h) {
  if (cabin.g && cabin.h === h) return;
  cabin.h = h;
  const g = (cabin.g = canvas(CAR.L, h)),
    f = art(g),
    { L } = CAR,
    { top, wT, wB, back, seat, fy } = lay(h);
  // 木板墙
  f('#b97a48', 0, 0, L, h);
  for (let x = 0; x < L; x += 9) f('#a86c3e', x, top, 1, h - top);
  for (let i = 0; i < 900; i++)
    f(hash(i, 1) > 0.5 ? '#c4854f' : '#ad7040', hash(i, 2) * L, top + hash(i, 3) * (h - top), 1, 3 + hash(i, 4) * 9);
  // 天花板
  f('#f4e8d0', 0, 0, L, top);
  f('#fffaf0', 0, 0, L, 3);
  f('#dccbaa', 0, top - 4, L, 4);
  f('#8a5636', 0, top, L, 3);
  for (let x = 40; x < L; x += 88) f('#e4d4b4', x, 3, 1, top - 7);
  // 窗：上面一格小气窗，下面一整块
  const sash = (x, w, y0, y1) => {
    f('#6e4229', x - 5, y0 - 5, w + 10, y1 - y0 + 10);
    f('#d9a066', x - 3, y0 - 3, w + 6, y1 - y0 + 6);
    f('#8a5636', x - 1, y0 - 1, w + 2, y1 - y0 + 2);
    g.clearRect(x, y0, w, y1 - y0);
  };
  const trans = wT + Math.round((wB - wT) * 0.2);
  for (const [x, w] of WINS) {
    sash(x, w, wT, wB);
    f('#d9a066', x, trans, w, 4);
    f('#8a5636', x, trans + 4, w, 1);
    f('#d9a066', x + w / 2 - 1, wT, 3, trans - wT);
    f('#c8a050', x + w / 2 - 6, trans + 1, 12, 2);
    // 窗台
    f('#e8b478', x - 6, wB, w + 12, 3);
    f('#8a5636', x - 6, wB + 3, w + 12, 2);
  }
  // 门
  for (const [x, w] of DOORS2) {
    f('#5a3420', x - 6, top + 2, w + 12, fy - top - 2);
    g.clearRect(x, top + 6, w, fy - top - 6);
  }
  // 长椅
  for (const [x, w] of [
    [72, 212],
    [376, 212],
  ]) {
    f('#5a3420', x - 4, back - 2, w + 8, fy - back + 2);
    f('#3f7a5a', x, back, w, seat - back);
    f('#5a9a74', x, back, w, 3);
    f('#4a8a66', x, seat, w, 12);
    f('#6fb08a', x, seat, w, 2);
    f('#2c5a42', x, seat + 11, w, 2);
    for (let i = 0; i < 6; i++) {
      f('#2f6248', x + i * 36 - 1 + (i ? 0 : 1), back, 1, seat - back + 11);
      // 绒面上织着猫爪
      paw((a, b, ww, hh, c) => f(c, x + 13 + i * 36 + a, back + 14 - b - hh, ww, hh), 0, 0, '#57967a');
    }
    // 暖气格栅
    f('#7a4a2c', x, seat + 13, w, fy - seat - 13);
    for (let u = 6; u < w - 4; u += 5) f('#4a2c1c', x + u, seat + 15, 3, fy - seat - 17);
    // 两头的扶手
    for (const u of [x - 5, x + w + 1]) {
      f('#c8a050', u, top + 3, 3, fy - top - 3);
      f('#ffe8a0', u, top + 3, 1, fy - top - 3);
    }
  }
  // 地板：深色木条和一串猫脚印
  f('#6a4630', 0, fy, L, h - fy);
  f('#4a2f22', 0, fy, L, 2);
  for (let y = fy + 5, k = 0; y < h; y += 6, k++) {
    f('#5c3c2a', 0, y, L, 1);
    for (let x = (k & 1) * 30; x < L; x += 62) f('#5c3c2a', x, y, 1, 6);
  }
  for (let i = 0; i < 26; i++)
    paw((a, b, w, hh, c) => f(c, 306 + i * 13 + a, fy + 13 + (i & 1) * 6 - b - hh + 6, w, hh), 0, 0, '#a87a50');
  // 门边的木台阶
  for (const [x, w] of DOORS2) (f('#ffd23f', x, fy + 1, w, 2), f('#8a5a3a', x, fy + 3, w, 3));
  // 车头驾驶室
  const cx = 664;
  f('#6e4229', cx, top + 2, 4, fy - top);
  f('#4a5a50', cx + 4, top + 3, L - cx - 4, fy - top - 3);
  f('#5f7466', cx + 4, top + 3, L - cx - 4, 2);
  sash(cx + 16, 56, wT + 2, wB - 14);
  f('#3a4640', cx + 8, wB - 6, 74, fy - wB + 6);
  f('#8aa090', cx + 8, wB - 6, 74, 2);
  for (const [u, c] of [
    [14, '#e8303f'],
    [22, '#ffd23f'],
    [30, '#4dffb8'],
  ])
    f(c, cx + u, wB, 4, 3);
  for (const u of [44, 60]) {
    for (let y = -6; y <= 6; y++) {
      const w = Math.sqrt(40 - y * y);
      f('#f4ecd8', cx + u - w + 6, wB + 7 + y, w * 2, 1);
    }
    f('#2a2430', cx + u + 5, wB + 2, 1, 6);
  }
  // 车尾
  f('#6e4229', 58, top + 2, 4, fy - top);
  f('#a06a40', 0, top + 3, 58, fy - top - 3);
  sash(10, 36, wT + 4, wB - 10);
  f('#c8303f', 14, wB + 4, 12, 20);
  f('#ffffff', 16, wB + 10, 8, 3);
  f('#2a2430', 17, wB + 1, 6, 3);
  const c = pixText('灭火器', 9, '#6e4229');
  g.drawImage(c, 8, wB - 9);
  // 墙上的牌子
  const sign = (x, y, s, bg, col) => {
    const im = pixText(s, 9, col);
    f('#5a3420', x - 1, y - 1, im.width + 6, 15);
    f(bg, x, y, im.width + 4, 13);
    g.drawImage(im, x + 2, y);
  };
  sign(294, top + 8, '请让座给猫', '#fffaf0', '#c8303f');
}

// ---------- 同车的人 ----------
const TALES = [
  ['抱着吉他包的人在打节拍：“今天台下有三个人，其中一个是我妈。”', 'c6'],
  ['加班到现在的上班族：“末班车是我的朋友。”', 'c1'],
  ['抱着花的人：“没送出去。不过花还是好看的。”', 'c2'],
  ['学生在背单词：“umbrella，雨伞。umbrella，雨伞……”', 'c3'],
  ['老爷爷：“我坐这趟车六十年啦，它以前是绿色的。”', 'g2'],
  ['护士刚下夜班：“今天接生了两个小朋友。”', 'c4'],
  ['戴耳机的人摘下一边：“你也喜欢坐到终点吗？”', 'c0'],
  ['拉面店的学徒，身上有汤的味道：“明天终于可以碰面条了。”', 'g0'],
  ['画画的人在速写本上画小花，画得很像', 'c7'],
  ['她对着手机小声说：“快到了，给我留盏灯。”', 'c5'],
  ['一个人睡得很沉，手里还攥着车票', 'g3'],
  ['他在看窗外：“每扇亮着的窗，里面都有人在等谁吧。”', 'g1'],
];
let taleN = 0;
function newRider(seat, walking) {
  const n = taleN++ % TALES.length,
    r = Math.random();
  return {
    o: TALES[n][1],
    say: TALES[n][0],
    seat,
    x: walking ? DOORS2[0][0] + 38 : SEATS[seat],
    to: SEATS[seat],
    sit: !walking,
    act: n === 10 || r < 0.3 ? 'nap' : r < 0.6 ? 'phone' : r < 0.75 ? 'book' : 'look',
    ph: rnd(9),
    legs: 1 + ((Math.random() * 3) | 0), // 还坐几站
    flip: Math.random() < 0.5,
  };
}
const seatFree = (s) =>
  s !== cabin.me.seat && s !== cabin.cat.seat && !cabin.riders.some((r) => r.seat === s && !r.off);
function boardCabin() {
  cabin.me = { seat: ME_SEAT, x: SEATS[ME_SEAT], to: SEATS[ME_SEAT], sit: true, ph: 0, flip: false };
  cabin.cat = { seat: ME_SEAT + 1, x: SEATS[ME_SEAT + 1], pose: 'sit', wait: 8, pet: 0 };
  cabin.riders = [];
  cabin.ke = null;
  taleN = (Math.random() * TALES.length) | 0;
  for (const s of [0, 2, 3, 5, 10]) cabin.riders.push(newRider(s));
}
// 开门：有人下，有人上
function doorsOpen(l) {
  for (const r of cabin.riders)
    if (!r.ke && (--r.legs <= 0 || l.id === 'bridge'))
      Object.assign(r, { off: true, sit: false, to: DOORS2[r.x > 500 ? 1 : 0][0] + 34 });
  if (isLast(l)) return;
  const late = l.id === 'river';
  if (late) {
    // 过桥前那一站，便利店下班的人上来了
    const s = [9, 10, 6, 11, 5].find(seatFree);
    if (s !== undefined && !cabin.riders.some((r) => r.ke)) {
      cabin.riders.push({
        ke: true,
        o: 'clerk',
        seat: s,
        x: DOORS2[1][0] + 30,
        to: SEATS[s],
        sit: false,
        act: 'look',
        ph: 0,
        legs: 99,
        flip: true,
        say: '',
      });
      setTimeout(
        () =>
          tram.on &&
          say2(bag.read ? '小克上车了，手里提着一袋关东煮：“真巧。”' : '便利店的小克上车了。他看见你，点了点头'),
        3600,
      );
    }
  }
  const n = late ? 1 : 2;
  for (let i = 0; i < n; i++) {
    const free = SEATS.map((_, s) => s).filter(seatFree);
    if (free.length > 3) cabin.riders.push(newRider(pick(free), true));
  }
}
const KE = [
  '小克：“下班了。这趟车的灯，比店里的好看。”',
  '小克：“桥上信号不好。正好，什么都不用想。”',
  '小克：“你看，东京塔。从 B7 可看不见这个。”',
  '小克：“小花占了两个座位，没人有意见。”',
  '小克：“关东煮吃吗？多给你留了一块萝卜。”',
];
let keN = 0;
function stepCabin(dt) {
  const C = cabin,
    T = tram;
  C.t += dt;
  const move = (o) => {
    if (Math.abs(o.x - o.to) < 1.5) {
      o.x = o.to;
      return true;
    }
    o.flip = o.to < o.x;
    o.x += Math.sign(o.to - o.x) * 46 * dt;
    o.ph += dt * 7;
    return false;
  };
  for (const r of C.riders) {
    if (move(r)) {
      if (r.off) r.gone = T.stop > 0 || r.gone;
      else if (!r.sit) r.sit = true;
    }
    if (r.off && r.gone) r.fade = (r.fade ?? 1) - dt * 2;
  }
  C.riders = C.riders.filter((r) => !(r.fade < 0));
  if (move(C.me)) C.me.sit = true;
  const c = C.cat;
  c.pet = Math.max(0, c.pet - dt);
  if ((c.wait -= dt) < 0) {
    c.wait = rnd(10, 22);
    c.pose = pick(['sit', 'loaf', 'sleep', 'sleep']);
  }
  // 玻璃上的雨：车越快，水痕越斜
  const rain = xmas() ? 0 : T.rain,
    W = CAR.L,
    H = lay(T.h);
  if (C.beads.length < 26 + rain * 150 && rain > 0.03)
    C.beads.push({
      x: rnd(W),
      y: H.wT + rnd(H.wB - H.wT) * 0.8,
      r: rnd() < 0.2 ? 2 : 1,
      s: rnd(0.4, 1.4),
      life: rnd(1, 9),
      go: false,
    });
  for (const b of C.beads) {
    if ((b.life -= dt * (0.4 + T.v / 90)) < 0) b.go = true;
    if (b.go) {
      b.x -= T.v * 0.62 * b.s * dt;
      b.y += (16 + T.v * 0.12) * b.s * dt;
    }
  }
  C.beads = C.beads.filter((b) => b.y < H.wB && b.x > 0);
}
function sitter(g, o, y) {
  const s = 2,
    x = Math.round(o.x);
  if (o.fade !== undefined) g.globalAlpha = Math.max(0, o.fade);
  if (!o.sit) {
    const { fy } = lay(tram.h);
    person2(g, o.o, x, fy + 8, null, o.flip, false, o.ph);
    if (o.ke) bagOf(g, x + (o.flip ? -20 : 14), fy - 10);
    g.globalAlpha = 1;
    return;
  }
  const nap = o.act === 'nap',
    t = cabin.t + o.ph,
    im = humanSprite(o.o, 'sit', false, o.flip, nap || t % 4.3 < 0.13),
    nod = nap ? Math.round(Math.max(0, Math.sin(t * 0.9)) * 2) : 0,
    lean = Math.round(tram.sway * (nap ? 1.6 : 1)),
    top = y - im.height * s;
  g.fillStyle = 'rgba(20,30,20,.28)';
  g.fillRect(x - 15, y - 3, 32, 4);
  // 头和身子分开画，打瞌睡时只有头往下点
  g.drawImage(im, 0, 14, im.width, im.height - 14, x - 8 * s, top + 14 * s, im.width * s, (im.height - 14) * s);
  g.drawImage(im, 0, 0, im.width, 14, x - 8 * s + lean, top + nod * s, im.width * s, 14 * s);
  const f = art(g);
  if (o.act === 'phone') {
    f('#1c1a2c', x - 5, y - 15, 8, 11);
    f(['#9fdcff', '#ffe0a0', '#d8b8ff'][Math.floor(t / 3) % 3], x - 4, y - 14, 6, 9);
    g.globalCompositeOperation = 'lighter';
    light(g, x, y - 20, 18, '#9fdcff', 0.3);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  } else if (o.act === 'book') {
    f('#d9705f', x - 9, y - 14, 18, 10);
    f('#fffaf0', x - 7, y - 15, 14, 3);
    f('#b0503f', x, y - 14, 1, 10);
  } else if (nap && t % 2.4 < 1.5) {
    const p = (t % 2.4) / 1.5;
    g.globalAlpha = 1 - p;
    g.drawImage(EMOTE.z, 0, 0, 4, 4, x + 13 + p * 6, top - 2 - p * 12, 8, 8);
    g.globalAlpha = 1;
  }
  if (o.ke) bagOf(g, x + 12, y - 12);
  if (o.ke && xmas()) g.drawImage(HAT, x - 9 + lean, top - 8, 18, 14);
  g.globalAlpha = 1;
}
function bagOf(g, x, y) {
  const f = art(g);
  f('#f4f8fc', x, y, 12, 13);
  f('#3f8fd8', x, y + 4, 12, 4);
  f('#dfe6f0', x + 2, y - 4, 1, 4);
  f('#dfe6f0', x + 9, y - 4, 1, 4);
  for (let i = 0; i < 4; i++) {
    const p = (cabin.t * 0.5 + i / 4) % 1;
    g.globalAlpha = 0.4 * (1 - p);
    f('#ffffff', x + 5 + Math.sin(p * 6 + i) * 3, y - 4 - p * 14, 2, 3);
  }
  g.globalAlpha = 1;
}

function drawCabin(g, w, h, t) {
  paintCabin(h);
  const T = tram,
    X = Math.round(T.x),
    f = art(g),
    { top, wT, wB, back, seat, fy } = lay(h),
    bump = calm ? 0 : Math.round(Math.sin(t * 13) * 0.55 * (T.v / 140));
  // 玻璃：雨珠和映出来的车灯
  for (const b of cabin.beads) {
    const x = Math.round(b.x - X);
    if (x < -30 || x > w) continue;
    if (b.go) {
      g.fillStyle = 'rgba(200,220,255,.26)';
      const k = T.v * 0.62,
        d = 16 + T.v * 0.12;
      for (let q = 1; q < 12; q++) g.fillRect(Math.round(x + (q * k) / 14), Math.round(b.y - (q * d) / 14), 2, 1);
    }
    g.fillStyle = 'rgba(232,242,255,.8)';
    g.fillRect(x, b.y | 0, b.r, b.r);
  }
  g.fillStyle = 'rgba(255,220,160,.07)';
  for (let i = 0; i < 5; i++) for (const [x, ww] of WINS) (g.fillRect(x - X + 8 + i * 6, wT, 3, wB - wT), ww);
  g.drawImage(cabin.g.canvas, X, 0, w, h, 0, bump, w, h);
  g.save();
  g.translate(-X, bump);
  // 自动门：从门上的窗也看得到外面
  for (const [x, ww] of DOORS2) doorPair(g, f, x, ww, h, T.door);
  // 驾驶员
  const dx = 700,
    im = humanSprite('driver', 'stand', true, false, false);
  g.drawImage(im, 0, 0, 17, 22, dx - 16, wB - 40, 34, 44);
  f('#2a3458', dx - 15, wB - 43, 30, 8);
  f('#ffd23f', dx - 15, wB - 36, 30, 2);
  f('#2a3458', dx - 12, wB - 48, 5, 6);
  f('#2a3458', dx + 6, wB - 48, 5, 6);
  // 乘客、你和小花，都坐在长椅上
  const y = seat + 9;
  for (const r of cabin.riders) if (r.sit) sitter(g, r, y);
  const M = cabin.me,
    c = cabin.cat;
  M.o = room.outfit;
  if (M.sit) sitter(g, M, y);
  const cs = catSprite(c.pose, false, c.pet > 0 || (c.pose !== 'sleep' && t % 4 < 0.14)),
    breath = c.pose === 'sleep' && Math.sin(t * 1.9) > 0 ? 1 : 0,
    cy = seat + 5 - cs.height * 2;
  f('rgba(20,30,20,.28)', c.x - 15, seat + 2, 32, 4);
  g.drawImage(cs, Math.round(c.x - cs.width), cy + breath, cs.width * 2, cs.height * 2 - breath);
  if (xmas() && HEAD_AT[c.pose])
    g.drawImage(HAT, Math.round(c.x - cs.width + (HEAD_AT[c.pose][0] - 4) * 2), cy - 6, 18, 14);
  if (c.pet > 0) g.drawImage(EMOTE.heart, c.x - 4, cy - 12 - (1.4 - c.pet) * 10, 14, 12);
  // 站着、走着的人在前面
  for (const r of cabin.riders) if (!r.sit) sitter(g, r, y);
  if (!M.sit) sitter(g, M, y);
  drawHangers(g, f, h, t, top);
  // 车灯：圆圆的奶白色灯罩
  for (const x of [120, 230, 328, 424, 534, 622]) {
    f('#c8a050', x - 5, 0, 10, 3);
    for (let v = 0; v < 9; v++) {
      const q = Math.sqrt(1 - ((v - 2) / 7) ** 2) * 9;
      f(v < 3 ? '#fff4d8' : '#fffdf0', x - q, 3 + v, q * 2, 1);
    }
  }
  g.restore();
  // 光线：暖黄的车厢，隧道和错车时会闪
  const L = legAt(T.D).id === 'tunnel' ? 0.1 : 0;
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 1;
  f(L ? '#e8d0b8' : '#f4e2cc', 0, 0, w, wT - 5);
  for (let i = 0; i < 12; i++) f(`rgba(70,40,60,${0.035})`, 0, fy - 40 + i * 7, w, h);
  g.globalCompositeOperation = 'lighter';
  for (const x of [120, 230, 328, 424, 534, 622]) light(g, x - X, 16, 80, '#ffcf80', 0.3);
  if (T.flash > 0.02) {
    g.globalAlpha = T.flash * 0.4;
    f('#fff0c0', 0, 0, w, h);
  }
  // 霓虹从窗口照进来，在地板上慢慢滑过去
  const hue = {
    shibuya: ['#ff4f9a', '#3fe0ff', '#ffd23f'],
    homes: ['#ffb870', '#ffd890', '#ffb870'],
    river: ['#6fa8ff', '#ffd890', '#6fa8ff'],
    bridge: ['#7fffd0', '#9fb8ff', '#ff9ad0'],
    sea: ['#5f7fd0', '#5f7fd0', '#fff0b0'],
    tunnel: ['#ff9a4a', '#ff9a4a', '#ff9a4a'],
  }[legAt(T.D).id];
  for (let i = 0; i < 4; i++) {
    const x = mod(i * 210 - T.D * 0.8, 840) - 90;
    light(g, x, fy + 6, 60, hue[i % 3], 0.22);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
function doorPair(g, f, x, w, h, open) {
  const { top, wB, fy } = lay(h),
    half = w / 2,
    s = Math.round(open * (half - 5)),
    y0 = top + 6,
    H = fy - y0;
  // 门洞外面：站台
  f('#1c1a34', x, wB, w, fy - wB);
  if (open > 0) {
    f('#8a7a68', x, wB, w, fy - 18 - wB);
    f('#b0a898', x, fy - 18, w, 18);
    f('#ffd23f', x, fy - 9, w, 3);
    g.globalCompositeOperation = 'lighter';
    light(g, x + half, y0 + 26, 40, '#ffd890', 0.7);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  for (const d of [0, 1]) {
    const X = x + (d ? half + s : -s),
      a = Math.max(x, X),
      b = Math.min(x + w, X + half);
    if (b <= a) continue;
    g.save();
    g.beginPath();
    g.rect(a, y0, b - a, H);
    g.clip();
    // 门框和下半截木板，中间的玻璃是透的
    const gy = y0 + 10,
      gh = wB - y0 - 16;
    f('#c98d58', X, y0, half, 10);
    f('#c98d58', X, y0, 7, H);
    f('#c98d58', X + half - 7, y0, 7, H);
    f('#c98d58', X, gy + gh, half, H - gh - 10);
    f('#e8b478', X, y0, 2, H);
    f('#8a5636', X + half - 2, y0, 2, H);
    f('#6e4229', X + 5, gy - 2, half - 10, 2);
    f('#6e4229', X + 5, gy + gh, half - 10, 2);
    f('#6e4229', X + 5, gy, 2, gh);
    f('#6e4229', X + half - 7, gy, 2, gh);
    f('rgba(150,170,230,.1)', X + 7, gy, half - 14, gh);
    for (let i = 0; i < 6; i++) f('rgba(255,255,255,.12)', X + 9 + i, y0 + 14 + i * 9, 3, 9);
    f('#a86f42', X + 5, wB + 6, half - 10, fy - wB - 12);
    f('#ffe8a0', d ? X + 2 : X + half - 5, wB - 18, 3, 12);
    g.restore();
  }
}
// 吊环和中吊广告，跟着车一起晃
function drawHangers(g, f, h, t, top) {
  const T = tram,
    y0 = top + 6;
  f('#c8a050', 66, y0 - 2, 222, 2);
  f('#c8a050', 370, y0 - 2, 222, 2);
  const swing = clamp(-T.acc * 0.012, -0.5, 0.5);
  for (let i = 0; i < 12; i++) {
    const x = SEATS[i],
      a = swing + Math.sin(t * 2.3 + i * 0.7) * (0.03 + T.v * 0.0006),
      n = 17;
    for (let q = 0; q < n; q++) f(q < 3 ? '#8a6a48' : '#e8dcc4', Math.round(x + Math.sin(a) * q), y0 + q, 2, 1);
    // 猫头形状的环
    const cx = Math.round(x + Math.sin(a) * (n + 6)),
      cy = y0 + n + 4;
    f('#fffaf0', cx - 6, cy - 4, 3, 4);
    f('#fffaf0', cx + 5, cy - 4, 3, 4);
    f('#ff9ab0', cx - 5, cy - 2, 1, 2);
    f('#ff9ab0', cx + 6, cy - 2, 1, 2);
    for (let q = 0; q < 26; q++) {
      const b = (q / 26) * 6.283;
      f(
        q > 6 && q < 16 ? '#e8d8c0' : '#fffaf0',
        Math.round(cx + Math.cos(b) * 6),
        Math.round(cy + 4 + Math.sin(b) * 5.4),
        2,
        2,
      );
    }
  }
  // 中吊广告
  const ads = [
    [174, '#2f86dc', '全天营业', 'HANA MART', '#ffffff'],
    [478, '#1a1f2c', '今夜漂移', '86 GO', '#ff7a2f'],
  ];
  for (const [x, c, s, k, e] of ads) {
    const a = Math.round((swing + Math.sin(t * 2 + x) * 0.02) * 14);
    f('#8a90a8', x - 20, 1, 1, 7);
    f('#8a90a8', x + 20, 1, 1, 7);
    f('#fffaf0', x - 31 + a, 6, 62, 28);
    f(c, x - 29 + a, 8, 58, 24);
    const im = pixText(s, 12, '#ffffff');
    g.drawImage(im, Math.round(x - im.width / 2) + a, 8);
    g.fillStyle = e;
    glyphs(k, 1, (u, v, ww, hh) => g.fillRect(x + a - k.length * 2 + u, 25 + v, ww, hh));
  }
  // 门上的线路图：五颗灯，亮到哪一站
  const [dx] = DOORS2[0],
    y = top + 9;
  f('#1a1c2c', dx + 2, y - 2, 72, 11);
  const id = legAt(T.D).id,
    n = Math.max(
      0,
      LINE.findIndex((l) => l.id === id),
    );
  for (let i = 0; i < 5; i++) {
    if (i < 4) f(i < n ? '#ffb84a' : '#4a4c68', dx + 10 + i * 14, y + 3, 11, 1);
    f(i < n ? '#ffb84a' : i === n && t % 1 < 0.6 ? '#ff5f4a' : '#6a6c88', dx + 6 + i * 14, y + 1, 5, 5);
  }
}

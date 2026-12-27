// 地下基地：绘制、灯光、列车、点击、进出
function buildBase() {
  if (base.ready) return;
  buildHide();
  buildPosters();
  base.items = Object.entries(HIDE_ITEMS).map(([id, def]) => ({ id, def, x: def.x, y: def.y }));
  base.ready = true;
}

// ---------- 进出 ----------
function arriveBase() {
  document.body.classList.remove('lift');
  document.body.classList.add('base');
  buildBase();
  base.first = !base.seen;
  base.seen = true;
  setPlace('base');
  Object.assign(me, {
    at: 'base',
    x: -12,
    y: GATE.y + 12,
    z: 0,
    dir: 0,
    path: [
      [14, GATE.y + 12],
      [40, GATE.y + 4],
    ],
    act: null,
    seat: null,
  });
  me.then = () => {
    base.gate = 0;
    note(
      base.first
        ? '涩谷地下七层。上面没有人知道这里'
        : pick(['机柜还在转。欢迎回来', '屏幕都亮着，一切正常', '这里永远是凌晨三点']),
    );
  };
  if (cat.at === 'lift') catArrive();
  else base.catIn = rnd(12, 24);
  base.due = true;
  scrT = 0;
  base.train.wait = base.first ? 9 : rnd(6, 20);
  room.follow = true;
  Object.assign(cam, roomCamTarget(), { vx: 0, vy: 0 });
  beep(880, 0.3, 0.05);
  setTimeout(() => beep(698, 0.5, 0.05), 160);
}
function catArrive() {
  Object.assign(cat, {
    at: 'base',
    x: -8,
    y: GATE.y + 18,
    z: 0,
    on: null,
    act: null,
    jump: null,
    pose: 'walk',
    dir: 0,
  });
  cat.path = [[16, GATE.y + 18]];
  cat.then = () => {
    cat.pose = 'sit';
    cat.wait = 0.4;
  };
}
// 从地下的街机进的游戏，退出后还站在街机前
function backToBase() {
  enterRoom();
  if (base.withCat) cat.at = 'lift';
  arriveBase();
  const [x, y, dir] = besides(item('arcade'));
  Object.assign(me, { x, y, dir, path: [], then: null });
  if (base.withCat) Object.assign(cat, { x: 110, y: 76, path: [], then: null, pose: 'sit', wait: 3 });
  Object.assign(cam, roomCamTarget());
  note(base.out ? '涩谷还亮着，或者还黑着。都由你说了算' : '街机屏幕上还闪着你的分数');
  base.out = false;
  $('home').textContent = '回家';
}
function leaveBase() {
  goTo(12, GATE.y + 12, () => {
    me.path = [[-12, GATE.y + 12]];
    me.then = () => rideLift(-1, cat.at === 'base');
  });
}
function arriveHome() {
  document.body.classList.remove('lift', 'base');
  setPlace('home');
  Object.assign(secret, { k: 1, open: true, t: -1, closing: false });
  Object.assign(me, {
    at: 'home',
    x: NOOK.x + 8,
    y: -12,
    z: 0,
    dir: 1,
    act: null,
    seat: null,
    path: [
      [NOOK.x + 8, 6],
      [NOOK.x + 4, 30],
    ],
  });
  me.then = () => {
    closeSecret();
    note('书架滑回原位，好像什么都没发生过');
  };
  if (cat.at === 'lift') {
    Object.assign(cat, {
      at: 'home',
      x: NOOK.x + 17,
      y: -8,
      z: 0,
      on: null,
      act: null,
      jump: null,
      pose: 'walk',
      wait: 1,
    });
    cat.path = [
      [NOOK.x + 17, 6],
      [NOOK.x + 20, 34],
    ];
    cat.then = () => (cat.pose = 'sit');
  }
  room.follow = true;
  Object.assign(cam, roomCamTarget(), { vx: 0, vy: 0 });
  beep(880, 0.3, 0.05);
}
// 不管人在哪，立刻回到小屋的状态。回家、进游戏时用
function resetPlace() {
  if (ctl.open) closeConsole();
  ride.on = false;
  closeCard();
  closeGlass();
  closeTram();
  $('where').hidden = true;
  if (room.at === 'shop') {
    room.wide = shop.wide;
    $('fit').textContent = room.wide ? '贴近' : '全屋';
  }
  $('out').textContent = '出门';
  document.body.classList.remove('lift', 'base', 'shop', 'park');
  if (!room.home) return;
  setPlace('home');
  base.hack = 0;
  Object.assign(secret, { k: 0, open: false, t: -1, closing: false, pull: 0, dust: [] });
  if (cat.at !== 'home' || cat.act === 'lift')
    Object.assign(cat, {
      at: 'home',
      x: 126,
      y: 126,
      z: 0,
      on: null,
      act: null,
      jump: null,
      then: null,
      path: [],
      pose: 'sit',
      wait: 2,
    });
  me.at = 'home';
}

// ---------- 更新 ----------
function stepBase(dt) {
  base.t += dt;
  // 路口照常运转，屏幕上才有真的车和人
  stepSignal(dt);
  stepCars(dt, st.wet);
  stepPeople(dt, st.rain);
  stepDrift(dt, st.wet);
  stepScreens(dt);
  base.hack = me.act === 'hack' ? base.hack + dt : 0;
  if (cat.at === 'home') {
    upstairs(() => stepCat(dt));
    if ((base.catIn -= dt) < 0) {
      upstairs(leaveSpot);
      catArrive();
      beep(698, 0.4, 0.04);
      clack(0, 0.4);
      note('叮。货梯门开了，小花自己坐电梯下来了');
    }
  }
  const T = base.train;
  if (!T.on) {
    if ((T.wait -= dt) < 0) {
      Object.assign(T, { on: true, dir: Math.random() < 0.5 ? 1 : -1, v: rnd(170, 210), t: 0 });
      T.x = T.dir > 0 ? -520 : TUN.w + 190;
      rumble(5.4, 210, 1.5, 1.9);
      rumble(4.6, 1100, 0.09, 1.9, 'bandpass', 0.4);
      for (let i = 0; i < 9; i++) for (const k of [0, 0.09]) clack(1.7 + i * 0.27 + k, 0.16);
    }
  } else {
    T.x += T.dir * T.v * dt;
    if (T.x > TUN.w + 260 || T.x < -580) {
      T.on = false;
      T.wait = rnd(22, 45);
    }
  }
  // 列车正对着窗时，屋子跟着抖
  const over = T.on && T.x < TUN.w + 30 && T.x + 330 > -30;
  base.shake += ((over ? 1 : 0) - base.shake) * Math.min(1, dt * 5);
  if (over && !T.said) {
    T.said = true;
    if (here(cat) && !cat.jump && Math.random() < 0.5) emote('bang', cat);
  }
  if (!T.on) T.said = false;
}

// ---------- 灯光 ----------
function basePath(g, ox, oy) {
  const p = (x, y, z) => [x - y + ox, (x + y) / 2 - z + oy],
    { w, d, h } = BASE;
  g.beginPath();
  for (const q of [p(-7, d, h), p(-7, -7, h), p(w, -7, h), p(w, -7, -1), p(w, d, -14), p(-7, d, -8)]) g.lineTo(...q);
  g.closePath();
}
const SCREEN_HUE = ['#6a8aff', '#ffb070', '#a07aff', '#4dff9a', '#5a9aff', '#ff5fb0', '#5fc8ff', '#a08aff', '#4dffa8', '#7a9aff'];
function lightBase(g, ox, oy) {
  const L = lightC,
    t = base.t,
    { w, h } = view,
    P3 = (x, y, z) => [x - y + ox, (x + y) / 2 - z + oy],
    dip = 1 - base.shake * (calm ? 0.05 : 0.22) * (0.5 + 0.5 * Math.sin(t * 31));
  L.globalCompositeOperation = 'source-over';
  L.globalAlpha = 1;
  L.fillStyle = '#fff';
  L.fillRect(0, 0, w, h);
  L.save();
  basePath(L, ox, oy);
  L.clip();
  L.fillStyle = '#5e5c92';
  L.fillRect(0, 0, w, h);
  L.globalCompositeOperation = 'lighter';
  // 屏幕墙
  const flick = 0.92 + noise(t * 5, 2) * 0.16;
  light(L, ...P3(92, 14, 44), 120, SCREEN_HUE[SCREENS[0].ch], 0.62 * flick * dip);
  light(L, ...P3(48, 12, 60), 46, SCREEN_HUE[SCREENS[1].ch], 0.4 * dip);
  light(L, ...P3(134, 12, 60), 46, SCREEN_HUE[SCREENS[3].ch], 0.4 * dip);
  light(L, ...P3(90, 40, 4), 70, '#7fb0ff', 0.34 * flick * dip);
  // 桌下的灯带、带鱼屏、笔记本、应急灯
  for (const x of [56, 92, 128]) light(L, ...P3(x, 30, 6), 44, ['#5fd0ff', '#8a8aff', '#e08aff'][Math.floor(x / 40) - 1], 0.42 * dip);
  light(L, ...P3(94, 22, 32), 40, '#a8a0ff', 0.4 * dip);
  light(L, ...P3(72, 94, 16), 30, '#b8d0ff', 0.5);
  light(L, ...P3(8, GATE.y - 8, 82), 70, '#ff3a48', 0.15 + alarmK() * 0.6);
  // 霓虹猫
  if (base.neon) {
    light(L, ...P3(16, 6, 70), 66, '#ff5fb0', 0.7 * dip);
    light(L, ...P3(20, 30, 10), 60, '#ff5fb0', 0.4 * dip);
  }
  light(L, ...P3(4, 74, 90), 84, '#ff9ad0', 0.42 * dip);
  // 贩卖机、机柜、街机、行军床边的小灯、茶几上的笔记本
  light(L, ...P3(28, 111, 24), 62, '#ffd0d8', 0.62 * dip);
  light(L, ...P3(34, 112, 2), 40, '#e8f4ff', 0.4 * dip);
  light(L, ...P3(166, 28, 34), 56, '#3fffb0', 0.42 + noise(t * 8, 6) * 0.1);
  light(L, ...P3(174, 88, 28), 50, '#b070ff', 0.6);
  light(L, ...P3(140, 62, 28), 48, '#ffc070', 0.6 * dip);
  light(L, ...P3(24, 50, 40), 60, '#ffa860', 0.62 * dip);
  light(L, ...P3(72, 86, 14), 44, '#ffc890', 0.5);
  light(L, ...P3(166, 8, 92), 46, '#fff0dc', 0.6 * dip);
  light(L, ...P3(12, 6, 54), 26, '#e8f0ff', 0.5 * dip);
  light(L, ...P3(6, 18, 88), 30, '#ffe8c8', 0.55 * dip);
  light(L, ...P3(4, GATE.y + 13, 34), 60, '#ffe0a0', 0.85);
  light(L, ...P3(22, GATE.y + 13, 0), 40, '#ffd890', 0.45);
  // 街面漏下来的光：一束冷色，跟着霓虹变
  const { x, y } = DRAIN,
    hue = ['#8ab0ff', '#ff8ac8', '#7fe8ff'][Math.floor(t / 7) % 3];
  light(L, ...P3(x, y, 0), 54, hue, 0.5 + storm.light * 0.5);
  light(L, ...P3(x, y, 40), 40, '#8ab0ff', 0.24 + storm.light * 0.5);
  if (base.shake > 0.02) {
    // 车窗的光一格一格扫过地面
    const k = mod((base.train.x * base.train.dir) / 23, 1);
    for (let i = 0; i < 4; i++)
      light(L, ...P3(38, TUN.y + (i + (base.train.dir > 0 ? 1 - k : k)) * 19, 6), 34, '#fff0b8', base.shake * 0.55);
    light(L, ...P3(16, TUN.y + 34, 40), 80, '#ffeeb0', base.shake * 0.4);
  }
  L.restore();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 1;
  g.drawImage(L.canvas, 0, 0);
  g.globalCompositeOperation = 'source-over';
}

// ---------- 绘制 ----------
function drawBaseShadows(ox, oy) {
  use(G, ox, oy);
  for (const i of room.items) {
    const { w, d } = i.def,
      e = (a, c) =>
        flat(
          Math.max(0, i.x - a),
          Math.max(0, i.y - a),
          Math.min(BASE.w, i.x + w + a + 2),
          Math.min(BASE.d, i.y + d + a + 2),
          0,
          c,
        );
    if (i.id === 'reel' || i.id === 'bean') {
      const [s, y] = [i.x + w / 2 - i.y - d / 2 + ox, (i.x + w / 2 + i.y + d / 2) / 2 + oy];
      G.fillStyle = 'rgba(16,10,40,.3)';
      for (let q = -9; q <= 9; q++) {
        const k = Math.round(Math.sqrt(1 - (q / 9.5) ** 2) * (w * 0.86));
        G.fillRect(Math.round(s - k), Math.round(y + q + 1), k * 2, 1);
      }
      continue;
    }
    e(2, 'rgba(16,10,40,.16)');
    e(0, 'rgba(16,10,40,.26)');
  }
}
// 积水：映着屏幕的光，雨点砸出一圈圈水纹
function drawPuddle(g, ox, oy, t) {
  const { x, y } = DRAIN,
    s0 = x - y + ox,
    q0 = (x + y) / 2 + oy;
  for (let q = -13; q <= 13; q++) {
    const k = Math.sqrt(1 - (q / 13.5) ** 2) * (23 + noise(q * 0.4, 5) * 8),
      wob = Math.sin(t * 2 + q * 0.7) * 1.4;
    g.fillStyle = 'rgba(28,34,66,.5)';
    g.fillRect(Math.round(s0 - k), Math.round(q0 + q), Math.round(k * 2), 1);
    if ((q & 1) === 0) {
      g.fillStyle = q < 0 ? 'rgba(120,170,255,.5)' : 'rgba(255,110,190,.36)';
      g.fillRect(
        Math.round(s0 - k * 0.5 + wob),
        Math.round(q0 + q),
        Math.round(k * (0.5 + 0.3 * Math.sin(q * 2.1))),
        1,
      );
    }
  }
  // 排水口
  use(g, ox, oy);
  flat(x - 6, y - 6, x + 6, y + 6, 0, 'rgba(14,14,30,.75)');
  for (let i = -5; i < 6; i += 3) flat(x + i, y - 6, x + i + 1, y + 6, 0, '#707a9a');
  const rain = Math.max(0.12, st.rain);
  g.fillStyle = '#d8ecff';
  for (let i = 0; i < rain * 30; i++) {
    const k = t * (1.6 + hash(i, 5)) + hash(i, 6) * 9,
      n = Math.floor(k),
      f = k - n,
      a = hash(i, n) * 6.28,
      r = Math.sqrt(hash(n, i)) * 15,
      s = Math.round(s0 + Math.cos(a) * r * 1.3),
      q = Math.round(q0 + Math.sin(a) * r * 0.62),
      w = 1 + Math.round(f * 4);
    g.globalAlpha = 0.75 * (1 - f);
    g.fillRect(s - w, q, 1, 1);
    g.fillRect(s + w, q, 1, 1);
    if (w > 1) {
      g.fillRect(s - w + 1, q - 1, w * 2 - 1, 1);
      g.fillRect(s - w + 1, q + 1, w * 2 - 1, 1);
    }
  }
  g.globalAlpha = 1;
}
// 从头顶格栅漏下来的光柱和雨
function drawShaft(g, ox, oy, t) {
  const { x, y } = DRAIN,
    s0 = x - y + ox,
    q0 = (x + y) / 2 + oy,
    top = 128;
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const a = -20 + i * 9;
    g.fillStyle = `rgba(130,170,255,${0.07 + storm.light * 0.14})`;
    g.beginPath();
    g.moveTo(s0 + a * 0.75, q0 - top);
    g.lineTo(s0 + a * 0.75 + 5, q0 - top);
    g.lineTo(s0 + a + 6, q0 + 5);
    g.lineTo(s0 + a, q0 + 5);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  const rain = Math.max(0.12, st.rain);
  g.fillStyle = '#c8e0ff';
  for (let i = 0; i < rain * 46; i++) {
    const v = 190 + hash(i, 3) * 90,
      p = mod(t * v + hash(i, 4) * top, top),
      s = s0 + (hash(i, 1) - 0.5) * 36,
      q = q0 + (hash(i, 2) - 0.5) * 15;
    g.globalAlpha = Math.min(0.6, (p / top) * 1.2);
    g.fillRect(Math.round(s), Math.round(q - top + p), 1, 5);
  }
  g.globalAlpha = 1;
}
function drawScreenWall(g, ox, oy) {
  use(g, ox, oy);
  for (const s of SCREENS) {
    // 黑色窄边框，屏幕背后有一圈灯带
    onR(s.x - 2, s.z - 2, s.w + 4, s.h + 4, '#0b0a14');
    onR(s.x - 2, s.z + s.h + 1, s.w + 4, 1, '#54526e');
    onR(s.x - 2, s.z - 2, 1, s.h + 4, '#323046');
    onR(s.x + s.w, s.z - 1, 1, 1, '#4dffb8');
    blitFace(g, s.g.canvas, 'l', s.x, 0, s.z, ox, oy);
  }
}
// 地上的光纤：从货梯口走到控制台，数据一粒一粒跑过去
const FIBER = [
  [27, 124],
  [40, 124],
  [40, 56],
  [52, 44],
  [52, 27],
];
const FIBER_LEN = FIBER.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - FIBER[i][0], p[1] - FIBER[i][1]), 0);
function drawFiber(g, ox, oy, t) {
  let n = 0;
  for (let i = 1; i < FIBER.length; i++) {
    const [a, b] = FIBER[i - 1],
      [c, d] = FIBER[i],
      len = Math.hypot(c - a, d - b);
    for (let q = 0; q < len; q += 0.7) {
      const x = a + ((c - a) * q) / len,
        y = b + ((d - b) * q) / len,
        k = mod((n + q) / 46 - t * (base.hack ? 1.6 : 0.5), 1);
      g.fillStyle = k > 0.93 ? '#ffffff' : k > 0.8 ? '#8ff4ff' : '#1f6a8a';
      g.fillRect(Math.round(x - y) + ox, Math.floor((x + y) / 2) + oy, 1, 1);
    }
    n += len;
  }
}
// 应急灯：红光一圈圈扫
const alarmK = () => (calm ? 0.5 : Math.max(0, Math.sin(base.t * 2.2)) ** 2);
function drawAlarm(g, ox, oy) {
  use(g, ox, oy);
  const y = GATE.y - 11;
  onL(y, 80, 6, 2, '#323046');
  onL(y + 1, 82, 4, 5, alarmK() > 0.3 ? '#ff5a5a' : '#8a2434');
  onL(y + 2, 83, 1, 3, alarmK() > 0.3 ? '#ffd8c8' : '#c04a50');
}
function renderBase() {
  paintScreens();
  const g = G,
    t = base.t,
    jolt = calm ? 0 : Math.round(Math.sin(t * 47) * base.shake * 0.8),
    ox = -view.x,
    oy = -view.y + jolt;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#15111f';
  g.fillRect(0, 0, view.w, view.h);
  g.drawImage(rockC.canvas, ox - ROCK.ox, oy - ROCK.oy);
  g.drawImage(hideC.canvas, ox - SHELL_OX, oy - SHELL_OY);
  drawTunnel(t);
  drawHideWindow(g, ox, oy);
  drawHideLift(g, ox, oy);
  drawNeonCat(g, ox, oy, t);
  drawPosters(g, ox, oy);
  drawScreenWall(g, ox, oy);
  drawAlarm(g, ox, oy);
  drawFiber(g, ox, oy, t);
  drawBaseShadows(ox, oy);
  drawPuddle(g, ox, oy, t);
  const order = roomBoxes();
  for (const b of order) {
    if (b.me) drawMe(g, ox, oy);
    else if (b.cat) drawCat(g, ox, oy);
    else {
      const i = b.i,
        im = itemSprite(i, 'draw');
      g.drawImage(im.c, i.x - i.y + ox - im.ox, ((i.x + i.y) >> 1) + oy - im.oy);
      i.def.live?.(g, i, ox, oy);
      for (const q of gadgetsOn(i.id)) q.live?.(g, i, ox, oy);
      if (me.seat === i) drawMe(g, ox, oy);
      if (here(cat) && (cat.on === i || cat.jump?.on === i)) drawCat(g, ox, oy);
    }
  }
  lightBase(g, ox, oy);
  glowBase(g, ox, oy, t, order);
  drawShaft(g, ox, oy, t);
  drawEmotes(g, ox, oy);
}
const glowC = canvas(1, 1);
// 自己会发光的东西不受明暗影响，光照之后再提亮一遍
function glowBase(g, ox, oy, t, order) {
  // 先单独画出屏幕，再把挡在前面的东西抠掉，光就不会穿过机柜和人
  const m = glowC;
  if (m.canvas.width !== view.w || m.canvas.height !== view.h) {
    m.canvas.width = view.w;
    m.canvas.height = view.h;
  }
  m.globalCompositeOperation = 'source-over';
  m.clearRect(0, 0, view.w, view.h);
  for (const s of SCREENS) blitFace(m, s.g.canvas, 'l', s.x, 0, s.z, ox, oy);
  drawNeonCat(m, ox, oy, t);
  if (base.shake > 0.02) blitOnLeft(m, tunC.canvas, TUN.y, TUN.z, TUN.w, TUN.h, ox, oy);
  drawFiber(m, ox, oy, t);
  drawAlarm(m, ox, oy);
  // 按前后顺序来：先抠掉这件东西挡住的光，再画它自己发的光
  for (const { i } of order) {
    if (!i) continue;
    const im = itemSprite(i, 'draw');
    m.globalCompositeOperation = 'destination-out';
    m.drawImage(im.c, i.x - i.y + ox - im.ox, ((i.x + i.y) >> 1) + oy - im.oy);
    m.globalCompositeOperation = 'source-over';
    i.def.glow?.(m, i, ox, oy);
  }
  m.globalCompositeOperation = 'destination-out';
  drawMe(m, ox, oy);
  if (here(cat)) drawCat(m, ox, oy);
  m.globalCompositeOperation = 'source-over';
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.6;
  g.drawImage(m.canvas, 0, 0);
  g.globalAlpha = 1;
  if (base.neon) light(g, NEONCAT.x + 10 + ox, (NEONCAT.x + 10) / 2 - 72 + oy, 26, '#ff5fb0', 0.35);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// ---------- 点击 ----------
function pickBaseWall(s, y) {
  if (s < 0) {
    const wy = -s,
      z = wy / 2 - y;
    if (wy > GATE.y - 4 && wy < GATE.y + GATE.w + 4 && z > 0 && z < GATE.h + 14) return { wall: 'gate' };
    if (wy > TUN.y && wy < TUN.y + TUN.w && z > TUN.z && z < TUN.z + TUN.h) return { wall: 'tunnel' };
    const left = POSTERS.find((p) => p.left && wy >= p.x - 1 && wy < p.x + 19 && z >= p.z - 1 && z < p.z + 26);
    if (left) return { poster: left };
    if (wy > 4 && wy < 36 && z > 43 && z < 71) return { wall: 'board' };
    if (wy > 30 && wy < 124 && z > 72 && z < 94) return { wall: 'spray' };
  } else {
    const z = s / 2 - y,
      hit = SCREENS.find((q) => s >= q.x - 2 && s < q.x + q.w + 2 && z >= q.z - 2 && z < q.z + q.h + 2);
    if (hit) return { screen: hit };
    if (s > 24 && s < 36 && z > 37 && z < 58) return { wall: 'phone' };
    if (s > 3 && s < 28 && z > 56 && z < 88) return { wall: 'neon' };
    const poster = POSTERS.find((p) => !p.left && s >= p.x - 1 && s < p.x + 19 && z >= p.z - 1 && z < p.z + 26);
    if (poster) return { poster };
  }
  return null;
}
function tapBaseWall(h) {
  const go = (x, y, dir, fn) => goTo(x, y, () => ((me.dir = dir), fn()));
  if (h.poster) return showPoster(h.poster);
  if (h.screen) return flipChannel(h.screen);
  if (h.wall === 'gate') leaveBase();
  else if (h.wall === 'tunnel')
    go(34, 100, 2, () =>
      note(
        base.train.on
          ? '列车呼啸而过，没有人往这边看'
          : pick(['隧道里黑漆漆的，远处有一盏信号灯', '山手线的旧隧道，偶尔还有车经过']),
      ),
    );
  else if (h.wall === 'board')
    go(34, 32, 2, () =>
      note(
        pick(['红线把所有线索连到一张照片上：小花', '便签写着：谁在半夜打开了冰箱？', '一张旧地图，圈着涩谷地下七层']),
      ),
    );
  else if (h.wall === 'spray') note('墙上喷着一句老话：Cypherpunks write code');
  else if (h.wall === 'phone')
    go(33, 34, 3, () => {
      for (let i = 0; i < 2; i++) if (sound.on) sound.tone(400, sound.ctx.currentTime + i * 0.9, 0.5, 0.06);
      note(pick(['嘟……对方说：别相信任何人，除了小花', '嘟……是楼上拉面店：今天要送吗？', '嘟……只有雨声']));
    });
  else if (h.wall === 'neon') {
    base.neon = !base.neon;
    clack(0, 0.5);
    note(base.neon ? '霓虹猫嗡的一声亮了' : '霓虹灭了，只剩屏幕的光');
  }
}
// 坐到控制台前：键盘噼里啪啦，密文刷得飞快
function sitConsole() {
  const c = item('seat');
  if (me.act === 'hack') return openConsole();
  goTo(c.x + 7, c.y + 18, () => {
    sit(c, 'hack', 3);
    setTimeout(() => me.act === 'hack' && openConsole(), 450);
  });
}
// 地下的镜头：墙更高，坐到控制台前就抬头看屏幕
function baseCamTarget() {
  const c = { x: 13, y: 34 };
  if (room.wide) return c;
  if (me.act === 'hack') return { x: 62, y: 8 };
  return { x: c.x + (me.x - me.y - c.x) * 0.52, y: c.y + ((me.x + me.y) / 2 - 24 - c.y) * 0.52 };
}
function initBase() {
  $('down').onclick = () => {
    if (room.at === 'base') return leaveBase();
    if (secret.open) return boardLift();
    openSecret('again');
  };
  initPosters();
  initCipher();
  initConsole();
  if (secret.found) document.body.classList.add('found');
}

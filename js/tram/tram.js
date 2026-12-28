// 末班电车：站台上车 → 车厢 → 海边终点。镜头、点击、按钮都在这里
const plat = { mode: 'in', t: 0, x: 0, v: 0, door: 0, on: 0, me: 0, ke: 0, end: false };
let tg = null;
const tramC = { g: null };

function sizeTram() {
  const W = innerWidth,
    H = innerHeight,
    k = Math.max(2, Math.round(H / 268)),
    w = Math.ceil(W / k),
    h = Math.ceil(H / k);
  Object.assign(tram, { w, h, k });
  const e = $('tcan');
  e.width = w;
  e.height = h;
  e.style.width = w * k + 'px';
  e.style.height = h * k + 'px';
  tg = e.getContext('2d');
  tg.imageSmoothingEnabled = false;
  tram.x = clamp(tram.x, 0, Math.max(0, CAR.L - w));
}
// 小花脸的电车，侧面。车头在右边
function tramSide() {
  if (tramC.g) return tramC.g.canvas;
  const W = 372,
    H = 128,
    g = (tramC.g = canvas(W, H)),
    f = art(g),
    y0 = 26,
    y1 = 112;
  // 车顶：受电弓和两只猫耳朵
  f('#6a7088', 120, 14, 60, 4);
  for (let i = 0; i < 14; i++) (f('#8a90a8', 126 + i, 14 - i, 2, 1), f('#8a90a8', 172 - i, 14 - i, 2, 1));
  f('#8a90a8', 132, 0, 36, 2);
  for (let i = 0; i < 20; i++) {
    f('#5a3d38', 288 - i * 0.6, 8 + i, 4 + i * 1.2, 1);
    f('#4a4048', 289 - i * 0.6, 9 + i, 2 + i * 1.2, 1);
    f('#5a3d38', 344 - i * 0.6, 8 + i, 4 + i * 1.2, 1);
    f('#f0a04b', 345 - i * 0.6, 9 + i, 2 + i * 1.2, 1);
  }
  for (let i = 0; i < 9; i++)
    (f('#ff9aa0', 289 - i * 0.4, 18 + i, 2 + i * 0.8, 1), f('#ff9aa0', 345 - i * 0.4, 18 + i, 2 + i * 0.8, 1));
  // 车身，右端圆圆的
  for (let y = y0; y < y1; y++) {
    const k = clamp((y - y0) / 26, 0, 1),
      r = 338 + Math.sqrt(1 - (1 - k) ** 2) * 28;
    f('#5a3d38', 3, y, r - 1, 1);
    f(y < y0 + 5 ? '#fffdf6' : '#fff8ec', 5, y, r - 5, 1);
  }
  f('#5a3d38', 5, y0 - 1, 336, 1);
  // 三花的花斑
  const patch = (x, y, a, b, c) => {
    for (let v = -b; v <= b; v++) {
      const w = Math.sqrt(1 - (v / b) ** 2) * a * (0.9 + 0.16 * Math.sin(v * 0.7 + x));
      const yy = y + v;
      if (yy > y0 && yy < y1 - 6) f(c, Math.max(5, x - w), yy, Math.min(w * 2, x + w - 5), 1);
    }
  };
  patch(40, 40, 36, 20, '#f0a04b');
  patch(96, 94, 30, 15, '#4a4048');
  patch(200, 38, 34, 14, '#4a4048');
  patch(230, 92, 26, 16, '#f0a04b');
  // 车头的脸：左边黑、右边橘
  patch(294, 42, 26, 17, '#4a4048');
  patch(350, 42, 17, 17, '#f0a04b');
  // 腰线
  f('#e8823a', 5, y1 - 14, 358, 5);
  f('#fff4d8', 5, y1 - 9, 358, 1);
  // 车窗
  const win = (x, w) => {
    f('#5a3d38', x - 2, 42, w + 4, 35);
    f('#ffe2a0', x, 44, w, 31);
    f('#ffcf80', x, 62, w, 13);
    f('#fff4d0', x, 44, w, 3);
    f('#5a3d38', x, 52, w, 1);
  };
  win(20, 42);
  win(68, 42);
  win(166, 42);
  win(214, 42);
  // 驾驶室的大玻璃是额头，眼睛是车灯
  f('#5a3d38', 292, 40, 62, 26);
  f('#3a4a6a', 294, 42, 58, 22);
  f('#5a7098', 296, 43, 20, 5);
  f('#ffe2a0', 330, 48, 12, 12);
  for (const x of [292, 340]) {
    for (let v = -7; v <= 7; v++) f('#3f5a34', x + 7 - Math.sqrt(50 - v * v), 78 + v, Math.sqrt(50 - v * v) * 2, 1);
    for (let v = -5; v <= 5; v++) f('#fff8d0', x + 7 - Math.sqrt(27 - v * v), 78 + v, Math.sqrt(27 - v * v) * 2, 1);
    f('#2a3a24', x + 6, 74, 3, 8);
    f('#ffffff', x + 4, 74, 2, 2);
  }
  f('#ff9aa0', 318, 83, 9, 4);
  f('#5a3d38', 321, 87, 3, 3);
  for (let i = 0; i < 6; i++)
    (f('#5a3d38', 314 + i, 90 + (i > 2 ? 1 : 0), 1, 1), f('#5a3d38', 325 + i, 90 + (i < 3 ? 1 : 0), 1, 1));
  f('#ffb0b8', 286, 90, 8, 4);
  f('#ffb0b8', 352, 90, 8, 4);
  for (const [x, d] of [
    [284, -1],
    [362, 1],
  ])
    for (const q of [0, 1, 2])
      for (let i = 0; i < 9; i++) if (x + i * d < 370) f('#8a7068', x + i * d, 82 + q * 4 + (i * (q - 1)) / 5, 1, 1);
  // 方向幕
  f('#1a1428', 232, 29, 46, 11);
  g.drawImage(pixText('末班', 9, '#ffb84a'), 243, 27);
  // 轮子
  f('#2a2434', 14, y1, 340, 6);
  for (const x of [44, 78, 250, 284]) {
    for (let v = -8; v <= 8; v++) f('#1a1624', x - Math.sqrt(66 - v * v), y1 + 6 + v, Math.sqrt(66 - v * v) * 2, 1);
    for (let v = -4; v <= 4; v++) f('#8a90a8', x - Math.sqrt(17 - v * v), y1 + 6 + v, Math.sqrt(17 - v * v) * 2, 1);
  }
  return g.canvas;
}
function drawTramAt(g, x, y, door, tail, lit0 = 1) {
  const c = tramSide(),
    f = art(g),
    X = Math.round(x),
    Y = Math.round(y - 126);
  g.drawImage(c, X, Y);
  // 门在车身中间
  const s = Math.round(door * 15);
  f('#5a3d38', X + 116, Y + 40, 44, 72);
  f('#ffe8b8', X + 118, Y + 42, 40, 70);
  f('#4a8a66', X + 118, Y + 88, 40, 10);
  for (const d of [0, 1]) {
    const a = d ? X + 138 + s : X + 118 - s,
      l = Math.max(X + 118, a),
      r = Math.min(X + 158, a + 20);
    if (r <= l) continue;
    f('#e8dcc4', l, Y + 42, r - l, 70);
    f('#5a3d38', d ? l : r - 1, Y + 42, 1, 70);
    if (r - l > 8) (f('#5a3d38', l + 3, Y + 47, r - l - 6, 34), f('#ffd890', l + 4, Y + 48, r - l - 8, 32));
  }
  g.globalCompositeOperation = 'lighter';
  for (const u of [299, 347]) light(g, X + u, Y + 78, 26, '#fff4c0', 0.7 * lit0);
  // 车灯照亮前面的轨道
  g.globalAlpha = 0.13 * lit0;
  g.fillStyle = '#fff0c0';
  for (let i = 0; i < 9; i++) g.fillRect(X + 364, Y + 74 + i, 40 + i * 16, 10 + i * 3);
  if (tail) light(g, X + 6, Y + 98, 26, '#ff2f3e', 0.9);
  light(g, X + 138, Y + 120, 70, '#ffd890', 0.25);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// ---------- 站台 ----------
function startPlat(end) {
  const { w } = tram;
  Object.assign(plat, {
    end,
    t: 0,
    door: end ? 1 : 0,
    x: end ? w / 2 - 138 : -420,
    v: end ? 0 : 1,
    on: end ? 0 : 1,
    me: end ? 0 : 1,
    step: 0,
    mx: end ? w / 2 : Math.min(w / 2 + 62, w - 52),
    ke: end ? w / 2 : 0,
    seated: false,
  });
  tram.view = 'plat';
  tram.v = 0;
}
function stepPlat(dt) {
  const P = plat,
    { w } = tram,
    goal = w / 2 - 138;
  P.t += dt;
  tram.v = Math.max(0, P.v || 0);
  if (!P.end) {
    if (P.step === 0) {
      // 进站，慢慢停下
      const d = goal - P.x;
      P.v = Math.min(190, Math.sqrt(2 * 62 * Math.max(0, d)) + 3);
      P.x += P.v * dt;
      if (d < 1) ((P.x = goal), (P.v = 0), (P.step = 1), (P.t = 0), rumble(0.7, 2600, 0.12, 0.05, 'highpass'));
    } else if (P.step === 1) {
      P.door = clamp(P.t - 0.4, 0, 1);
      if (P.t > 1.2) {
        const d = w / 2 - P.mx;
        P.walk = Math.abs(d) > 2;
        P.mx += clamp(d, -40 * dt, 40 * dt);
        if (!P.walk) ((P.step = 2), (P.t = 0));
      }
    } else if (P.step === 2) {
      P.me = clamp(1 - P.t * 1.6, 0, 1);
      if (P.t > 0.9) P.door = clamp(1.9 - P.t, 0, 1);
      if (P.t > 2 && !P.gone) {
        P.gone = true;
        fade(() => {
          tram.view = 'car';
          boardCabin();
          centerOnMe();
          tramButtons();
          bell2();
          say2('叮叮——末班车，开往海边。小花选了靠窗的位子');
        });
      }
    }
    return;
  }
  // 终点：你先下车，小克也下车，电车开走，坐到长椅上
  if (P.step === 0) {
    P.me = clamp(P.t * 1.4 - 0.6, 0, 1);
    const to = benchX() + 18;
    if (P.t > 1.4) {
      P.walk = Math.abs(P.mx - to) > 2;
      P.mx += clamp(to - P.mx, -34 * dt, 34 * dt);
    }
    if (P.t > 2.4 && cabin.riders.some((r) => r.ke)) P.keOn = clamp((P.t - 2.4) * 1.4, 0, 1);
    if (P.keOn >= 1) P.ke += clamp(w / 2 + Math.min(70, w * 0.32) - P.ke, -34 * dt, 34 * dt);
    if (P.t > 4.2) P.door = clamp(5.2 - P.t, 0, 1);
    if (P.t > 6) ((P.step = 1), (P.v = 0), bell2());
  } else {
    P.v = Math.min(210, P.v + 34 * dt);
    if (P.x < w + 420) P.x += P.v * dt;
    else P.v = 0;
    const to = benchX() + 18;
    P.walk = Math.abs(P.mx - to) > 2;
    P.mx += clamp(to - P.mx, -34 * dt, 34 * dt);
    if (!P.walk && !P.seated) {
      P.seated = true;
      P.t = 0;
      say2('雨声很轻，海也很轻。这里只有一盏灯');
      tramButtons();
    }
    if (P.seated && P.t > 6 && P.keOn && !P.said) {
      P.said = true;
      say2(
        bag.read
          ? '小克：“末班车没有回程。不过你闭上眼睛，就到家了。”'
          : '小克：“这一站没有回程。不过你闭上眼睛，就到家了。”',
      );
    }
  }
}
const benchX = () => Math.round(tram.w / 2 - Math.min(84, tram.w * 0.36));
function drawPlat(g, w, h, t) {
  const P = plat,
    D = P.end ? tram.plan[tram.plan.length - 1].b + 700 : 300,
    f = art(g),
    y = h - Math.round(h * 0.2) - 6;
  // 站台上没有近景的遮挡，直接看远处
  drawView(g, w, y - 30, D, t, tram.rain);
  f('#2a2640', 0, y - 30, w, 30);
  f('#5a5878', 0, y - 14, w, 2);
  f('#8a90a8', 0, y - 7, w, 2);
  f('#8a90a8', 0, y - 1, w, 2);
  for (let x = 0; x < w; x += 14) f('#3f3a58', x, y - 5, 8, 4);
  drawTramAt(g, P.x, y + 3, P.door, P.end && P.step === 1, 1);
  // 站台
  f('#c8bca8', 0, y, w, 3);
  f('#a89c8c', 0, y + 3, w, h - y);
  f('#ffd23f', 0, y + 7, w, 4);
  for (let x = 0; x < w; x += 8) f('#c89a20', x, y + 8, 3, 2);
  for (let i = 0; i < 60; i++) f('#988c7e', hash(i, 501) * w, y + 14 + hash(i, 502) * (h - y - 14), 9, 1);
  // 灯
  const lx = P.end ? benchX() - 22 : Math.round(w / 2 - Math.min(150, w * 0.42));
  f('#3a3650', lx, y - 78, 3, 104);
  f('#3a3650', lx, y - 80, 18, 3);
  f('#fff4c8', lx + 9, y - 77, 10, 4);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.1;
  g.fillStyle = '#ffe0a0';
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(lx + 9, y - 73);
    g.lineTo(lx + 19, y - 73);
    g.lineTo(lx + 46 + i * 8, y + 26);
    g.lineTo(lx - 18 - i * 8, y + 26);
    g.fill();
  }
  light(g, lx + 14, y - 70, 60, '#ffe0a0', P.end ? 0.6 : 0.22);
  light(g, lx + 14, y + 20, 60, '#ffd890', 0.4);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // 站名牌
  const name = P.end ? '海边' : '涩谷',
    sx = P.end ? Math.round(w / 2 + Math.min(130, w * 0.36)) : lx + 50,
    sy = P.end ? y - 34 : y - 20;
  if (P.end || w > 240) {
    f('#4a4460', sx - 24, sy, 3, 42);
    f('#4a4460', sx + 22, sy, 3, 42);
    f('#fffaf0', sx - 32, sy - 8, 64, 25);
    f('#e8823a', sx - 32, sy + 10, 64, 4);
    const c = pixText(name, 15, '#2a2438');
    g.drawImage(c, Math.round(sx - c.width / 2), sy - 9);
  }
  const by = h - Math.round(58 / tram.k) - 6; // 脚站在按钮上方
  if (P.end) {
    const b = benchX();
    f('#c9803f', b - 14, by - 32, 74, 4);
    f('#c9803f', b - 14, by - 24, 74, 3);
    f('#e09a58', b - 16, by - 16, 78, 5);
    f('#6a4a3a', b - 10, by - 11, 4, 12);
    f('#6a4a3a', b + 52, by - 11, 4, 12);
  }
  const rainy = tram.rain > 0.04 ? 0 : -1;
  // 你和小花
  g.globalAlpha = P.me;
  if (P.seated) {
    const im = humanSprite(room.outfit, 'sit', false, false, t % 4 < 0.13);
    g.drawImage(im, 0, 0, im.width, im.height, P.mx - 16, by - 8 - 44, 34, 44);
    const c = catSprite('sit', true, t % 3.7 < 0.14);
    g.drawImage(c, P.mx + 34 - c.width, by - 14 - c.height * 2, c.width * 2, c.height * 2);
    drawCatHat(g, c, P.mx + 34 - c.width, by - 14 - c.height * 2, 2);
  } else if (P.me > 0) {
    person2(g, room.outfit, P.mx, by, P.walk || P.end ? rainy : rainy, P.end || P.walk, !P.walk, t * 6);
    const c = catSprite(P.walk ? catStep(t * 14) : 'sit', P.walk || P.end, t % 3.7 < 0.14);
    g.drawImage(c, Math.round(P.mx + 40 - c.width), by - c.height * 2 + 2, c.width * 2, c.height * 2);
  }
  g.globalAlpha = 1;
  if (P.keOn) {
    g.globalAlpha = P.keOn;
    const go = Math.abs(P.ke - w / 2 - Math.min(70, w * 0.32)) > 1;
    person2(g, 'clerk', P.ke, by, null, !go, !go, t * 6);
    bagOf(g, Math.round(P.ke) - 24, by - 20);
    if (xmas()) g.drawImage(HAT, Math.round(P.ke) - 10, by - 58, 18, 14);
    g.globalAlpha = 1;
  }
  weather2(g, w, h, t, tram.rain * 0.5, D);
}

// ---------- 主循环 ----------
function centerOnMe() {
  tram.x = clamp(SEATS[cabin.me.seat] - tram.w / 2, 0, Math.max(0, CAR.L - tram.w));
  tram.follow = true;
}
function stepTram(dt) {
  const T = tram;
  room.quiet = false;
  stepStorm(dt);
  stepSignal(dt);
  if (!T.on) return;
  T.t += dt;
  // 到了桥上，雨小下来
  const [a, b, k] = mixAt(T.D),
    soft = (id) => ({ bridge: 0.45, sea: 0.3 })[id] ?? 1,
    aim = T.view === 'plat' && plat.end ? 0.25 : soft(a) * (1 - k) + soft(b) * k;
  T.soft = (T.soft ?? 1) + (aim - (T.soft ?? 1)) * Math.min(1, dt * 0.4);
  T.rain = st.rain * T.soft;
  if (T.view === 'plat') stepPlat(dt);
  else {
    stepRun(dt);
    stepCabin(dt);
    T.sway = calm ? 0 : Math.sin(T.t * 1.9) * (T.v / 140) * 1.1 - clamp(T.acc * 0.03, -1, 1);
    // 错车：窗外的光一格一格扫进来
    const r = T.plan.find((l) => l.id === 'river'),
      d = r ? Math.abs(r.a + 3300 - T.D) : 999;
    T.flash = d < 420 && !calm ? Math.max(0, Math.sin(T.t * 21)) * (1 - d / 420) * 0.7 : 0;
    if (d < 420 && !r.whoosh) ((r.whoosh = true), rumble(5, 500, 0.6, 1.6), rumble(4.6, 1500, 0.1, 1.6, 'bandpass'));
    if (T.follow) T.x += (clamp(cabin.me.x - T.w / 2, 0, Math.max(0, CAR.L - T.w)) - T.x) * Math.min(1, dt * 3);
  }
  tramSound();
  renderTram();
  $('tmsg').classList.toggle('on', T.t - T.said < 4.6);
}
function renderTram() {
  const T = tram,
    { w, h, t } = T,
    g = tg;
  if (T.view === 'plat') return drawPlat(g, w, h, t);
  if (T.view === 'near') {
    drawView(g, w, h, T.D, t, T.rain);
    // 贴着玻璃：水珠更大，还有自己呼出的一小团雾
    const f = art(g);
    if (!xmas())
      for (let i = 0; i < T.rain * 60; i++) {
        const p = (t * (0.12 + hash(i, 3) * 0.3) + hash(i, 4)) % 1,
          n = Math.floor(t * (0.12 + hash(i, 3) * 0.3) + hash(i, 4)),
          x = hash(i, n) * w * 1.3 - p * T.v * 1.1,
          y = hash(n, i) * h * 0.7 + p * 70;
        f('rgba(200,220,255,.2)', x + 3, y - 3, 2 + T.v * 0.1, 1);
        f('rgba(235,245,255,.8)', x, y, 2, 2);
      }
    const k = 0.5 + 0.5 * Math.sin(t * 1.2);
    g.globalCompositeOperation = 'lighter';
    light(g, w / 2, h * 0.86, 70, '#c8d4f0', 0.16 * k);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    f('#8a5636', 0, 0, w, 5);
    f('#d9a066', 0, 5, w, 2);
    f('#d9a066', 0, h - 8, w, 3);
    f('#8a5636', 0, h - 5, w, 5);
    return;
  }
  // 窗外只画到窗沿那么高
  const L = lay(h);
  g.save();
  g.beginPath();
  g.rect(0, 0, w, L.wB + 2);
  g.clip();
  g.translate(0, L.wT - 2);
  drawView(g, w, L.wB - L.wT + 4, T.D, t, T.rain);
  g.restore();
  drawCabin(g, w, h, t);
}
function tramButtons() {
  const end = tram.view === 'plat' && plat.end,
    list = end
      ? [
          ['再坐一趟', () => fade(() => rideAgain())],
          ['闭上眼睛', goHomeAsleep, 1],
        ]
      : tram.view === 'plat'
        ? [['不坐了', leaveTram]]
        : [
            [
              tram.view === 'near' ? '坐回去' : '贴着窗看',
              () => ((tram.view = tram.view === 'near' ? 'car' : 'near'), tramButtons()),
              1,
            ],
            [
              tram.loop ? '一直坐：开' : '一直坐：关',
              () => (
                (tram.loop = !tram.loop),
                tramButtons(),
                say2(tram.loop ? '今晚不下车了，绕着东京一直开' : '坐到终点，海边')
              ),
            ],
            ['回家', leaveTram],
          ];
  $('tbar').replaceChildren(
    ...list.map(([s, fn, hot]) => {
      const b = document.createElement('button');
      b.textContent = s;
      b.onclick = fn;
      if (hot) b.className = 'hot';
      return b;
    }),
  );
}

// ---------- 进出 ----------
function enterTram() {
  if (!room.on) enterRoom();
  standUp();
  leaveSpot();
  Object.assign(cat, { at: 'tram', path: [], then: null, jump: null, act: null, z: 0 });
  me.at = 'tram';
  me.path = [];
  me.then = null;
  setPlace('tram');
  document.body.classList.add('intram');
  $('toast').classList.remove('on');
  tram.on = true;
  tram.loop = false;
  $('tram').hidden = false;
  rideAgain();
}
function rideAgain() {
  Object.assign(tram, {
    t: 0,
    D: 0,
    v: 0,
    acc: 0,
    leg: 0,
    stop: 0,
    door: 0,
    opened: false,
    rang: false,
    said: -9,
    soft: 1,
    rain: st.rain,
  });
  jointAt = 0;
  bellAt = 0;
  newPlan();
  sizeTram();
  startPlat(false);
  plat.gone = plat.keOn = plat.said = plat.walk = false;
  tramButtons();
  say2('涩谷站，末班车就要进站了');
}
function arriveSea() {
  fade(() => {
    startPlat(true);
    plat.gone = plat.keOn = plat.said = plat.walk = false;
    tramButtons();
    bag.rides = (bag.rides || 0) + 1;
    saveBag();
  });
}
function closeTram() {
  if (!tram.on) return;
  tram.on = false;
  railG?.gain.setTargetAtTime(0, sound.ctx.currentTime, 0.2);
  $('tram').hidden = true;
  document.body.classList.remove('intram');
}
const leaveTram = () => fade(enterRoom);
// 闭上眼睛，醒来在自己的被窝里
function goHomeAsleep() {
  fade(() => {
    enterRoom();
    const i = item('futon');
    sit(i, 'sleep', 1);
    me.x = i.x + 21;
    me.y = i.y + 12;
    room.state.sleep = true;
    Object.assign(cam, roomCamTarget());
    note('醒来在自己的被窝里，手心攥着一张车票');
  });
}
function initTram() {
  const e = $('tcan');
  let d = null;
  e.addEventListener('pointerdown', (v) => {
    e.setPointerCapture(v.pointerId);
    d = { x: v.clientX, at: tram.x, moved: 0 };
  });
  e.addEventListener('pointermove', (v) => {
    if (!d || tram.view !== 'car') return;
    d.moved = Math.max(d.moved, Math.abs(v.clientX - d.x));
    if (d.moved > 6) {
      tram.follow = false;
      tram.x = clamp(d.at - (v.clientX - d.x) / tram.k, 0, Math.max(0, CAR.L - tram.w));
    }
  });
  e.addEventListener('pointerup', (v) => {
    if (d && d.moved <= 6) tapTram(v.clientX / tram.k, v.clientY / tram.k);
    d = null;
  });
  e.addEventListener('pointercancel', () => (d = null));
  addEventListener('resize', () => tram.on && sizeTram());
}
function tapTram(sx, y) {
  if (tram.view === 'near') return ((tram.view = 'car'), tramButtons());
  if (tram.view !== 'car') return;
  const x = sx + tram.x,
    L = lay(tram.h),
    C = cabin;
  if (y > L.wB - 8 && y < L.fy + 4) {
    if (Math.abs(x - C.cat.x) < 18) {
      C.cat.pet = 1.4;
      sound.meow?.(2);
      return say2(pick(['小花的尾巴在座位上轻轻拍了一下', '呼噜呼噜，和车轮一个节奏', '小花把下巴搁在你腿上']));
    }
    const r = C.riders.find((q) => Math.abs(x - q.x) < 18);
    if (r)
      return say2(
        r.ke
          ? bag.read
            ? KE[keN++ % KE.length]
            : '小克：“下班了。你也睡不着？”'
          : r.act === 'nap'
            ? pick(['睡得正香，别吵醒他', '头一点一点的，快靠到旁边的人了'])
            : r.say,
      );
    if (Math.abs(x - C.me.x) < 18)
      return say2(pick(['靠着椅背，暖气从脚边冒上来', '今天也辛苦了', '什么都不用做，看窗外就好']));
    // 空位：走过去坐下
    const s = SEATS.findIndex((q, i) => Math.abs(q - x) < 18 && seatFree(i));
    if (s >= 0) {
      Object.assign(C.me, { seat: s, to: SEATS[s], sit: false });
      const near = [s + 1, s - 1].find((i) => i >= 0 && i < 12 && Math.abs(SEATS[i] - SEATS[s]) < 40 && seatFree(i));
      if (near !== undefined) Object.assign(C.cat, { seat: near, x: SEATS[near], pose: 'sit', wait: 6 });
      tram.follow = true;
    }
    return;
  }
  if (x > 668)
    return say2(
      pick([
        '司机戴着白手套，指了指前方：“前方，信号良好！”',
        '驾驶室的玻璃上贴着：行驶中请勿和司机、猫说话',
        '司机的帽子下面，好像露出了一对猫耳朵',
      ]),
    );
  if (x < 58) return say2('车尾的小窗，铁轨一直往后退，退进雨里');
  if (y > L.wT && y < L.wB) {
    tram.view = 'near';
    tramButtons();
    return say2('把额头贴在玻璃上，凉凉的');
  }
  if (y < L.wT + 30)
    return say2(
      pick(['吊环是猫头的形状。拉一下，耳朵会弹一下', '广告上写着：今夜漂移，涩谷路口见', '门上的小灯亮到了下一站']),
    );
}

// 房间场景：摆放、遮挡、灯光、绘制与点击
const lightC = canvas(1, 1),
  monC = canvas(29, 17),
  tvC = canvas(16, 13);
const SAVE = 'tokyo-room-2';

function note(s) {
  if (room.quiet) return;
  toast(s, 'note');
}
function saveRoom() {
  try {
    const { lamp, tv, window: win } = room.state;
    localStorage.setItem(
      SAVE,
      JSON.stringify({
        o: room.outfit,
        s: { lamp, tv, window: win },
        p: Object.fromEntries(room.home.map((i) => [i.id, [i.x, i.y]])),
      }),
    );
  } catch {}
}
function loadRoom() {
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem(SAVE)) || {};
  } catch {}
  room.state = { lamp: true, tv: false, window: false, ...d.s };
  room.outfit = (d.o || 0) % OUTFITS.length;
  room.items = room.home = Object.entries(ITEMS).map(([id, def]) => {
    // 书架长在墙上，搬不走
    const p = (id !== 'shelf' && d.p?.[id]) || [def.x, def.y];
    if (id === 'plant' && p[0] === 96 && p[1] === 20) p.splice(0, 2, def.x, def.y); // 旧位置挡着书架
    return { id, def, x: clamp(p[0], 0, ROOM.w - def.w), y: clamp(p[1], 0, ROOM.d - def.d) };
  });
  // 新加的家具可能撞上你摆好的东西，给它找个最近的空位
  for (const i of room.items)
    if (d.p && i.id !== 'shelf' && !fits(i, i.x, i.y)) {
      let best = null;
      for (let y = 0; y <= ROOM.d - i.def.d; y += 2)
        for (let x = 0; x <= ROOM.w - i.def.w; x += 2) {
          const far = Math.hypot(x - i.x, y - i.y);
          if ((!best || far < best[0]) && fits(i, x, y)) best = [far, x, y];
        }
      if (best) [, i.x, i.y] = best;
    }
}

// ---------- 家具贴图 ----------
const itemCache = new Map(),
  PAD = 26;
const KEYS = { desk: ['pc'], tv: ['tv'], table: ['tea'], futon: ['sleep'], lamp: ['lamp'], bowl: ['food'] };
// 小屋里的家具降一点亮度和饱和度，越亮的地方压得越多，不抢眼
function mute(g) {
  const { width: w, height: h } = g.canvas,
    im = g.getImageData(0, 0, w, h),
    d = im.data;
  for (let k = 0; k < d.length; k += 4) {
    if (!d[k + 3]) continue;
    const l = d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11,
      f = 0.97 - 0.18 * (l / 255);
    for (let e = 0; e < 3; e++) d[k + e] = (d[k + e] + (l - d[k + e]) * 0.1) * f;
  }
  g.putImageData(im, 0, 0);
}
function itemSprite(i, part) {
  const s = room.state,
    id = i.id + part + (KEYS[i.id] || []).map((k) => !!s[k]).join();
  let c = itemCache.get(id);
  if (c) return c;
  const { w, d, h } = i.def,
    g = canvas(w + d + PAD * 2, h + ((w + d) >> 1) + PAD * 2);
  use(g, d + PAD, h + PAD);
  i.def[part](s);
  if (!i.def.raw) tintLine(g);
  if (ITEMS[i.id] === i.def && i.id !== 'lamp') mute(g);
  c = { c: g.canvas, g, ox: d + PAD, oy: h + PAD };
  itemCache.set(id, c);
  return c;
}
// ---------- 遮挡排序 ----------
// 谁挡住谁由占地的前后关系决定，逐个挑出没有被别人压在后面的
function sortBoxes(list) {
  const behind = (a, b) => {
    const ax = a.x1 <= b.x0 + 0.01,
      ay = a.y1 <= b.y0 + 0.01,
      bx = b.x1 <= a.x0 + 0.01,
      by = b.y1 <= a.y0 + 0.01;
    if ((ax || ay) && !(bx || by)) return true;
    if ((bx || by) && !(ax || ay)) return false;
    return a.x0 + a.x1 + a.y0 + a.y1 < b.x0 + b.x1 + b.y0 + b.y1;
  };
  const rest = [...list].sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0),
    out = [];
  while (rest.length) {
    let k = rest.findIndex((a) => rest.every((b) => a === b || !behind(b, a) || !overlapScreen(a, b)));
    if (k < 0) k = 0;
    out.push(rest.splice(k, 1)[0]);
  }
  return out;
}
const overlapScreen = (a, b) => a.x0 - a.y1 < b.x1 - b.y0 + 8 && b.x0 - b.y1 < a.x1 - a.y0 + 8;

// ---------- 小人和猫 ----------
const spot2 = (o, ox, oy) => [Math.round(o.x - o.y) + ox, Math.round((o.x + o.y) / 2 - o.z) + oy];
function shadowAt(g, s, y, r) {
  g.fillStyle = 'rgba(60,34,40,.28)';
  g.fillRect(s - r, y - 1, r * 2, 3);
  g.fillRect(s - r + 2, y - 2, r * 2 - 4, 5);
}
function drawMe(g, ox, oy) {
  const [s, y] = spot2(me, ox, oy),
    back = me.dir > 1,
    flip = me.dir === 1 || me.dir === 2,
    blink = me.blink < 0.13 || me.act === 'sleep';
  if (me.act === 'sleep') {
    g.drawImage(humanSprite(room.outfit, 'sit', false, true, true), 0, 0, 17, 14, s - 8, y - 13, 17, 14);
    return;
  }
  const moving = me.path.length > 0,
    f = Math.floor(me.step) % 4,
    pose =
      me.act === 'pc' || me.act === 'tea' || me.act === 'hack' || me.act === 'glass'
        ? 'chair'
        : me.act && me.seat
          ? 'sit'
          : moving
            ? ['a', 'stand', 'b', 'stand'][f]
            : 'stand',
    im = humanSprite(room.outfit, pose, back, flip, blink);
  let bob = moving && f & 1 ? 1 : 0;
  if (me.act === 'pc' || me.act === 'hack') bob = Math.sin(room.t * 9) > 0.7 ? 1 : 0;
  if (!me.seat) shadowAt(g, s, y, 7);
  g.drawImage(im, s - 8, y - im.height + 3 - bob + (me.act === 'pc' ? -1 : me.act === 'tea' ? 1 : me.seat ? 3 : 0));
  if (me.act === 'read') {
    g.fillStyle = '#d9705f';
    g.fillRect(s - 3 + (flip ? -3 : 3), y - 6, 8, 5);
    g.fillStyle = '#fffaf0';
    g.fillRect(s - 2 + (flip ? -3 : 3), y - 6, 6, 1);
  }
}
function drawCat(g, ox, oy) {
  const [s, y] = spot2(cat, ox, oy),
    flip = cat.dir === 1 || cat.dir === 2,
    walking = cat.pose.startsWith('walk'),
    // 背对着的时候看到后脑勺；坐着时尾巴隔一会儿甩一下
    back = cat.dir > 1 ? 'B' : '',
    sway = Math.sin(room.t * 2.1) + Math.sin(room.t * 0.7) > 0.6 ? '2' : '',
    pose = walking
      ? catStep(cat.jump ? 3 : cat.step * 4.6, back)
      : cat.pose === 'sit'
        ? 'sit' + back + sway
        : cat.pose === 'groom'
          ? 'groom' + (room.t % 0.7 < 0.35 ? 2 : '')
          : cat.pose,
    shut = cat.shut > 0 ? 2 : !walking && room.t % 4.3 < 0.12,
    im = catSprite(pose, flip, shut);
  if (!cat.on && !cat.jump) shadowAt(g, s, y, 8);
  let dy = 0;
  if (cat.act === 'eat') dy = Math.sin(room.t * 12) > 0 ? 1 : 0;
  if (cat.pose === 'sleep' && Math.sin(room.t * 1.9) > 0) {
    // 呼吸：背部起伏一个像素
    g.drawImage(im, 0, 0, im.width, 4, s - (im.width >> 1), y - im.height + 1, im.width, 4);
    g.drawImage(im, 0, 3, im.width, im.height - 3, s - (im.width >> 1), y - im.height + 5, im.width, im.height - 3);
    return;
  }
  g.drawImage(im, s - (im.width >> 1), y - im.height + 2 + dy);
  drawCatHat(g, im, s - (im.width >> 1), y - im.height + 2 + dy);
}

// ---------- 屏幕 ----------
function drawMonitor(t) {
  const g = monC;
  if (!room.state.pc) {
    g.fillStyle = '#241c2c';
    g.fillRect(0, 0, 29, 17);
    return;
  }
  if (cat.on?.id === 'desk') {
    // 猫踩键盘打出来的字
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, 29, 17);
    g.fillStyle = '#5a4a58';
    const n = Math.floor(t * 7) % 60;
    for (let i = 0; i < n; i++) g.fillRect(2 + (i % 12) * 2, 2 + ((i / 12) | 0) * 3, 1, 1 + (hash(i, 3) > 0.4));
    return;
  }
  // 迷你桌面：和真正的电脑桌面对应
  g.fillStyle = '#3f8f94';
  g.fillRect(0, 0, 29, 17);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = ['#ff7a5f', '#ffd98a', '#8fd0a0', '#f4ead8', '#ff9ac8', '#7fb8e8', '#ffd98a', '#c0a0e8'][i];
    g.fillRect(2 + ((i / 4) | 0) * 4, 2 + (i % 4) * 3, 2, 2);
  }
  g.fillStyle = '#f4ead8';
  g.fillRect(12, 3, 14, 9);
  g.fillStyle = '#d9705f';
  g.fillRect(12, 3, 14, 2);
  g.fillStyle = '#7a6a68';
  for (let i = 0; i < 3; i++) g.fillRect(14, 6 + i * 2, 4 + ((hash(i, Math.floor(t)) * 7) | 0), 1);
  g.fillStyle = '#c9a57a';
  g.fillRect(0, 15, 29, 2);
}
function drawTv(t) {
  const g = tvC;
  for (let y = 0; y < 13; y++) {
    g.fillStyle = y < 8 ? '#6fb8c8' : '#7fa85f';
    g.fillRect(0, y, 16, 1);
  }
  g.fillStyle = '#fff';
  g.fillRect(((t * 2) % 20) - 4, 2, 4, 1);
  g.fillStyle = '#b0654a';
  for (let i = 0; i < 4; i++) g.fillRect(((((i * 6 - t * 7) % 24) + 24) % 24) - 4, 7, 3, 2);
  const j = Math.abs(Math.sin(t * 3)) * 4;
  g.fillStyle = '#d9705f';
  g.fillRect(6, 7 - j, 2, 1);
  g.fillStyle = '#ffdcbc';
  g.fillRect(6, 8 - j, 2, 1);
  g.fillStyle = '#4e5f86';
  g.fillRect(6, 9 - j, 2, 2);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(0, Math.floor(t * 9) % 13, 16, 1);
  // 显像管的圆角
  for (const [x, y] of [[0, 0], [15, 0], [0, 12], [15, 12]]) g.clearRect(x, y, 1, 1);
}
// 贴到物体朝左下 / 右下的面上
function blitFace(g, img, side, x, y, z, ox, oy) {
  const { width: w, height: h } = img;
  for (let i = 0; i < w; i++) {
    const xx = side === 'l' ? x + i : x,
      yy = side === 'l' ? y : y - i;
    g.drawImage(img, i, 0, 1, h, xx - yy + ox, Math.floor((xx + yy) / 2) + oy - z - h, 1, h);
  }
}

// 家具上会动的部分
function animateItem(g, i, ox, oy) {
  const s = room.state,
    t = room.t;
  if (i.id === 'desk') blitFace(g, monC.canvas, 'l', i.x + 11, i.y + 10, 29, ox, oy);
  if (i.id === 'tv' && s.tv) blitFace(g, tvC.canvas, 'r', i.x + 18, i.y + 40 - 3, 15, ox, oy);
  if (i.id === 'desk') drawPiLive(g, ox, oy);
  if (i.id === 'record' && s.music) {
    const a = t * 3.5,
      [x, y] = [i.x + 10 - i.y - 9 + ox, ((i.x + 10 + i.y + 9) >> 1) + oy - 20];
    g.fillStyle = '#7a6a78';
    g.fillRect(Math.round(x + Math.cos(a) * 7), Math.round(y + Math.sin(a) * 3), 2, 1);
    g.fillRect(Math.round(x - Math.cos(a) * 5), Math.round(y - Math.sin(a) * 2), 2, 1);
  }
}

// ---------- 灯光 ----------
const glowOf = new Map();
function light(g, x, y, r, c, a) {
  const id = c + r;
  if (!glowOf.has(id)) glowOf.set(id, mkGlow(r * 2, (r * 1.5) | 0, c));
  const im = glowOf.get(id);
  g.globalAlpha = a;
  g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2));
}
function applyLight(g, ox, oy) {
  const L = lightC,
    s = room.state,
    t = room.t,
    { w, h } = view,
    P3 = (x, y, z) => [x - y + ox, (x + y) / 2 - z + oy];
  L.globalCompositeOperation = 'source-over';
  L.globalAlpha = 1;
  const dim = me.act === 'sleep' ? 0.75 : 1;
  // 屋外自己有光，不受室内灯影响；只在房间的轮廓里算灯光
  L.fillStyle = '#ffffff';
  L.fillRect(0, 0, w, h);
  L.save();
  roomPath(L, ox, oy);
  L.clip();
  L.fillStyle = s.lamp ? (dim < 1 ? '#6e5c7c' : '#9c8590') : '#5f5788';
  L.fillRect(0, 0, w, h);
  L.globalCompositeOperation = 'lighter';
  const lamp = item('lamp');
  if (s.lamp) {
    const [x, y] = P3(lamp.x + 6, lamp.y + 6, 26);
    // 纸灯笼：近处暖，往外慢慢沉下去
    light(L, x, y + 10, 210, '#ffac62', 0.62 * dim);
    light(L, x, y + 6, 76, '#ffd498', 0.4 * dim);
  }
  // 窗外霓虹映进来的光
  const [wx, wy] = P3(24, WIN.y + WIN.w / 2, 26),
    pulse = Math.sin(t * 1.7) > -0.9 ? 1 : 0.5;
  light(L, wx, wy, 90, '#ff5f9a', (s.lamp ? 0.16 : 0.5) * pulse);
  light(L, wx + 40, wy + 24, 80, '#5f8aff', s.lamp ? 0.12 : 0.45);
  const desk = item('desk');
  if (s.pc) light(L, ...P3(desk.x + 26, desk.y + 26, 30), 64, '#8ab0ff', s.lamp ? 0.4 : 0.8);
  lightPi(L, P3);
  const st0 = item('stove');
  light(L, ...P3(st0.x + 12, st0.y + 14, 9), 58, '#ff8a3f', (s.lamp ? 0.55 : 0.85) + Math.sin(t * 7) * 0.04);
  const tv = item('tv');
  // 货梯里的灯从门缝漏出来
  if (secret.k > 0.3) {
    const k = (secret.k - 0.3) / 0.7;
    light(L, ...P3(97, 0, 40), 60, '#ffe2a8', 0.9 * k);
    light(L, ...P3(97, 26, 2), 44, '#ffe8b0', 0.6 * k);
  }
  if (s.tv) light(L, ...P3(tv.x + 34, tv.y + 26, 14), 60, '#7fe0e0', (s.lamp ? 0.3 : 0.65) + Math.sin(t * 11) * 0.05);
  for (const b of STRING) light(L, ...P3(b.l ? 0 : b.p, b.l ? b.p : 0, b.v), 22, '#ffcf7a', !s.lamp || dim < 1 ? 0.35 : 0.14);
  const f = storm.light;
  if (f > 0.01) {
    light(L, wx + 10, wy, 170, '#b8c8ff', f);
    L.globalAlpha = f * 0.45;
    L.fillStyle = '#8f9fe0';
    L.fillRect(0, 0, w, h);
    L.globalAlpha = 1;
  }
  L.restore();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 1;
  g.drawImage(L.canvas, 0, 0);
  g.globalCompositeOperation = 'source-over';
}
// 灯本身不该被压暗，所以在光照之后再点亮
function drawBulbs(g, ox, oy) {
  const t = room.t;
  use(g, ox, oy);
  STRING.forEach((b, i) => {
    const x = b.l ? 0 : b.p,
      y = b.l ? b.p : 0,
      s = Math.round(x - y) + ox,
      q = Math.round((x + y) / 2 - b.v) + oy;
    g.fillStyle =
      Math.sin(t * 1.5 + i * 1.9) > -0.6
        ? xmas()
          ? FAIRY[i % 5]
          : ['#ffe6a0', '#ffc0a0', '#fff4d8'][i % 3]
        : '#b98a5a';
    g.fillRect(s, q, 2, 2);
  });
  g.globalCompositeOperation = 'lighter';
  STRING.forEach((b) => light(g, (b.l ? -b.p : b.p) + ox, b.p / 2 - b.v + oy, 7, '#ffb765', 0.35));
  if (room.state.lamp) {
    const l = item('lamp');
    light(g, l.x - l.y + ox, (l.x + l.y + 12) / 2 - 26 + oy, 34, '#ffc070', 0.45);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// ---------- 整个画面 ----------
const onCushion = (i) => i && i.def.soft && i.id !== 'futon';
function roomBoxes() {
  if (room.at === 'park') return parkBoxes();
  const list = room.items.map((i) => ({ x0: i.x, x1: i.x + i.def.w, y0: i.y, y1: i.y + i.def.d, i })),
    dot = (o, r, k) => list.push({ x0: o.x - r, x1: o.x + r, y0: o.y - r, y1: o.y + r, [k]: 1 });
  // 坐垫本身在最底层，坐在上面的人和猫要和其他家具一起排前后
  if (here(me)) {
    if (!me.seat) dot(me, 3, 'me');
    else if (onCushion(me.seat)) dot(me, 5, 'me');
  }
  if (here(cat) && !cat.jump) {
    if (!cat.on) dot(cat, 3, 'cat');
    else if (onCushion(cat.on)) dot(cat, 5, 'cat');
  }
  for (const p of folkHere()) list.push({ x0: p.x - 3, x1: p.x + 3, y0: p.y - 3, y1: p.y + 3, who: p });
  // 软垫、被褥贴着地，永远垫在最下面
  const flatOnes = list.filter((b) => b.i?.def.soft),
    rest = list.filter((b) => !b.i?.def.soft);
  return [...sortBoxes(flatOnes), ...sortBoxes(rest)];
}
function drawEmotes(g, ox, oy) {
  for (const e of room.emotes) {
    if (e.t < 0 || !here(e.who)) continue;
    const im = EMOTE[e.k],
      [s, y] = spot2(e.who, ox, oy),
      up = e.who === cat ? 17 : me.act === 'sleep' ? 14 : 30;
    g.globalAlpha = Math.min(1, (1.3 - e.t) * 3);
    g.drawImage(im, Math.round(s + e.dx - im.width / 2), Math.round(y - up - e.t * 11));
    g.globalAlpha = 1;
  }
}
function drawSteam(g, ox, oy) {
  const puff = (x, y, z) => {
    const s = x - y + ox,
      q = (x + y) / 2 - z + oy;
    g.fillStyle = '#fff8ec';
    for (let i = 0; i < 7; i++) {
      const k = (room.t * 0.5 + i / 7) % 1;
      g.globalAlpha = 0.4 * (1 - k);
      g.fillRect(Math.round(s + Math.sin(k * 7 + i) * 2), Math.round(q - k * 13), 1, 2);
    }
    g.globalAlpha = 1;
  };
  const d = item('desk'),
    t = item('table');
  puff(d.x + 6, d.y + 17, 30);
  const k = item('stove');
  puff(k.x + 17, k.y + 5, 27);
  if (room.state.tea) puff(t.x + 6, t.y + 23, 19);
  // 灶上的小锅
  const c = item('kitchen');
  puff(c.x + 21, c.y + 9, 36);
}
// 家具脚下的影子，朝远离纸灯的方向偏一点，东西才像真的放在地上
function drawShadows(ox, oy) {
  use(G, ox, oy);
  const lamp = item('lamp');
  for (const i of room.items) {
    if (i.id === 'futon' || room.drag?.i === i) continue;
    const { w, d, soft } = i.def,
      e = i.id === 'table' ? 6 : 0,
      dx = clamp((i.x + w / 2 - lamp.x) / 30, 0, 3),
      dy = clamp((i.y + d / 2 - lamp.y) / 30, 0, 3),
      k = soft ? 1 : 2;
    const at = (p, c) =>
      flat(
        Math.round(clamp(i.x - e - p + dx, 0, ROOM.w)),
        Math.round(clamp(i.y - e - p + dy, 0, ROOM.d)),
        Math.round(clamp(i.x + w + e + p + dx * k, 0, ROOM.w)),
        Math.round(clamp(i.y + d + e + p + dy * k, 0, ROOM.d)),
        0,
        c,
      );
    at(2, 'rgba(64,30,36,.13)');
    at(0, 'rgba(64,30,36,.2)');
  }
}
// 灯光里慢慢飘的细尘
function drawDust(g, ox, oy, t) {
  if (!room.state.lamp) return;
  const l = item('lamp');
  g.fillStyle = '#fff0c0';
  for (let i = 0; i < 26; i++) {
    const a = hash(i, 301) * 90,
      b = hash(i, 302) * 90,
      z = 12 + ((hash(i, 303) * 60 + t * (1.2 + hash(i, 304))) % 60),
      x = l.x + 10 + a + Math.sin(t * 0.3 + i) * 4,
      y = l.y + 10 + b + Math.cos(t * 0.23 + i * 2) * 4;
    g.globalAlpha = 0.5 * Math.max(0, Math.sin(((z - 12) / 60) * Math.PI)) * (0.5 + 0.5 * Math.sin(t * 0.8 + i * 3));
    g.fillRect(Math.round(x - y) + ox, Math.round((x + y) / 2 - z) + oy, 1, 1);
  }
  g.globalAlpha = 1;
}
function renderRoom() {
  const g = G,
    ox = -view.x,
    oy = -view.y,
    t = room.t;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  drawTown(g, ox, oy, t);
  g.drawImage(shellC.canvas, ox - SHELL_OX, oy - SHELL_OY);
  drawWindow(g, ox, oy, t, st.rain, room.state.window);
  drawArt(g, ox, oy);
  drawClock(g, ox, oy);
  drawFigs(g, ox, oy);
  drawTicket(g, ox, oy);
  drawNook(g, ox, oy);
  drawGate(g, ox, oy);
  drawRoofRain(g, ox, oy, t, st.rain);
  drawMonitor(t);
  drawTv(t);
  use(g, ox, oy);
  drawShadows(ox, oy);
  paintLitter();
  for (const b of roomBoxes()) {
    if (b.me) drawMe(g, ox, oy);
    else if (b.cat) drawCat(g, ox, oy);
    else {
      const i = b.i,
        lift = room.drag?.i === i ? 5 : 0,
        s = i.x - i.y + ox,
        y = ((i.x + i.y) >> 1) + oy;
      if (lift) {
        use(g, ox, oy);
        flat(i.x, i.y, i.x + i.def.w, i.y + i.def.d, 0, room.drag.ok ? 'rgba(120,220,150,.5)' : 'rgba(255,90,90,.5)');
      }
      const im = itemSprite(i, 'draw');
      if (i.id === 'shelf') drawShelf(g, i, ox, oy);
      else g.drawImage(im.c, s - im.ox, y - im.oy - lift);
      animateItem(g, i, ox, oy - lift);
      drawStash(g, i, ox, oy - lift);
      if (me.seat === i && !onCushion(i)) drawMe(g, ox, oy);
      if (i.id === 'futon' && room.state.sleep) {
        const o = itemSprite(i, 'over');
        g.drawImage(o.c, s - o.ox, y - o.oy);
      }
      if ((cat.on === i && !onCushion(i)) || cat.jump?.on === i) drawCat(g, ox, oy);
      if (i.id === 'box') {
        const o = itemSprite(i, 'over');
        g.drawImage(o.c, s - o.ox, y - o.oy - lift);
      }
    }
  }
  drawSteam(g, ox, oy);
  applyLight(g, ox, oy);
  // 窗外的灯火自己会亮，不受屋里明暗影响
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = room.state.lamp ? 0.12 : 0.4;
  // 跳过窗帘和中间的窗框
  const open = room.state.window;
  blitOnLeft(
    g,
    outC.canvas,
    WIN.y,
    WIN.z,
    WIN.w,
    WIN.h,
    ox,
    oy,
    (i) => i < 6 || i > WIN.w - 8 || (!open && Math.abs(i - WIN.w / 2) < 3),
  );
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  drawBulbs(g, ox, oy);
  drawDust(g, ox, oy, t);
  drawDustFall(g, ox, oy);
  drawEmotes(g, ox, oy);
}

function stepRoom(dt) {
  room.t += dt;
  if (room.at === 'lift') {
    me.blink = (me.blink + dt) % 3.7;
    return stepLift(dt);
  }
  if (room.at === 'tram') return stepTram(dt);
  stepMe(dt);
  if (here(cat)) stepCat(dt);
  if (room.at === 'base') stepBase(dt);
  else if (room.at === 'park') stepPark(dt);
  else if (room.at === 'shop') stepShop(dt);
  else {
    stepSecret(dt);
    stepCard(dt);
  }
  for (const e of room.emotes) e.t += dt;
  room.emotes = room.emotes.filter((e) => e.t < 1.3);
  stepStorm(dt);
  stepPi(dt);
  stepTown(dt);
  drawOutside(room.t, st.rain, dt);
}

// ---------- 点击与布置 ----------
// 屏幕位置 → 点到了谁。从最前面的开始找
function pickAt(s, y) {
  const [cs, cy] = spot2(cat, 0, 0);
  if (room.at === 'home' && onNook(s, y)) return { wall: 'nook' };
  if (here(cat) && Math.abs(s - cs) < 12 && y > cy - 18 && y < cy + 4) return { cat: 1 };
  const at = room.at === 'park' && pickPark(s, y);
  if (at) return at;
  for (const b of roomBoxes().reverse()) {
    if (!b.i || b.i === PARK_MINE || (b.i.id === 'shelf' && secret.open)) continue;
    const i = b.i,
      a = i.x - i.y,
      c = (i.x + i.y) >> 1;
    for (const part of i.id === 'box' ? ['over', 'draw'] : ['draw']) {
      const im = itemSprite(i, part),
        px = s - a + im.ox,
        py = y - c + im.oy;
      if (px >= 0 && py >= 0 && px < im.c.width && py < im.c.height && im.g.getImageData(px, py, 1, 1).data[3] > 120)
        return { i: i.id === 'desk' && !room.edit && onPi(s, y) ? PI : i };
    }
  }
  // 墙上的窗、门、壁橱
  const hide = room.at === 'base' ? pickBaseWall(s, y) : room.at === 'shop' && pickShopWall(s, y);
  if (hide) return hide;
  if (room.at !== 'home');
  else if (s < 0) {
    const wy = -s,
      z = wy / 2 - y;
    if (wy > WIN.y && wy < WIN.y + WIN.w && z > WIN.z - 4 && z < WIN.z + WIN.h) return { wall: 'window' };
    if (wy > DOOR.y && wy < DOOR.y + DOOR.w && z > 0 && z < DOOR.h) return { wall: 'door' };
  } else {
    const z = s / 2 - y;
    if (s > CLOSET.x && s < CLOSET.x + CLOSET.w && z > 0 && z < CLOSET.h) return { wall: 'closet' };
  }
  const x = (2 * y + s) / 2,
    yy = (2 * y - s) / 2;
  if (x > 0 && yy > 0 && x < AREA.w && yy < AREA.d) return { floor: [x, yy] };
  return {};
}
const toRoom = (e) => [
  Math.floor((e.clientX * dpr) / cam.k + cam.x - view.w / 2),
  Math.floor((e.clientY * dpr) / cam.k + cam.y - view.h / 2),
];
function roomTap(e) {
  if (park.run) return;
  // 坐货梯时点一下可以快进
  if (room.at === 'lift') return void (ride.t = Math.max(ride.t, ride.T - 0.8));
  const at = toRoom(e),
    h = pickAt(...at),
    s = room.state;
  if (room.edit || secret.t >= 0) return;
  if (room.at === 'shop' && me.y > 158) return; // 还没进门，或者正要走
  if (h.folk || h.tray !== undefined || h.ramp || h.arena) tapPark(h);
  else if (room.at === 'park' && park.go);
  else if (h.cat) petCat();
  else if (room.at === 'base' && h.i && pickGadget(...at)) pickGadget(...at).tap();
  else if (h.wall === 'nook') boardLift();
  else if (h.i?.id === 'shelf' && onBook(...at)) pullBook();
  else if (h.i) useItem(h.i);
  else if (room.at === 'base' && !h.floor) tapBaseWall(h);
  else if (room.at === 'shop' && h.wall) tapShopWall(h);
  else if (h.wall === 'window')
    goTo(28, WIN.y + 60, () => {
      me.dir = 2;
      s.window = !s.window;
      note(s.window ? '推开窗，雨声一下子近了' : '关上窗，屋里安静下来');
      saveRoom();
    });
  else if (h.wall === 'door') goTo(12, DOOR.y + 12, askWhere);
  else if (h.wall === 'closet')
    goTo(
      CLOSET.x + 12,
      14,
      () => ((me.dir = 3), note(pick(['壁橱门关不上了，里面塞太满', '翻出一件去年的毛衣', '被子有太阳的味道']))),
    );
  else if (h.floor) goTo(...h.floor);
  else if (room.at === 'home' && onDownstairsMart(...at)) fade(enterShop);
}
function fits(i, x, y) {
  if (x < 0 || y < 0 || x + i.def.w > ROOM.w || y + i.def.d > ROOM.d) return false;
  if (x < 26 && y + i.def.d > DOOR.y - 2 && !i.def.soft) return false; // 别把门堵住
  return !room.items.some(
    (o) => o !== i && x < o.x + o.def.w && o.x < x + i.def.w && y < o.y + o.def.d && o.y < y + i.def.d,
  );
}
function roomDown(e) {
  if (!room.edit) return false;
  const [s, y] = toRoom(e),
    { i } = pickAt(s, y);
  if (!i) return false;
  if (i.id === 'shelf') {
    note('书架纹丝不动，像是长在墙上');
    return false;
  }
  standUp();
  if (cat.on) leaveSpot();
  cat.then = null;
  cat.path = [];
  room.drag = { i, s, y, x0: i.x, y0: i.y, ok: true };
  return true;
}
function roomDrag(e) {
  const d = room.drag,
    [s, y] = toRoom(e),
    a = s - d.s,
    b = (y - d.y) * 2;
  d.i.x = clamp(Math.round((d.x0 + (b + a) / 2) / 2) * 2, 0, ROOM.w - d.i.def.w);
  d.i.y = clamp(Math.round((d.y0 + (b - a) / 2) / 2) * 2, 0, ROOM.d - d.i.def.d);
  d.ok = fits(d.i, d.i.x, d.i.y);
}
function roomDrop() {
  const d = room.drag;
  room.drag = null;
  if (!d.ok) {
    [d.i.x, d.i.y] = [d.x0, d.y0];
    note('这里放不下');
  }
  const g = makeGrid(3);
  for (const o of [me, cat]) {
    const c = nearestFree(o.x, o.y, g);
    if (c) [o.x, o.y] = [(c[0] + 0.5) * CELL, (c[1] + 0.5) * CELL];
  }
  saveRoom();
}
function setEdit(v) {
  room.edit = v;
  $('edit').textContent = v ? '摆好了' : '布置';
  $('edit').setAttribute('aria-pressed', v);
  $('tidy').hidden = !v;
  if (v) note('拖动家具，随便摆');
}

// ---------- 进出 ----------
let roomReady = false;
function enterRoom() {
  if (rush.on) endRush();
  const first = !roomReady;
  if (!roomReady) {
    buildShell();
    loadRoom();
    loadArt();
    roomReady = true;
  }
  if (!homeCam) homeCam = { x: cam.x, y: cam.y, k: cam.k };
  resetPlace();
  room.on = true;
  game.map = 'room';
  drift.on = false;
  puffs.length = 0;
  document.body.classList.add('room');
  standUp();
  // 刚打开网页时就坐在屋里，从外面回来则站在门口
  Object.assign(me, first ? { x: 108, y: 114, dir: 1 } : { x: 36, y: DOOR.y + 10, dir: 0 }, { path: [], then: null });
  buildTown();
  resize(true);
  room.follow = true;
  Object.assign(cam, roomCamTarget(), { vx: 0, vy: 0 });
  drawOutside(room.t, st.rain, 0);
  note(
    pick([
      '我回来了。小花抬头看了你一眼',
      xmas() ? '下雪了，待在家里最舒服' : '下雨天，就待在家里吧',
      '小花伸了个懒腰',
    ]),
  );
}
function exitRoom() {
  setEdit(false);
  standUp();
  resetPlace();
  room.state.music = false;
  room.on = false;
  game.map = 'city';
  document.body.classList.remove('room');
  Object.assign(cam, homeCam, { vx: 0, vy: 0 });
  homeCam = null;
  resize();
  saveRoom();
}
const leaveRoom = () => fade(exitRoom);
function click() {
  if (sound.on) sound.tone(1400, sound.ctx.currentTime, 0.04, 0.08);
  saveRoom();
}
function initRoom() {
  $('fit').onclick = () => {
    room.wide = !room.wide;
    $('fit').textContent = room.wide ? '贴近' : '全屋';
    resize(true);
    room.follow = true;
    Object.assign(cam, roomCamTarget(), { vx: 0, vy: 0 });
  };
  $('home').onclick = () => fade(base.out ? backToBase : enterRoom);
  $('edit').onclick = () => setEdit(!room.edit);
  $('tidy').onclick = () => {
    for (const i of room.items) [i.x, i.y] = [i.def.x, i.def.y];
    saveRoom();
    note('恢复成原来的样子');
  };
  $('dress').onclick = () => {
    room.outfit = (room.outfit + 1) % OUTFITS.length;
    emote('heart', me);
    note(`换上了：${OUTFITS[room.outfit].n}`);
    saveRoom();
  };
}

// 墙上的画框：挂着你在电脑里画的画
const ART_KEY = 'tokyo-art';
const artC = canvas(32, 24);
function loadArt() {
  let d = null;
  try {
    d = localStorage.getItem(ART_KEY);
  } catch {}
  paintPixels(artC, d && d.length === 768 ? d : DEFAULT_ART);
}
function drawArt(g, ox, oy) {
  use(g, ox, oy);
  onR(109, 47, 34, 28, '#6e4229');
  onR(110, 48, 32, 26, '#a86f42');
  blitFace(g, artC.canvas, 'l', 110, 0, 49, ox, oy);
}
// 雨打在墙头瓦檐上溅起的水花
function drawRoofRain(g, ox, oy, t, rain) {
  if (rain < 0.03 || xmas()) return;
  for (let i = 0; i < rain * 70; i++) {
    const k = t * (2.2 + hash(i, 5)) + hash(i, 6) * 9,
      n = Math.floor(k),
      f = k - n,
      p = hash(i, n);
    const [x, y] = i & 1 ? [p * ROOM.w, -3] : [-3, p * ROOM.d],
      s = Math.round(x - y) + ox,
      q = Math.round((x + y) / 2 - ROOM.h) + oy;
    g.globalAlpha = 0.8 * (1 - f);
    g.fillStyle = '#cfe4ff';
    if (f < 0.35) g.fillRect(s, q - 2, 1, 2);
    else {
      g.fillRect(s - 1 - Math.round(f * 2), q - 2, 1, 1);
      g.fillRect(s + 1 + Math.round(f * 2), q - 2, 1, 1);
    }
  }
  g.globalAlpha = 1;
}
// 镜头：贴近时跟着小人走，全屋时停在正中
function roomCamTarget() {
  if (room.at === 'base') return baseCamTarget();
  if (room.at === 'shop') return martCamTarget();
  if (room.at === 'park') return parkCamTarget();
  const c = { x: 13, y: 44 };
  if (room.wide) return c;
  const k = 0.52,
    x = me.x - me.y,
    y = (me.x + me.y) / 2 - 24;
  return { x: c.x + (x - c.x) * k, y: c.y + (y - c.y) * k };
}
function followRoom(dt) {
  if (me.path.length) room.follow = true;
  if (!room.follow || room.edit || ptr.size || room.at === 'lift') return;
  const t = roomCamTarget(),
    f = 1 - Math.exp(-dt * 2.2);
  cam.x += (t.x - cam.x) * f;
  cam.y += (t.y - cam.y) * f;
}

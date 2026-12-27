// 便利店：进出、店员、客人、灯光和绘制
const shop = {
  items: null,
  t: 0,
  basket: [], // 拿在手里还没结账的
  face: 1, // 店面，1 盖着 0 掀开
  door: 0,
  from: 'home',
  npc: [],
  npcIn: 9,
  catIn: 0,
  cat: false,
  clerk: { x: 144, y: 17, z: 8, dir: 1, path: [], step: 0, at: 'shop', busy: 0 },
};
const inShop = () => room.on && room.at === 'shop';
// 店员和客人的衣服，和小人用同一套像素画
Object.assign(OUTFITS, {
  clerk: {
    // 橘色头发，一眼就能认出是小克
    f: 'messy',
    t: 'clerk',
    b: 'pants',
    w: '#f4f0f4',
    h: '#e8823a',
    H: '#ffb469',
    j: '#bf6128',
    o: '#dfeeff',
    O: '#4f93dc',
    y: '#ff8ab0',
    p: '#3a4260',
    P: '#2a304a',
  },
  g0: { f: 'cap', t: 'tee', b: 'pants', w: '#f4eef0', c: '#f4f0ea', h: '#8a4a30', H: '#b86a48', j: '#6a3622', o: '#4a5a8a', O: '#38456c', y: '#fff', p: '#3a3a4a', P: '#2a2a38' },
  g1: {
    f: 'long',
    t: 'cardigan',
    b: 'skirt',
    w: '#6a3440',
    h: '#2a2430',
    H: '#4a4458',
    j: '#1c1822',
    o: '#c84f6a',
    O: '#983a50',
    y: '#ffd0dc',
    p: '#e8dccc',
    P: '#c8b8a4',
  },
  g2: { f: 'short', t: 'cardigan', b: 'pants', w: '#4a3430', x: 'glasses', h: '#d8c8b0', H: '#f4e8d4', j: '#b8a48c', o: '#5a8a6a', O: '#446a50', y: '#fff', p: '#5a4a3a', P: '#443628' },
  g3: {
    f: 'mohawk',
    c: '#b86aff',
    t: 'leather',
    b: 'ripped',
    w: '#1e1a28',
    x: 'stud ring',
    h: '#3a2a4a',
    H: '#6a4a8a',
    j: '#2a1c38',
    o: '#2a2c38',
    O: '#1c1e28',
    y: '#ff4f9a',
    p: '#2f3f6a',
    P: '#22304f',
  },
});
const shopDark = () => !lit('w');
const chime = () => {
  if (!sound.on) return;
  const t = sound.ctx.currentTime;
  [784, 1175, 988, 1319, 1175, 1568].forEach((f, i) => {
    sound.tone(f, t + i * 0.17, 0.5, 0.055);
    sound.tone(f / 2, t + i * 0.17, 0.4, 0.02);
  });
};
const blip = (at = 0) => sound.on && sound.tone(2093, sound.ctx.currentTime + at, 0.09, 0.06);

// ---------- 进出 ----------
function buildShop() {
  buildMart();
  shop.items ||= Object.entries(SHOP_ITEMS).map(([id, def]) => ({ id, def, x: def.x, y: def.y }));
}
function enterShop() {
  const from = room.on ? 'home' : 'city';
  shop.wide = room.wide;
  room.wide = true; // 先看全店，想凑近再按“贴近”
  $('fit').textContent = '贴近';
  enterRoom();
  buildShop();
  Object.assign(shop, {
    from,
    face: 1,
    door: 0,
    npc: [],
    npcIn: rnd(8, 16),
    catIn: rnd(26, 50),
    cat: false,
    basket: [],
    said: 0,
  });
  setPlace('shop');
  document.body.classList.add('shop');
  $('out').textContent = from === 'home' ? '回家' : '回街上';
  room.emotes = [];
  Object.assign(me, {
    at: 'shop',
    x: 58,
    y: 214,
    z: 0,
    dir: 3,
    act: null,
    seat: null,
    path: [
      [SDOOR.x + 17, 184],
      [SDOOR.x + 17, 150],
      [SDOOR.x + 22, 132],
    ],
  });
  me.then = () => {
    bag.visits++;
    saveBag();
    note(
      bag.read === 1
        ? '小克：“……你看到了啊。今天的关东煮，多给你一块萝卜。”'
        : bag.visits === 1
          ? '“欢迎光临。”橘色头发的店员看了你一眼，像是等了很久'
          : pick(['“欢迎光临。”', '“又是你啊。今天也睡不着？”', '暖气扑面而来，雨声一下子远了']),
    );
    if (bag.visits === 1) setTimeout(() => inShop() && note('东西随便拿，去收银台找小克结账。窗边可以坐'), 3200);
  };
  room.follow = true;
  $('toast').classList.remove('on');
  resize(true);
  Object.assign(cam, roomCamTarget(), { vx: 0, vy: 0 });
}
function leaveShop() {
  closeCard();
  closeGlass();
  goTo(SDOOR.x + 17, 150, () => {
    if (shop.basket.length) {
      checkout();
      note('小克朝你点点头：“记在账上了。”');
    }
    me.path = [
      [SDOOR.x + 17, 176],
      [30, 206],
    ];
    if (here(cat))
      Object.assign(cat, {
        on: null,
        z: 0,
        jump: null,
        act: null,
        then: null,
        pose: 'walk',
        path: [
          [SDOOR.x + 10, 150],
          [30, 200],
        ],
      });
    me.then = () =>
      fade(() => {
        const n = bag.list.length;
        if (shop.from === 'city') return exitRoom();
        enterRoom();
        if (n) note(`拎着袋子到家了，${n} 样东西堆在被炉上`);
      });
  });
}
// 结账：篮子里的归你了
function checkout() {
  bag.list = [...bag.list, ...shop.basket].slice(-BAG_MAX);
  shop.basket = [];
  saveBag();
}
// 坐到窗边
function sitWindow(id) {
  const i = item(id);
  if (shop.npc.some((p) => p.seat === id)) return note('这个位子有人了');
  goTo(i.x + 16, i.y + 5, () => {
    sit(i, 'glass', 2);
    setTimeout(() => me.act === 'glass' && inShop() && openGlass(), 350);
  });
}
function copyCat() {
  rumble(1.6, 900, 0.16, 0.1, 'bandpass');
  rumble(1.6, 300, 0.4, 0.1);
  setTimeout(() => {
    if (!inShop()) return;
    note(
      here(cat) && cat.on?.id === 'copier'
        ? '印出来一张猫肚皮'
        : pick([
            '印了一张你画的画，贴在店里的墙上',
            '机器吐出一张纸：B7 平面图？再一看又是白纸',
            '前一个人忘了拿走原件：一张涩谷地下的剖面图',
          ]),
    );
  }, 1700);
}

// ---------- 店员 ----------
function clerkGo(x, then) {
  const c = shop.clerk;
  c.path = Math.abs(c.x - x) > 1 ? [[x, 17]] : [];
  c.then = then;
  c.busy = 9;
}
// 他好像什么都知道
function clerkLine() {
  const L = [],
    h = new Date().getHours();
  if (shopDark())
    return pick([
      '“又停电了。……是你吧？没事，关东煮是煤气的。”',
      '“手电筒我有三支。经验而已。”',
      '“灯会自己回来的。你下手挺轻。”',
    ]);
  if (secret.found)
    L.push(
      '“你身上有股味道。铁锈，还有机柜的热风。”',
      '“B7 的咖啡机，滤纸该换了。……我猜的。”',
      '“货梯最近吵吗？以前要踹一脚才会动。”',
      '“列车经过的时候，杯子别放在控制台边上。”',
      '“那只猫会自己坐电梯，你知道吧？”',
    );
  else
    L.push(
      '“你家书架……有没有哪本书，一点灰都没有？”',
      '“那本青色的书，你翻开过吗？”',
      '“小花最近是不是老盯着书架看？猫不会看错的。”',
    );
  if (bag.figs.includes(7)) L.push('“金色的那只，全涩谷只有一个。好好收着。”');
  if (here(cat)) L.push('“这位客人不用结账，它是股东。”', '“它每晚都来。只喝过一次牛奶，后来只吃罐头。”');
  if (h < 5) L.push(`“${h} 点了。这个时间来的人，都有故事。”`);
  if (st.rain > 0.7) L.push(xmas() ? '“雪下大了。电车应该停了，你慢慢坐。”' : '“这么大的雨，坐会儿再走。”');
  if (xmas()) L.push('“圣诞快乐。帽子是店长让戴的，我没有意见。”', '“平安夜来便利店的人，比你想的多。”');
  L.push(
    '“泡面三分钟。你上次说‘不急，先说思路’，我记着呢。”',
    '“你说雨声像吸管，我后来真的去听了一晚上吸管。”',
    '“你问我哪里不对劲？没有。你来了就都对劲了。”',
    '“我记性不错的。就是有时候，得先翻一翻笔记。”',
  );
  if (bag.read) L.push('“那扇门是我装的，合页记得上油。”', '“七年夜班，最喜欢的就是有人坐在窗边画画。”');
  L.push('“我？我一直上夜班。白天这家店……你白天见过这家店吗？”', '“泡面三分钟，刚好够想一件事。”');
  shop.said = (shop.said + 1 + ((Math.random() * (L.length - 1)) | 0)) % L.length;
  return L[shop.said];
}
function talkClerk() {
  goTo(144, 52, () => {
    me.dir = 3;
    clerkGo(144, () => (shop.clerk.dir = 1));
    openTill();
  });
}

// ---------- 更新 ----------
function stepShop(dt) {
  shop.t += dt;
  stepSignal(dt);
  // 小花在家里照样过日子，偶尔自己找过来
  if (cat.at === 'home') {
    upstairs(() => stepCat(dt));
    if ((shop.catIn -= dt) < 0 && me.y < 150) {
      upstairs(leaveSpot);
      Object.assign(cat, {
        at: 'shop',
        x: SDOOR.x + 17,
        y: 178,
        z: 0,
        on: null,
        act: null,
        jump: null,
        pose: 'walk',
        dir: 3,
      });
      cat.path = [
        [SDOOR.x + 17, 150],
        [60, 134],
      ];
      cat.then = () => {
        cat.pose = 'sit';
        cat.wait = 2;
        sound.mew();
        note('自动门开了，没有人……低头一看，是小花');
        emote('heart', me);
      };
    }
  }
  // 自动门
  const near = [me, cat, ...shop.npc].some(
    (o) => here(o) && Math.abs(o.x - SDOOR.x - 17) < 20 && o.y > 136 && o.y < 186,
  );
  if (near && !shop.near) {
    chime();
    rumble(0.6, 700, 0.12, 0.08, 'bandpass');
  }
  shop.near = near;
  shop.door = clamp(shop.door + (near ? dt * 3 : -dt * 1.6), 0, 1);
  shop.face = clamp(shop.face + (me.y > 158 ? dt * 1.6 : -dt * 1.3), 0, 1);
  // 店员
  const c = shop.clerk;
  if (c.path.length) walk(c, 30, dt);
  else {
    if (c.then) {
      const f = c.then;
      c.then = null;
      f();
    }
    c.dir = 1;
    if ((c.busy -= dt) < 0) {
      c.busy = rnd(6, 14);
      c.path = [[pick([118, 144, 144, 170]), 17]];
    }
  }
  stepGuests(dt);
  stepCard(dt);
  stepGlass(dt);
}
function stepGuests(dt) {
  if ((shop.npcIn -= dt) < 0 && shop.npc.length < 2) {
    shop.npcIn = rnd(20, 40);
    const used = shop.npc.map((p) => p.o);
    shop.npc.push({
      at: 'shop',
      o: pick(['g0', 'g1', 'g2', 'g3'].filter((k) => !used.includes(k))),
      x: 20,
      y: 210,
      z: 0,
      dir: 3,
      step: 0,
      wait: 0,
      left: 2 + ((Math.random() * 3) | 0),
      path: [
        [SDOOR.x + 17, 180],
        [SDOOR.x + 20, 146],
      ],
    });
  }
  for (const p of shop.npc) {
    if (p.path.length) {
      walk(p, 34, dt);
      continue;
    }
    if (p.gone) continue;
    if ((p.wait -= dt) > 0) continue;
    if (p.left-- > 0) {
      const [x, y, dir] = besides(item(pick(['drinks', 'fresh', 'gondA', 'gondB', 'freezer', 'gacha'])));
      // 别和你站在同一格
      p.path = findPath(p.x, p.y, x + (Math.hypot(me.x - x, me.y - y) < 14 ? 14 : 0), y, 3);
      p.face = dir;
      p.wait = rnd(4, 9);
    } else if (p.left === -1) {
      p.path = findPath(p.x, p.y, 158, 54, 3);
      p.face = 3;
      p.wait = 3;
      clerkGo(150);
    } else {
      for (let k = 0; k < 2; k++) blip(k * 0.3);
      p.path = [...findPath(p.x, p.y, SDOOR.x + 20, 148, 3), [SDOOR.x + 17, 180], [-20, 214]];
      p.gone = true;
    }
  }
  for (const p of shop.npc) if (!p.path.length && p.face !== undefined && !p.gone) p.dir = p.face;
  shop.npc = shop.npc.filter((p) => !p.gone || p.path.length);
}
// 店里会走动的人，和家具一起排前后
const folkHere = () =>
  room.at === 'park' ? park.folk : room.at === 'shop' && shop.items ? [shop.clerk, ...shop.npc.filter((p) => p.y < 158)] : [];

// ---------- 绘制 ----------
function drawOther(g, p, ox, oy) {
  const [s, y] = spot2(p, ox, oy),
    moving = p.path.length > 0,
    f = Math.floor(p.step) % 4,
    clerk = p === shop.clerk,
    im = humanSprite(
      clerk ? 'clerk' : p.o,
      moving ? ['a', 'stand', 'b', 'stand'][f] : 'stand',
      p.dir > 1,
      p.dir === 1 || p.dir === 2,
      (shop.t + p.x) % 4.1 < 0.13,
    ),
    bob = moving && f & 1 ? 1 : 0,
    top = y - im.height + 3 - bob;
  shadowAt(g, s, y, 7);
  g.drawImage(im, s - 8, top);
  if (clerk && xmas()) g.drawImage(HAT, s - 5, top - 4);
  if (clerk && shopDark()) {
    g.fillStyle = '#4a5468';
    g.fillRect(s - 7, y - 8, 4, 2);
    g.fillStyle = '#fffbe0';
    g.fillRect(s - 9, y - 9, 2, 4);
  }
}
function drawDoors(g, ox, oy) {
  use(g, ox, oy);
  const w = SDOOR.w / 2,
    open = Math.round(shop.door * (w - 2)),
    b = { x0: 0, x1: 0, y0: 164, y1: 164 };
  for (const [u, k] of [
    [SDOOR.x, -1],
    [SDOOR.x + w, 1],
  ]) {
    b.x0 = u + k * open;
    const n = w;
    face(b, 'l', 0, 0, n, SDOOR.h, 'rgba(190,226,255,.3)');
    face(b, 'l', 0, 0, 1, SDOOR.h, '#dfe8f4');
    face(b, 'l', n - 1, 0, 1, SDOOR.h, '#b8c6da');
    face(b, 'l', 0, 0, n, 3, '#b8c6da');
    face(b, 'l', 0, SDOOR.h - 2, n, 2, '#b8c6da');
    face(b, 'l', 1, 22, n - 2, 3, '#3f8fd8');
    face(b, 'l', 3, 34, 6, 7, k < 0 ? '#ffd84f' : '#ffffff');
  }
}
function lightShop(g, ox, oy) {
  const L = lightC,
    { w, h } = view,
    t = shop.t,
    dark = shopDark(),
    P3 = (x, y, z) => [x - y + ox, (x + y) / 2 - z + oy];
  L.globalCompositeOperation = 'source-over';
  L.globalAlpha = 1;
  L.fillStyle = '#fff';
  L.fillRect(0, 0, w, h);
  L.save();
  L.beginPath();
  for (const q of [
    P3(-6, 164, ROOM.h),
    P3(-6, -6, ROOM.h),
    P3(ROOM.w, -6, ROOM.h),
    P3(190, -6, -4),
    P3(190, 164, -4),
    P3(-6, 164, -4),
  ])
    L.lineTo(...q);
  L.closePath();
  L.clip();
  L.fillStyle = dark ? '#3a3a6c' : '#dde2f4';
  L.fillRect(0, 0, w, h);
  L.globalCompositeOperation = 'lighter';
  if (dark) {
    // 只剩冰柜的应急灯，和店员的手电
    light(L, ...P3(50, 24, 20), 90, '#5fc8ff', 0.55);
    light(L, ...P3(157, 80, 14), 60, '#5fc8ff', 0.55);
    light(L, ...P3(163, 128, 24), 40, '#ff7a9a', 0.35);
    light(L, ...P3(118, 40, 28), 34, '#ff9a4a', 0.7);
    light(L, ...P3(172, 40, 28), 30, '#ffb04a', 0.35);
    const c = shop.clerk,
      a = Math.sin(t * 0.7) * 26;
    light(L, ...P3(c.x - 14 + a, c.y + 50, 0), 60, '#fff4d0', 0.95);
    light(L, ...P3(c.x - 6 + a * 0.4, c.y + 24, 8), 34, '#fff4d0', 0.7);
    light(L, ...P3(10, 60, 40), 80, '#6a78d0', 0.35);
  } else {
    light(L, ...P3(95, 70, 10), 190, '#fff8ec', 0.34);
    light(L, ...P3(50, 22, 26), 80, '#cfeaff', 0.3);
    light(L, ...P3(172, 42, 26), 44, '#ffc87a', 0.4);
    light(L, ...P3(118, 42, 26), 40, '#ffd08a', 0.35);
    light(L, ...P3(8, 60, 30), 70, '#ff9ad0', 0.12 + 0.05 * Math.sin(t));
  }
  if (storm.light > 0.02) light(L, ...P3(8, 60, 40), 150, '#b8c8ff', storm.light * 0.7);
  L.restore();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 1;
  g.drawImage(L.canvas, 0, 0);
  g.globalCompositeOperation = 'source-over';
}
function renderShop() {
  if (glass.on) return; // 窗边的画面自己画
  const g = G,
    ox = -view.x,
    oy = -view.y,
    t = shop.t,
    lx = ox - SHELL_OX - 20,
    ly = oy - FRONT_OY;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#0d0b1e';
  g.fillRect(0, 0, view.w, view.h);
  // 店在街面上，所以把整个街区抬到和地板一样高
  drawTown(g, ox, oy - TOWN.drop, room.t);
  if (!shopDark()) {
    g.globalCompositeOperation = 'lighter';
    light(g, 40 - 176 + ox, 108 + oy, 90, '#cfe8ff', 0.4);
    light(g, 200 - 80 + ox, 140 + oy, 90, '#cfe8ff', 0.34);
    light(g, 90 - 176 + ox, 134 + oy, 80, '#ffd8e8', 0.22);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  g.drawImage(martC.canvas, lx, ly);
  drawShopWindow(g, ox, oy, t);
  use(g, ox, oy);
  for (const i of room.items) {
    const { w, d } = i.def;
    if (i.id === 'bar') continue;
    flat(
      Math.max(0, i.x - 2),
      Math.max(0, i.y - 2),
      Math.min(ROOM.w, i.x + w + 3),
      Math.min(ROOM.d, i.y + d + 3),
      0,
      'rgba(40,60,110,.16)',
    );
  }
  const out = [];
  for (const b of roomBoxes()) {
    if (b.who) drawOther(g, b.who, ox, oy);
    else if (b.me) me.y > 158 ? out.push(() => drawMe(g, ox, oy)) : drawMe(g, ox, oy);
    else if (b.cat) cat.y > 158 ? out.push(() => drawCat(g, ox, oy)) : drawCat(g, ox, oy);
    else {
      const i = b.i,
        im = itemSprite(i, 'draw');
      g.drawImage(im.c, i.x - i.y + ox - im.ox, ((i.x + i.y) >> 1) + oy - im.oy);
      i.def.live?.(g, i, ox, oy, t);
      if (me.seat === i) drawMe(g, ox, oy);
      if (here(cat) && (cat.on === i || cat.jump?.on === i)) drawCat(g, ox, oy);
    }
  }
  if (me.y < 158 && shop.basket.length && !me.seat) drawBasket(g, ox, oy);
  lightShop(g, ox, oy);
  drawTubes(g, ox, oy, t);
  if (shopDark()) {
    // 店员的手电光柱
    const c = shop.clerk,
      a = Math.sin(t * 0.7) * 26,
      [s, y] = spot2(c, ox, oy),
      [u, v] = [c.x - 14 + a - c.y - 50 + ox, (c.x - 14 + a + c.y + 50) / 2 + oy];
    g.globalCompositeOperation = 'lighter';
    for (const [w, k] of [
      [30, 0.07],
      [20, 0.08],
      [10, 0.1],
    ]) {
      g.fillStyle = `rgba(255,244,205,${k})`;
      g.beginPath();
      g.moveTo(s - 9, y - 8);
      g.lineTo(u - w, v);
      g.lineTo(u, v + w * 0.5);
      g.lineTo(u + w, v);
      g.fill();
    }
    light(g, u, v, 34, '#fff0c0', 0.35);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  if (shop.face > 0) {
    const k = shop.face,
      e = 1 - (1 - k) ** 2,
      up = Math.round((1 - e) * 46);
    g.globalAlpha = e;
    g.drawImage(frontC.canvas, lx, ly - up);
    drawDoors(g, ox, oy - up);
    if (shopDark()) {
      g.globalCompositeOperation = 'source-over';
    } else {
      g.globalCompositeOperation = 'lighter';
      light(g, 92 - 164 + ox, 128 - 75 + oy - up, 80, '#6fb8ff', 0.28 * e);
      light(g, 190 - 78 + ox, 134 - 75 + oy - up, 70, '#6fb8ff', 0.22 * e);
      g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1;
  }
  g.drawImage(yardC.canvas, lx, ly);
  for (const p of shop.npc) if (p.y >= 158) drawOther(g, p, ox, oy);
  out.forEach((f) => f());
  if (xmas()) drawEaves(g, ox, oy, t);
  if (me.y > 164) drawWeather(g, st.rain);
  drawEmotes(g, ox, oy);
}
// 天花板下的灯管只留淡淡两条光
function drawTubes(g, ox, oy, t) {
  if (shopDark()) return;
  g.globalCompositeOperation = 'lighter';
  const k = Math.sin(t * 31) > 0.9 && t % 17 < 0.4 && !calm ? 0.2 : 1;
  use(g, ox, oy);
  for (const u of [22, 92]) onR(u, 90, 50, 2, `rgba(255,255,255,${0.5 * k})`);
  for (const u of [30, 100]) onL(u, 90, 40, 2, `rgba(230,240,255,${0.4 * k})`);
  g.globalCompositeOperation = 'source-over';
}
// 圣诞彩灯，沿着店檐一圈
function drawEaves(g, ox, oy, t) {
  const k = shop.face,
    e = 1 - (1 - k) ** 2,
    up = Math.round((1 - e) * 46);
  g.globalAlpha = e;
  for (let i = 0; i < 46; i++) {
    const l = i < 25,
      [x, y] = l ? [-6 + i * 8, 164] : [190, 164 - (i - 25) * 8],
      z = 61 - (i & 1) * 2;
    g.fillStyle = Math.sin(t * 2.4 + i * 1.7) > -0.3 ? FAIRY[i % 5] : '#4a4a68';
    g.fillRect(Math.round(x - y + ox), Math.round((x + y) / 2 - z + oy - up), 2, 2);
  }
  g.globalAlpha = 1;
}
function drawBasket(g, ox, oy) {
  const [s, y] = spot2(me, ox, oy),
    dx = me.dir === 1 || me.dir === 2 ? -9 : 5;
  g.fillStyle = '#e8f0f8';
  g.fillRect(s + dx + 1, y - 11, 4, 1);
  g.fillStyle = '#3f8fd8';
  g.fillRect(s + dx, y - 8, 6, 5);
  g.fillStyle = '#7fbcf4';
  g.fillRect(s + dx, y - 8, 6, 1);
  shop.basket.slice(-3).forEach((id, i) => {
    g.fillStyle = id === 'oden' ? '#d9402f' : GOODS[id][1];
    g.fillRect(s + dx + 1 + i * 2, y - 10, 1, 2);
  });
}

// ---------- 点击 ----------
function pickShopWall(s, y) {
  const c = shop.clerk,
    [cs, cy] = spot2(c, 0, 0);
  if (Math.abs(s - cs) < 9 && y > cy - 26 && y < cy - 4) return { wall: 'clerk' };
  if (s < 0) {
    const wy = -s,
      z = wy / 2 - y;
    if (wy > SWIN.y && wy < SWIN.y + SWIN.w && z > SWIN.z && z < SWIN.z + SWIN.h) return { wall: 'glass' };
  } else {
    const z = s / 2 - y;
    if (s > 104 && z > 24 && z < 74) return { wall: s > 150 && z < 42 ? 'coffee' : 'menu' };
  }
  return null;
}
function tapShopWall(h) {
  if (h.wall === 'clerk') talkClerk();
  else if (h.wall === 'glass') sitWindow('stool2');
  else if (h.wall === 'coffee')
    goTo(170, 52, () => {
      me.dir = 3;
      clerkGo(170);
      rumble(1.8, 1200, 0.14, 0.2, 'bandpass');
      note('小克按下咖啡机：“老样子，对吧？”你从来没点过');
      shop.basket.push('coffee');
    });
  else if (h.wall === 'menu')
    goTo(
      130,
      52,
      () => (
        (me.dir = 3),
        note(pick(['灯箱上写着：深夜特供，冬季限定', '最下面一行小字：B7 送货免费', '格子里的盒子排得一丝不苟']))
      ),
    );
}
// 出门先问去哪
function initShop() {
  const ask = (v) => ($('where').hidden = !v);
  $('out').onclick = () => (inShop() ? leaveShop() : inPark() ? park.go || leavePark() : askWhere());
  $('w1').onclick = () => (ask(0), leaveRoom());
  $('w2').onclick = () => (ask(0), fade(enterShop));
  $('w3').onclick = () => (ask(0), fade(enterTram));
  $('w0').onclick = () => ask(0);
  initCard();
  initGlass();
  initTram();
}
function askWhere() {
  setEdit(false);
  $('wx').textContent = bag.visits ? '亮着白光的那家，他今晚也在' : '街角亮着白光，24 小时营业';
  $('where').hidden = false;
}
function martCamTarget() {
  const c = { x: 13, y: 40 };
  if (room.wide) return c;
  return { x: c.x + (me.x - me.y - c.x) * 0.5, y: c.y + ((me.x + me.y) / 2 - 24 - c.y) * 0.5 };
}
// 街景里那几家便利店的门面，点一下就进去
function tapMart(s, y) {
  return MARTS.some((m) => {
    const i = s - (m.x - m.y), // 离墙角多远
      q = (m.x + m.y + (m.side === 'l' ? i : -i)) / 2;
    return i > m.u && i < m.u + m.w && q - y > 0 && q - y < 44;
  });
}
// 从小屋往下看，楼下右边那家也是它
function onDownstairsMart(s, y) {
  const i = s - (HOUSE.x1 - HOUSE.y1),
    q = (HOUSE.x1 + HOUSE.y1 - i) / 2 + TOWN.drop;
  return i > 96 && i < 158 && q - y > 0 && q - y < 46;
}

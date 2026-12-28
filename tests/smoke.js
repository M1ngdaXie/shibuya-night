// 冒烟测试：加速模拟两张地图和街景，检查有没有报错、卡死或穿帮。
// 需要 Playwright：npm i -D playwright && npx playwright install chromium && node tests/smoke.js
const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

const PAGE = 'file://' + path.resolve(__dirname, '../index.html');

// 以下函数在网页里执行
const street = () => {
  exitRoom();
  let carHitsPerson = 0;
  const phases = new Set();
  for (let i = 0; i < 30 * 150; i++) {
    step(1 / 30);
    phases.add(sig.phase);
    if (i % 5) continue;
    for (const l of lanes)
      for (const c of l.cars) {
        const b = carBox(l, c);
        for (const p of people)
          if (p.st === 'cross' && p.legs === 1 && p.x > b.x0 && p.x < b.x1 && p.y > b.y0 && p.y < b.y1) carHitsPerson++;
      }
  }
  render();
  return { phases: [...phases], carHitsPerson };
};

// 只会躲车和躲路障的简单司机
const highway = () => {
  exitRoom();
  enterGame('hw');
  let n = 0;
  let chased = false;
  while (game.state !== 'over' && n++ < 60 * 600) {
    let best = 0,
      score = -Infinity;
    for (const o of [-46, -39, -26, -13, 0, 13, 26, 39, 46]) {
      let s = -Math.abs(o - hw.off) * 0.4;
      for (const c of hw.cars)
        if (c.t > hw.t - 35 && c.t < hw.t + 200 && Math.abs(c.off - o) < 17) s -= 240 - c.t + hw.t;
      if (heat.block && !heat.block.done && blocked(heat.block, o)) s -= 600;
      if (s > score) [score, best] = [s, o];
    }
    keys.clear();
    keys.add('ArrowUp');
    if (best > hw.off + 4) keys.add('ArrowRight');
    if (best < hw.off - 4) keys.add('ArrowLeft');
    step(1 / 60);
    chased ||= heat.on;
  }
  render();
  const r = { ended: game.state === 'over', seconds: n / 60, score: game.score, checkpoints: game.n, chased };
  leaveGame();
  return r;
};

const delivery = () => {
  exitRoom();
  enterGame('city');
  let n = 0;
  while (game.state !== 'over' && n++ < 60 * 600) {
    keys.clear();
    keys.add('ArrowUp');
    if (n % 90 < 30) keys.add('ArrowRight');
    if (n % 90 < 8) keys.add('Space');
    step(1 / 60);
  }
  render();
  const r = { ended: game.state === 'over', inside: Math.abs(game.x) < 230 && Math.abs(game.y) < 230 };
  leaveGame();
  return r;
};

// 房间：每件家具都走得到，猫自己活动，布置时不重叠
const home = () => {
  enterRoom();
  const unreachable = [];
  for (const i of room.items) {
    useItem(i);
    for (let k = 0; k < 60 * 9 && me.path.length; k++) step(1 / 60);
    step(1 / 60);
    const far = Math.hypot(me.x - i.x - i.def.w / 2, me.y - i.y - i.def.d / 2);
    if (far > Math.max(i.def.w, i.def.d) / 2 + 15) unreachable.push(i.id);
  }
  const catSpots = new Set();
  for (let k = 0; k < 60 * 200; k++) {
    step(1 / 60);
    if (cat.on) catSpots.add(cat.on.id);
  }
  const overlaps = room.items.filter((i) => !fits(i, i.x, i.y)).map((i) => i.id);
  render();
  exitRoom();
  return { unreachable, catSpots: catSpots.size, overlaps, back: game.map };
};

// 电脑桌面：每个程序都能打开和关闭，扫雷能玩完一局，雷声能响
const desktop = () => {
  backToDesk();
  const opened = [];
  for (const [id, a] of Object.entries(APPS)) {
    if (a.run) continue;
    openApp(id);
    for (let i = 0; i < 20; i++) stepOS(1 / 20);
    if (id === 'mines') {
      const cells = document.querySelectorAll('.mines button');
      for (let i = 0; i < cells.length; i++) document.querySelectorAll('.mines button')[i].click();
    }
    opened.push(id);
  }
  const minesDone = /秒|尾巴了/.test(document.querySelector('.mines').nextSibling.textContent);
  while (os.wins.length) closeWin(os.wins[0]);
  st.rain = st.target = 1;
  strike(0.1);
  for (let i = 0; i < 60 * 3; i++) step(1 / 60);
  $('osoff').click();
  render();
  return { opened: opened.length, minesDone, closed: !os.open, struck: storm.n };
};

// 加密机：能原样解开，钥匙不对或密文被改就打不开
// 地下基地：开暗门、坐货梯、每件东西都走得到、猫会活动、列车会来、能回到小屋
// 控制台：信号灯听指挥，停电和恢复都能画出来，恢复后画面和原来一样
const control = () => {
  exitRoom();
  const shot = () => {
    render();
    const d = G.getImageData(0, 0, view.w, view.h).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2];
    return n;
  };
  const go = (s) => {
    for (let i = 0; i < s * 30; i++) step(1 / 30);
  };
  const held = {};
  for (const k of ['x', 'y', 'walk', 'stop']) {
    forceSignal(k);
    go(40);
    held[k] = sig.phase === (k === 'stop' ? 'clear' : k);
  }
  forceSignal('auto');
  go(15);
  const moving = sig.phase !== 'clear' || sig.t < 14;
  // 停住时间，只比较灯光
  const before = shot();
  for (const k in power) Object.assign(power[k], { on: false, flick: 0 });
  const dark = shot();
  for (const k in power) Object.assign(power[k], { on: true, flick: 0 });
  const after = shot();
  setPower('n', false);
  go(250);
  const repaired = power.n.on;
  cityText.sign = signText('ｈａｎａ 7！');
  cityText.msg = '小花 🐱';
  const typed = cityText.sign === 'HANA 7';
  render();
  return { ...held, moving, darker: dark < before * 0.75, restored: Math.abs(after / before - 1) < 0.02, repaired, typed };
};

// 暴走：人群真的在路中央，车来了全部躲开，没有一个人被碰到，最后恢复平常
const mob = () => {
  exitRoom();
  startRush();
  let hits = 0;
  let middle = 0;
  let panicked = 0;
  let closest = 99;
  let n = 0;
  while (rush.on && n++ < 60 * 60) {
    step(1 / 60);
    middle = Math.max(middle, people.filter((p) => Math.abs(p.x) < R && Math.abs(p.y) < R).length);
    panicked = Math.max(panicked, people.filter((p) => p.st === 'panic').length);
    if (n % 8 === 0) render();
    for (const c of rush.cars)
      for (const p of people) {
        const dx = p.x - c.x,
          dy = p.y - c.y;
        if (Math.abs(dx) > 40 || Math.abs(dy) > 40) continue;
        const u = Math.abs(dx * Math.cos(c.a) + dy * Math.sin(c.a)),
          v = Math.abs(-dx * Math.sin(c.a) + dy * Math.cos(c.a));
        if (u < 15 && v < 7) hits++;
        else closest = Math.min(closest, Math.hypot(Math.max(0, u - 15), Math.max(0, v - 7)));
      }
  }
  const seconds = +(n / 60).toFixed(1);
  for (let i = 0; i < 60 * 150; i++) step(1 / 60);
  return { middle, panicked, hits, closest: +closest.toFixed(1), seconds, over: !rush.on, crowd: people.length, stuck: people.filter((p) => p.st === 'panic').length };
};

const cipher = async () => {
  const text = '小花今晚吃罐头 🐱\n完毕',
    a = await sealText(text, '钥匙 one'),
    b = await sealText(text, '钥匙 one'),
    fails = async (s, k) => openText(s, k).then(
      () => false,
      () => true,
    ),
    bent = a.slice(0, 40) + (a[40] === 'A' ? 'B' : 'A') + a.slice(41);
  return {
    back: (await openText(a, ' 钥匙 one ')) === text,
    link: (await openText('https://x.y/#m=' + a, '钥匙 one')) === text,
    fresh: a !== b, // 同一句话每次的密文都不同
    wrongKey: await fails(a, '钥匙 two'),
    tampered: await fails(bent, '钥匙 one'),
    junk: await fails('你好', 'x'),
    // 随便一把曲线公钥，只检查信封格式；内容能不能解开用 GnuPG 另外验证
    mail: /^-----BEGIN PGP MESSAGE-----\n\n[\s\S]+\n=[\w+/]{4}\n-----END/.test(
      await pgpSeal(text, { point: '09' + '00'.repeat(31), fpr: '00'.repeat(20), oid: '2b060104019755010501', hash: 8, sym: 7 }),
    ),
    keys: new Set(Array.from({ length: 200 }, randomKey)).size === 200,
  };
};

// 便利店：每样东西都走得到，拿货、结账、扭蛋、窗边吃面，停电也能画，最后带着东西回家
const konbini = async () => {
  setXmas('off');
  fade = (fn) => fn();
  const go = (s) => {
    for (let i = 0; i < s * 60; i++) {
      step(1 / 60);
      if (i % 20 === 0) render();
    }
  };
  enterShop();
  go(7);
  const inside = me.y < 150 && shop.face === 0;
  const unreachable = [];
  for (const i of shop.items) {
    useItem(i);
    for (let k = 0; k < 60 * 9 && me.path.length; k++) step(1 / 60);
    step(1 / 60);
    if (Math.hypot(me.x - i.x - i.def.w / 2, me.y - i.y - i.def.d / 2) > Math.max(i.def.w, i.def.d) / 2 + 17) unreachable.push(i.id);
    closeCard();
  }
  shop.basket = [];
  for (const id of Object.keys(RACKS)) {
    openRack(id);
    card.on.tap(14, 24);
    go(0.5);
  }
  closeCard();
  const took = shop.basket.length;
  openOden();
  card.on.tap(20, 20);
  $('mbtns').lastChild.click();
  secret.found = true;
  openTill();
  await showReceipt([...shop.basket]);
  const receipt = $('mpre').textContent,
    note1 = await openText(receipt.match(/HANA1\.\S+/)[0], '金枪鱼');
  openGacha();
  for (let i = 0; i < 40; i++) (card.on.tap(), go(2.5));
  const figs = bag.figs.length;
  closeCard();
  for (const k in power) Object.assign(power[k], { on: false, flick: 0 });
  go(1);
  for (const k in power) Object.assign(power[k], { on: true, flick: 0 });
  // 坐到窗边，泡一碗面
  bag.list = ['shoyu', 'tuna'];
  sitWindow('stool3');
  go(4);
  openGlass();
  nextFood();
  const early = (eatFood(), glass.left);
  go(26);
  for (let i = 0; i < 5; i++) eatFood();
  wipe(20, 20, 90, 60);
  setXmas('on');
  go(1);
  setXmas('off');
  closeGlass();
  shop.catIn = 0;
  let guests = 0;
  for (let i = 0; i < 90; i++) (go(1), (guests = Math.max(guests, shop.npc.length)));
  const catCame = cat.at === 'shop';
  leaveShop();
  go(12);
  const home = room.at;
  useItem(item('bowl'));
  go(9);
  return { inside, unreachable, took, figs, secretNote: note1.includes('书架'), early, ate: glass.food === null, guests, catCame, home, catHome: cat.at, left: bag.list.length };
};

// 末班电车：从涩谷坐到海边，每一站都停、都开门；再绕一圈；最后在自己的被窝里醒来
const lastTrain = () => {
  setXmas('off');
  fade = (fn) => fn();
  const go = (s) => {
    for (let i = 0; i < s * 30; i++) {
      renderTram = i % 12 ? () => {} : draw;
      step(1 / 30);
    }
  };
  const draw = renderTram;
  enterTram();
  go(16);
  const boarded = tram.view === 'car' && cat.at === 'tram';
  const stops = [];
  let ke = false;
  let secs = 0;
  let seated = true;
  while (tram.view !== 'plat' && secs++ < 600) {
    go(1);
    if (tram.stop > 0 && tram.door > 0.5 && stops[stops.length - 1] !== tram.leg) stops.push(tram.leg);
    if (secs % 40 === 0) tram.view = tram.view === 'car' ? 'near' : 'car';
    ke ||= cabin.riders.some((r) => r.ke && r.sit);
    const at = [cabin.me.seat, cabin.cat.seat, ...cabin.riders.filter((r) => !r.off).map((r) => r.seat)];
    seated &&= new Set(at).size === at.length;
    if (tram.view === 'car') for (const x of [100, 200, 300]) tapTram(x, lay(tram.h).seat - 6);
  }
  go(22);
  const sea = plat.end && plat.seated;
  // 一直坐：穿过隧道回到涩谷
  rideAgain();
  tram.loop = true;
  go(16);
  let tunnel = false;
  for (let i = 0; i < 480 && tram.leg < 5; i++) (go(1), (tunnel ||= legAt(tram.D).id === 'tunnel'));
  const looped = tram.leg === 5 && legAt(tram.D).id === 'shibuya';
  goHomeAsleep();
  go(1);
  render();
  return { boarded, stops, secs, ke, seated, sea, tunnel, looped, home: room.at, asleep: me.act, cat: cat.at, closed: !tram.on, rides: bag.rides };
};

// 大黑地下车库：每样东西走得到；走到门前自动叫车；每台车都转得下来；约战能分出胜负；熄灯能恢复
const carpark = () => {
  setXmas('off');
  fade = (fn) => fn();
  setTimeout = () => 0;
  const go = (s) => {
    for (let i = 0; i < s * 30; i++) {
      step(1 / 30);
      if (i % 30 === 0) render();
    }
  };
  const reach = () => {
    const out = [];
    for (const i of [...park.items]) {
      if (!/spk|col|truss/.test(i.id)) useItem(i); // 岛上的东西在跑道中间，本来就走不过去
      else continue;
      for (let k = 0; k < 60 * 20 && me.path.length; k++) step(1 / 60);
      step(1 / 60);
      if (Math.hypot(me.x - i.x - i.def.w / 2, me.y - i.y - i.def.d / 2) > Math.max(i.def.w, i.def.d) / 2 + (/tower|mine/.test(i.id) ? 62 : 24)) out.push(i.id);
      closeCard();
    }
    return out;
  };
  enterPark();
  go(6);
  park.raid = 1e9;
  const inside = park.lv === 'top' && me.x < 400;
  const unreachable = reach();
  // 地面上的巡逻车绕一圈就走
  park.raid = 0;
  go(4);
  const patrol = !!park.cop;
  go(14);
  const patrolGone = !park.cop && park.lights;
  park.raid = 1e9;
  // 走坡道下去
  swapLevel();
  go(12);
  const down = park.lv === 'b2' && tw.out === -1 && me.x > 0;
  goTo(DISC.x - 32, 98);
  go(18);
  const auto = tw.phase === 'show' && tw.out === trayOfCar(game.car);
  unreachable.push(...reach());
  // 让一个会甩尾的司机下场：弯里车头朝内、拉手刹
  startRun();
  let onTrack = true;
  for (let i = 0; i < 60 * 200 && game.state !== 'over'; i++) {
    let near = 1e9,
      q0 = 0;
    for (let q = 0; q < ringLen(72); q += 5) {
      const [x, y] = ringAt(q, 72),
        e = Math.hypot(x - game.x, y - game.y);
      if (e < near) ((near = e), (q0 = q));
    }
    const ang = (v) => mod(v + Math.PI, Math.PI * 2) - Math.PI,
      [x, y, h] = ringAt(q0 + 20, 72),
      curve = Math.abs(Math.sin(h)) > 0.05 || Math.abs(Math.sin(ringAt(q0 + 40, 72)[2])) > 0.05,
      sp = Math.hypot(game.vx, game.vy),
      slip = sp > 25 ? ang(game.a - Math.atan2(game.vy, game.vx)) : 0,
      lean = curve ? 0.5 + clamp((ringD(game.x, game.y) - 72) * 0.03, -0.4, 0.4) : 0,
      turn = ang(Math.atan2(y - game.y, x - game.x) + lean - game.a);
    keys.clear();
    if (sp < 150) keys.add('ArrowUp');
    if (turn > 0.08) keys.add('ArrowRight');
    if (turn < -0.08) keys.add('ArrowLeft');
    if (curve && sp > 85 && Math.abs(slip) < 0.42 && turn > 0.1) keys.add('Space');
    step(1 / 60);
    const e = ringD(game.x, game.y);
    onTrack &&= e > ARENA2.in - 6 && e < ARENA2.out + 6;
  }
  keys.clear();
  render();
  hud();
  const run = [game.state, onTrack, game.n > 0, game.score > 1500],
    runScore = game.score;
  endRun();
  go(1);
  let slowest = 0;
  const fetched = [];
  for (const n of [5, 11, 0, 6]) {
    pickMine(n);
    let s = 0;
    while (!(tw.phase === 'show' && tw.out === n) && s < 40) (go(0.5), (s += 0.5));
    slowest = Math.max(slowest, s);
    fetched.push(tw.out);
  }
  goTower(1);
  go(10);
  const card1 = !!card.on;
  closeCard();
  park.raid = 0;
  go(3);
  const dark = !park.lights && park.dim > 0.8;
  go(9);
  const relit = park.lights && park.dim < 0.2;
  park.raid = 1e9;
  park.catIn = 0;
  go(8);
  const catCame = cat.at === 'park';
  // 跑两场：一场什么都不做必输，一场替你冲线
  const race = (win) => {
    park.dare = RIVALS[1];
    driveOut('hw');
    go(6);
    const on = game.map === 'hw' && !!hw.duel;
    keys.add('ArrowUp');
    step(1 / 60);
    keys.clear();
    if (win) hw.t = hw.duel.end - 5;
    keys.add('ArrowUp');
    for (let i = 0; i < 60 * 60 && game.state !== 'over'; i++) step(1 / 60);
    keys.clear();
    render();
    hud();
    const r = [on, game.state, !!hw.duel.win];
    leaveGame();
    backToPark();
    go(1);
    return r;
  };
  const lost = race(false),
    won = race(true),
    back = room.at === 'park' && tw.phase === 'show';
  for (const r of RIVALS) park.won[r.id] = 1;
  park.last = { r: RIVALS[0], win: true };
  enterRoom();
  backToPark();
  const gold = COUPES.length === 13;
  callCar(13);
  go(16);
  const goldOut = tw.out === 13;
  swapLevel();
  go(16);
  const up = park.lv === 'top';
  leavePark();
  go(8);
  return { inside, patrol, patrolGone, down, up, run, runScore, auto, unreachable, fetched, slowest, card1, dark, relit, catCame, lost, won, back, gold, goldOut, home: room.at, cat: cat.at };
};

const hideout = () => {
  enterRoom();
  const go = (s) => {
    for (let i = 0; i < s * 60; i++) {
      step(1 / 60);
      if (i % 20 === 0) PLACE_RENDER[room.at]();
    }
  };
  // 黑场用了定时器，这里直接执行
  fade = (fn) => fn();
  pullBook();
  go(12);
  const opened = secret.open;
  boardLift();
  go(16);
  const arrived = room.at;
  const unreachable = [];
  for (const i of base.items) {
    if (i.id === 'arcade') base.coin = 0;
    useItem(i);
    for (let k = 0; k < 60 * 9 && me.path.length; k++) step(1 / 60);
    step(1 / 60);
    const far = Math.hypot(me.x - i.x - i.def.w / 2, me.y - i.y - i.def.d / 2);
    if (far > Math.max(i.def.w, i.def.d) / 2 + 15) unreachable.push(i.id);
  }
  for (const s of SCREENS) for (let k = 0; k < CHANNELS.length; k++) (flipChannel(s), go(0.1));
  const catSpots = new Set();
  let trains = 0;
  let was = false;
  for (let k = 0; k < 60 * 150; k++) {
    step(1 / 60);
    if (cat.on && cat.at === 'base') catSpots.add(cat.on.id);
    if (base.train.on && !was) trains++;
    was = base.train.on;
  }
  // 从地下街机进游戏，退出后还在地下
  launchGame('hw');
  $('quit').click();
  const backAt = room.at;
  for (const p of POSTERS) showPoster(p);
  for (const q of GADGETS) if (q.id !== 'book') (q.tap(), go(8));
  leaveBase();
  go(25);
  return { opened, arrived, backAt, unreachable, catSpots: catSpots.size, trains, back: room.at, closed: secret.k === 0, cat: cat.at };
};

// 花色：随便怎么长都要看得见橘、黑、白；换了能记住；每个姿势都画得出来
const coats = () => {
  const poor = [],
    looks = new Set();
  for (let i = 0; i < 60; i++) {
    const n = makeCoat(i * 97 + 3).share,
      all = n.w + n.o + n.b;
    if (Math.min(n.w, n.o, n.b) / all < 0.08) poor.push(i);
    looks.add([n.w, n.o, n.b].join());
  }
  for (const c of [...PHOTO_COATS, makeCoat(5), strayCoat(3)])
    for (const pose of ['sit', 'sit2', 'sitB', 'sitB2', 'walk1', 'walk4', 'walk8', 'walkB3', 'loaf', 'lie', 'sleep', 'peek', 'groom', 'groom2', 'stretch'])
      for (const flip of [false, true]) if (!catSprite(pose, flip, false, c).width) poor.push(pose);
  enterRoom();
  openCat();
  const before = myCoat.seed;
  $('mbtns').firstChild.click();
  const saved = JSON.parse(localStorage.getItem(COAT_KEY)) === myCoat.seed;
  return { poor, looks: looks.size, changed: myCoat.seed !== before, saved };
};

(async () => {
  const browser = await chromium.launch();
  const run = async (fn) => {
    const page = await browser.newPage({ viewport: { width: 900, height: 640 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (r) => errors.push('加载失败 ' + r.url()));
    await page.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await page.goto(PAGE);
    const result = await page.evaluate(fn);
    assert.deepStrictEqual(errors, []);
    console.log(fn.name, JSON.stringify(result));
    return result;
  };
  const [s, h, d, r, o, u, c, k, m, n, l, g, w] = await Promise.all([street, highway, delivery, home, desktop, hideout, cipher, control, mob, konbini, lastTrain, carpark, coats].map(run));
  assert(Object.values(c).every(Boolean));
  assert.deepStrictEqual(w.poor, []);
  assert(w.looks > 50 && w.changed && w.saved);
  assert(Object.values(k).every(Boolean));
  assert(g.inside && g.patrol && g.patrolGone && g.down && g.up && g.auto && g.card1 && g.dark && g.relit && g.catCame && g.back && g.gold && g.goldOut && g.slowest < 20);
  assert.deepStrictEqual(g.run, ['over', true, true, true]);
  assert.deepStrictEqual([g.unreachable, g.fetched, g.lost, g.won, g.home, g.cat], [[], [5, 11, 0, 6], [true, 'over', false], [true, 'over', true], 'home', 'home']);
  assert(l.boarded && l.ke && l.seated && l.sea && l.tunnel && l.looped && l.closed && l.secs > 240 && l.secs < 480);
  assert.deepStrictEqual([l.stops, l.home, l.asleep, l.cat, l.rides], [[0, 1, 2, 3, 4], 'home', 'sleep', 'home', 1]);
  assert(n.inside && n.took === 6 && n.figs >= 5 && n.secretNote && n.early === 5 && n.ate && n.guests >= 1 && n.catCame);
  assert.deepStrictEqual([n.unreachable, n.home, n.catHome, n.left], [[], 'home', 'home', 0]);
  assert(m.over && m.middle > 150 && m.panicked > 150 && m.stuck === 0 && m.crowd < 700);
  assert.strictEqual(m.hits, 0);
  assert(u.opened && u.closed && u.trains >= 2 && u.catSpots >= 3);
  assert.deepStrictEqual([u.arrived, u.backAt, u.unreachable, u.back, u.cat], ['base', 'base', [], 'home', 'home']);
  assert.deepStrictEqual(s.phases.sort(), ['clear', 'drift', 'walk', 'x', 'y']);
  assert.strictEqual(s.carHitsPerson, 0);
  assert(h.ended && h.chased && h.checkpoints >= 1 && Number.isFinite(h.score));
  assert(d.ended && d.inside);
  assert.deepStrictEqual([r.unreachable, r.overlaps, r.back], [[], [], 'city']);
  assert(r.catSpots >= 3);
  assert(o.opened >= 6 && o.minesDone && o.closed && o.struck >= 1);
  await browser.close();
  console.log('通过');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

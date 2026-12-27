// 大黑地下车库：进出、车友、叫车、警察来了全场熄灯
const PARK_KEY = 'tokyo-park';
const park = {
  t: 0,
  items: null,
  folk: [],
  lights: true,
  dim: 0, // 0 亮 1 全黑
  raid: 60, // 还有多久警察来
  raidT: -1,
  music: true,
  beat: 0,
  catIn: 20,
  near: false,
  go: null, // 正开出去的车
  won: {},
  seen: 0,
};
try {
  const d = JSON.parse(localStorage.getItem(PARK_KEY)) || {};
  park.won = d.won || {};
  park.seen = +d.seen || 0;
  if (RIVALS.every((r) => park.won[r.id])) COUPES.push(GOLD);
  game.car = clamp(+d.car || 0, 0, COUPES.length - 1);
} catch {}
function savePark() {
  try {
    localStorage.setItem(PARK_KEY, JSON.stringify({ won: park.won, seen: park.seen, car: game.car }));
  } catch {}
}
const inPark = () => room.on && room.at === 'park';
// 站着的人：[衣服, x, y, 朝向]。车主站在自己车边，其余的到处看
const CROWD_AT = [
  ['k6', 158, 116, 2],
  ['k7', 121, 90, 3],
  ['k8', 104, 132, 3],
  ['g1', 58, 116, 3],
];

// ---------- 进出 ----------
function enterPark(back) {
  room.wide && (park.wide = true);
  enterRoom();
  buildPark();
  park.items ||= Object.entries(PARK_ITEMS).map(([id, def]) => ({ id, def, x: def.x, y: def.y }));
  setPlace('park');
  document.body.classList.add('park');
  $('out').textContent = '回家';
  room.emotes = [];
  const person = (o, x, y, dir, r) => ({ at: 'park', o, x, y, z: 0, dir, home: [x, y, dir], path: [], step: 0, wait: rnd(4, 18), r });
  park.folk = [
    ...RIVALS.map((r) => (r.at[2] ? person(r.o, r.at[0] + 42, r.at[1] + 20, 2, r) : person(r.o, r.at[0] + 14, r.at[1] + 43, 1, r))),
    ...CROWD_AT.map((a) => person(...a)),
  ];
  Object.assign(park, { lights: true, dim: 0, raid: rnd(60, 100), raidT: -1, catIn: rnd(18, 34), near: false, go: null });
  Object.assign(tw, { phase: 'idle', t: 0, v: 0, want: -1, out: -1, door: 0 });
  room.items = park.items;
  if (back) {
    // 从路上回来：车已经在转盘上
    const i = trayOfCar(game.car);
    tw.s = -i * STEP_LEN;
    Object.assign(tw, { phase: 'show', out: i, want: i, y: DISC.y, a: 0.6 });
    park.near = true;
    syncMine();
    Object.assign(me, { at: 'park', x: 92, y: 112, z: 0, dir: 3, path: [], act: null, seat: null, then: null });
  } else {
    tw.s = rnd(BELT_LEN);
    Object.assign(me, {
      at: 'park',
      x: -30,
      y: RAMP.y + 26,
      z: 0,
      dir: 0,
      act: null,
      seat: null,
      path: [
        [14, RAMP.y + 26],
        [48, RAMP.y + 28],
      ],
    });
    me.then = () => {
      note(park.seen ? pick(['“哟，来了。”有人冲你抬了抬下巴', '车塔还在慢慢转，像一座会呼吸的货架', '机油、橡胶、热咖啡。就是这个味道']) : '坡道尽头豁然开朗：一座玻璃塔穿过天花板，里面全是车');
      if (!park.seen) setTimeout(() => inPark() && note('走到塔的门前，它就会把你的车转下来'), 3000);
      park.seen++;
      savePark();
    };
  }
  room.follow = true;
  $('toast').classList.remove('on');
  resize(true);
  Object.assign(cam, roomCamTarget(), { vx: 0, vy: 0 });
}
function leavePark() {
  closeCard();
  goTo(16, RAMP.y + 26, () => {
    me.path = [[-34, RAMP.y + 26]];
    me.then = () => fade(enterRoom);
  });
}
// 从路上回来
function backToPark() {
  const r = park.last;
  enterPark(true);
  park.last = null;
  if (!r) return note(pick(['引擎盖还烫着，滴答滴答地响', '“跑得怎么样？”有人递过来一罐热咖啡']));
  if (!r.win) return note(`${r.r.who}靠在车门上笑：“${pick(['再练练', '下次早点踩油门', '今天路况帮了我一把'])}。”`);
  const all = RIVALS.every((q) => park.won[q.id]);
  note(`${r.r.who}：${r.r.lose}`);
  for (const p of park.folk) emote('heart', p);
  if (all && !COUPES[12]) {
    COUPES.push(GOLD);
    savePark();
    setTimeout(() => {
      if (!inPark()) return;
      note('全场都赢过了。有人掀开了车塔里那件车衣：金色的 R34，钥匙扔给了你');
      callCar(13);
    }, 3400);
  }
}

// ---------- 车塔前 ----------
function syncMine() {
  const has = room.items.includes(PARK_MINE),
    want = tw.out >= 0 && (tw.phase !== 'roll' || tw.y > 40);
  if (has === want) return;
  if (want) {
    room.items = park.items = [...park.items, PARK_MINE];
    // 别把人卡在转盘上
    for (const o of [me, cat, ...park.folk])
      if (here(o) && Math.abs(o.x - DISC.x) < 18 && Math.abs(o.y - DISC.y) < 18) ((o.path = []), (o.y = DISC.y + 24));
  } else room.items = park.items = park.items.filter((i) => i !== PARK_MINE);
}
// 点车塔：走过去，再弹出选车的单子
function goTower(mine) {
  goTo(DISC.x + 2, DISC.y + 40, () => {
    me.dir = 3;
    if (mine || tw.phase === 'show') return openMine();
    park.near = true;
    openPicker();
  });
}
function openPicker() {
  const n = COUPES.length,
    rows = Math.ceil(n / 4),
    H = rows * 46 + 2;
  openCard({
    title: '叫哪一台？',
    line: '点一台，车塔会把它转下来',
    h: H,
    draw(g, t) {
      const f = art(g);
      f('#100e20', 0, 0, CARD_W, H);
      for (let i = 0; i < n; i++) {
        const x = (i % 4) * 57,
          y = ((i / 4) | 0) * 46,
          on = i === game.car;
        f(on ? '#ffc83a' : '#3a3658', x + 1, y + 1, 55, 44);
        f(on ? '#2c2440' : '#1c1932', x + 2, y + 2, 53, 42);
        for (let k = 0; k < 6; k++) f('rgba(120,220,255,.08)', x + 2, y + 4 + k * 7, 53, 1);
        const p = carSprite('coupe', COUPES[i], false, on ? t * 0.9 : 0);
        g.drawImage(p.c, x + 28 - p.x, y + 21 - p.y);
        const c = pixText(COUPES[i].name, 13, on ? '#ffe9a8' : '#c8c4e8');
        g.drawImage(c, x + 28 - c.width / 4, y + 35, c.width / 2, c.height / 2);
      }
    },
    tap(x, y) {
      const i = ((x / 57) | 0) + ((y / 46) | 0) * 4;
      if (!COUPES[i]) return;
      pickMine(i);
      closeCard();
    },
    buttons: [['就要现在这台', () => (closeCard(), pickMine(game.car)), 1], ['再看看', closeCard]],
  });
}
function pickMine(i) {
  setCar(i);
  savePark();
  note(tw.out === trayOfCar(i) ? '它就在你面前' : `车塔轰隆隆转了起来，${COUPES[i].name}正在下来`);
  callCar(trayOfCar(i));
}
// 站到自己的车旁边
function openMine() {
  const i = carOfTray(tw.out),
    c = COUPES[i];
  if (!c) return;
  openCard({
    title: c.name,
    line: CAR_WORDS[c.m],
    h: 120,
    draw: (g, t) => paintStage(g, ['coupe', c], t),
    buttons: [
      ['开上首都高', () => driveOut('hw'), 1],
      ['去涩谷送外卖', () => driveOut('city')],
      ['换一台', () => openPicker()],
      ['关上', closeCard],
    ],
  });
}
const CAR_WORDS = {
  gtr: 'RB26 双涡轮，四驱。怠速像一头睡着的熊',
  supra: '2JZ，六个缸排成一行。尾翼能晾衣服',
  fd: '转子引擎，转速表没有尽头',
  hachi: '一百多匹马力，和一肚子弯道',
  subie: '水平对置，咕噜咕噜地响。金轮毂是信仰',
  nsx: '引擎在你背后，车顶是黑的，心是红的',
  silvia: '轻，后驱，屁股很有自己的想法',
  evo: '四驱，大尾翼，菜市场和赛道都能去',
};
// 车放大了在灯下慢慢转
function paintStage(g, car, t, who) {
  const f = art(g),
    H = 120;
  f('#0c0a1a', 0, 0, CARD_W, H);
  for (let i = 0; i < 9; i++) f(i & 1 ? '#161330' : '#1b1738', 0, 8 + i * 8, CARD_W, 8);
  for (const [x, c] of [[24, '#ff7ac2'], [CARD_W - 26, '#5fe8ff']]) (f(c, x, 6, 2, 72), f('rgba(255,255,255,.7)', x, 6, 1, 72));
  f('#24213c', 0, 80, CARD_W, 40);
  for (let i = 0; i < 6; i++) f('#312d50', 0, 82 + i * i * 1.3, CARD_W, 1);
  const cx = who ? 92 : CARD_W / 2,
    a = t * 0.6;
  for (let j = -15; j <= 15; j++) {
    const k = Math.sqrt(1 - (j / 15.5) ** 2) * 78;
    f(Math.abs(j) > 13 ? '#5a5688' : '#3a3660', cx - k, 90 + j, k * 2, 1);
  }
  const p = carSprite(...car, false, a),
    q = carSprite(...car, t % 4 < 0.4, a);
  g.save();
  g.globalAlpha = 0.18;
  g.translate(cx - p.x * 3, 96 + (p.c.height - p.y) * 1.2);
  g.scale(1, -0.6);
  g.drawImage(p.c, 0, -20, p.c.width * 3, p.c.height * 3);
  g.restore();
  g.globalAlpha = 1;
  g.drawImage(q.c, Math.round(cx - q.x * 3), Math.round(94 - q.y * 3), q.c.width * 3, q.c.height * 3);
  if (who) {
    const im = humanSprite(who, 'stand', false, true, t % 4.1 < 0.13);
    g.drawImage(im, 0, 0, 17, 25, 166, 30, 51, 75);
  }
}
// 坐进去，从坡道开出去
function driveOut(map) {
  closeCard();
  if (tw.phase !== 'show') return;
  const i = carOfTray(tw.out);
  setCar(i);
  savePark();
  tw.phase = 'leave';
  tw.out = -1;
  syncMine();
  me.path = [];
  me.then = null;
  room.follow = false;
  park.go = { map, i, t: 0, x: DISC.x, y: DISC.y, a: tw.a };
  for (const p of park.folk) emote('note', p);
  if (sound.on) blipHorn();
  rumble(2.4, 170, 1.4, 0.3);
}
const GO_PATH = [
  [89, 70],
  [92, 104],
  [70, 126],
  [30, 125],
  [-40, 124],
];
function stepGo(dt) {
  const o = park.go;
  o.t += dt;
  // 先对准出口，再一脚油门
  const want = GO_PATH[(o.k ||= 1)];
  if (!want) return;
  const d = Math.hypot(want[0] - o.x, want[1] - o.y),
    aim = Math.atan2(want[1] - o.y, want[0] - o.x),
    turn = mod(aim - o.a + Math.PI, Math.PI * 2) - Math.PI;
  o.a += clamp(turn, -3.4 * dt, 3.4 * dt);
  o.v = Math.min(150, (o.v || 0) + (Math.abs(turn) < 0.7 ? 90 : 10) * dt);
  o.x += Math.cos(aim) * o.v * dt;
  o.y += Math.sin(aim) * o.v * dt;
  if (Math.random() < dt * 30 && o.t < 1.6)
    park.smoke.push({ x: o.x - Math.cos(o.a) * 13, y: o.y - Math.sin(o.a) * 13, z: 2, t: 0, v: rnd(1) });
  if (d < o.v * dt + 3) o.k++;
  if (!GO_PATH[o.k] || o.t > 5) {
    const { map } = o;
    o.k = 99;
    fade(() => {
      $('toast').classList.remove('on');
      const duel = park.dare;
      park.dare = null;
      exitRoom();
      hw.duel = null;
      if (duel) hw.foe = duel;
      enterGame(map);
      room.toGame = 'park';
    });
  }
}
park.smoke = [];
// 喇叭：短短两声
const blipHorn = () => [0, 0.16].forEach((k) => [440, 554].forEach((f) => sound.tone(f, sound.ctx.currentTime + k, 0.11, 0.05)));

// ---------- 车友 ----------
let saidN = 0;
function meetRival(r, line) {
  const won = park.won[r.id];
  openCard({
    title: `${r.who}的 ${r.c.name}`,
    line: line || r.talk[saidN++ % r.talk.length],
    h: 120,
    draw(g, t) {
      paintStage(g, ['coupe', r.c], t, r.o);
      const f = art(g);
      // 实力，和赢过的印章
      for (let i = 0; i < 5; i++) f(i < r.lv ? '#ffc83a' : '#3a3660', 8 + i * 8, 108, 6, 6);
      if (won) {
        f('#e8405a', 186, 6, 34, 17);
        f('#0c0a1a', 188, 8, 30, 13);
        const c = pixText('已赢', 22, '#ff7a8a');
        g.drawImage(c, 203 - c.width / 4, 9, c.width / 2, c.height / 2);
      }
    },
    buttons: [
      ['再聊聊', () => cardLine(r.talk[saidN++ % r.talk.length])],
      ['跟他跑一场'.replace('他', r.id === 'pk_r2' || r.id === 'pk_l2' ? '她' : '他'), () => dareRival(r), 1],
      ['回见', closeCard],
    ],
  });
}
function dareRival(r) {
  closeCard();
  note(`${r.who}：${r.dare}`);
  const go = () => {
    if (!inPark()) return;
    park.dare = r;
    driveOut('hw');
  };
  // 车已经在外面就直接走，不然先等车塔
  if (tw.phase === 'show' && tw.out === trayOfCar(game.car)) return void setTimeout(go, 1300);
  park.onShow = () => {
    park.onShow = null;
    setTimeout(() => {
      tw.phase = 'show';
      tw.door = 0;
      go();
    }, 900);
  };
  callCar(trayOfCar(game.car));
}
function pickPark(s, y) {
  // 转盘上的车、站着的人、塔里的车
  if (tw.phase === 'show' && Math.abs(s - (DISC.x - DISC.y)) < 22 && Math.abs(y - (DISC.x + DISC.y) / 2 + 5) < 15) return { i: PARK_MINE };
  for (const p of [...park.folk].sort((a, b) => b.x + b.y - a.x - a.y)) {
    const [a, b] = spot2(p, 0, 0);
    if (Math.abs(s - a) < 8 && y > b - 23 && y < b + 3) return { folk: p };
  }
  const T = TOWER,
    u = s - (T.x - T.y - T.d);
  if (u > 0 && u < T.w) {
    const z = (T.x + u + T.y + T.d) / 2 - y;
    if (z > 30 && z < T.h) {
      // 点到了塔里的哪一台
      let best = null;
      for (let i = 0; i < TRAYS; i++) {
        const [cx, cz] = beltAt(i * STEP_LEN + tw.s),
          d = Math.hypot(s - (cx - BELT.y), (y - ((cx + BELT.y) / 2 - cz - 4)) * 1.3);
        if (i !== tw.out && (!best || d < best[0])) best = [d, i];
      }
      if (best[0] < 17) return { tray: best[1] };
    }
  }
  return null;
}
function tapPark(h) {
  if (park.go) return;
  if (h.folk) {
    const p = h.folk;
    goTo(p.x + (p.x > 90 ? -13 : 13), p.y + 5, () => {
      me.dir = p.x > me.x ? 0 : 2;
      if (p.r) return meetRival(p.r);
      emote('dots', p);
      note(pick(PARK_TALK[p.o] || ['“……”']));
    });
  } else if (h.tray !== undefined) {
    if (!mineTray(h.tray)) return callCar(h.tray);
    pickMine(carOfTray(h.tray));
  }
}
const PARK_TALK = {
  k6: ['“低音要用胸口听，不是用耳朵。”', '“这台面包车没有后座。后座是喇叭。”'],
  k7: ['“车塔是我爸修的。每过一格会咔嗒一声，少一声就要上油了。”', '“警察来的时候别跑，关灯，蹲下，数到十。”'],
  k8: ['“我不开车，我来拍照的。这里的光最好看。”', '“刚才那台银色的，灯一亮我就按快门了。”'],
  g1: ['“我男朋友说看五分钟就走。那是三小时前。”', '“这里的玉米浓汤是全横滨最好喝的，信我。”'],
};

// ---------- 更新 ----------
function stepPark(dt) {
  park.t += dt;
  park.dim += ((park.lights ? 0 : 1) - park.dim) * Math.min(1, dt * 7);
  park.beat = park.music && park.lights ? 1 - ((park.t * 154) / 60) % 1 : 0;
  stepTower(dt);
  syncMine();
  if (park.go) stepGo(dt);
  for (const p of park.smoke) p.t += dt;
  park.smoke = park.smoke.filter((p) => p.t < 1.4);
  // 走到门前：塔自己把你的车转下来
  const near = !park.go && Math.abs(me.x - DISC.x) < 34 && me.y > 40 && me.y < 116;
  if (near && !park.near && tw.phase === 'idle' && tw.want < 0) {
    note('感应灯亮了。车塔认出了你');
    callCar(trayOfCar(game.car));
    emote('bang', me);
  }
  if (near) park.near = true;
  // 小花在家照样过日子，过一会儿顺着坡道找来
  if (cat.at === 'home') {
    upstairs(() => stepCat(dt));
    if ((park.catIn -= dt) < 0 && !park.go) {
      upstairs(leaveSpot);
      Object.assign(cat, { at: 'park', x: -24, y: RAMP.y + 34, z: 0, on: null, act: null, jump: null, pose: 'walk', dir: 0 });
      cat.path = [
        [20, RAMP.y + 34],
        [58, 134],
      ];
      cat.then = () => {
        cat.pose = 'sit';
        cat.wait = 1.5;
        sound.mew();
        note('坡道上走下来一个小小的影子。小花也来看车');
      };
    }
  }
  stepParkFolk(dt);
  stepRaid(dt);
  stepCard(dt);
}
function stepParkFolk(dt) {
  for (const p of park.folk) {
    if (p.path.length) {
      walk(p, 30, dt);
      if (!p.path.length) p.dir = p.face ?? p.dir;
      continue;
    }
    if ((p.wait -= dt) > 0 || park.raidT >= 0) continue;
    p.wait = rnd(9, 24);
    const k = Math.random();
    if (tw.phase === 'spin' || tw.phase === 'roll' || k < 0.3) emote(pick(['dots', 'heart', 'note']), p);
    else if (Math.hypot(p.x - p.home[0], p.y - p.home[1]) > 6) {
      p.path = findPath(p.x, p.y, p.home[0], p.home[1], 3);
      p.face = p.home[2];
    } else if (!p.r && k < 0.75) {
      const [x, y, dir] = besides(item(pick(['pk_r1', 'pk_r2', 'pk_r3', 'pk_l1', 'pk_l2'])));
      p.path = findPath(p.x, p.y, x + rnd(-7, 7), y + rnd(0, 8), 3);
      p.face = dir;
    }
  }
}
// 警察来了：广播一响，全场关灯
function stepRaid(dt) {
  const p = park;
  if (p.raidT < 0) {
    if ((p.raid -= dt) > 0 || p.go || card.on || tw.phase !== 'show' && tw.phase !== 'idle') return;
    p.raidT = 0;
    p.lights = false;
    clack(0, 0.9);
    clack(0.25, 0.6);
    note('坡道上传来扩音器：“这里是警察。请各位车主尽快离场。”啪，全场熄灯');
    for (const f of p.folk) emote('bang', f);
    return;
  }
  p.raidT += dt;
  if (sound.on && !p.wail && p.raidT > 1) {
    p.wail = 1;
    for (let i = 0; i < 7; i++) sound.tone(i & 1 ? 660 : 880, sound.ctx.currentTime + i * 0.55, 0.5, 0.03);
  }
  if (p.raidT > 4 && !p.hush) {
    p.hush = 1;
    note('谁也没说话。红光在墙上转了一圈，又一圈');
  }
  if (p.raidT > 8.5) {
    Object.assign(p, { raidT: -1, raid: rnd(110, 190), lights: true, wail: 0, hush: 0 });
    clack(0, 0.8);
    note('走了。灯一排排亮起来，音乐从刚才停下的地方接着放');
  }
}

// ---------- 灯光 ----------
function lightPark(g, ox, oy) {
  const L = lightC,
    t = park.t,
    { w, h } = view,
    P3 = (x, y, z) => [x - y + ox, (x + y) / 2 - z + oy],
    k = 1 - park.dim * 0.9,
    pulse = park.music ? 0.75 + park.beat * 0.4 : 0.7;
  L.globalCompositeOperation = 'source-over';
  L.globalAlpha = 1;
  L.fillStyle = '#fff';
  L.fillRect(0, 0, w, h);
  L.save();
  L.beginPath();
  for (const q of [P3(-7, PARK.d, PARK.h), P3(-7, -7, PARK.h), P3(PARK.w, -7, PARK.h), P3(PARK.w, -7, -1), P3(PARK.w, PARK.d, -14), P3(-7, PARK.d, -8)]) L.lineTo(...q);
  L.closePath();
  {
    const { x, y, w: a, d: b, h: z } = TOWER;
    [P3(x, y + b, z), P3(x, y, z + 14), P3(x + a, y, z), P3(x + a, y, 60), P3(x + a, y + b, 0), P3(x, y + b, 0)].forEach((q, i) => (i ? L.lineTo(...q) : L.moveTo(...q)));
    L.closePath();
  }
  L.clip();
  L.fillStyle = park.dim > 0.5 ? '#242250' : '#8684ba';
  L.fillRect(0, 0, w, h);
  L.globalCompositeOperation = 'lighter';
  // 车塔像一根发光的柱子
  for (const z of [10, 55, 100, 145, 190]) light(L, ...P3(TOWER.x + 27, TOWER.y + 40, z), 80, ['#7fdcff', '#8ab0ff', '#a89aff', '#d08aff', '#ff8ad8'][(z / 45) | 0], 0.5 * k);
  light(L, ...P3(DISC.x, DISC.y, 4), 74, tw.phase === 'spin' ? '#ffc060' : '#9fdcff', (tw.out >= 0 ? 0.62 : 0.36) * k);
  light(L, ...P3(134, 30, 74), 90, '#ff6ab8', 0.34 * k);
  // 停车位顶上的日光灯，偏一点点绿
  for (const [x, y] of [[132, 34], [155, 34], [176, 34], [34, 52], [34, 76]]) light(L, ...P3(x, y, 16), 46, '#d8ffe8', 0.44 * k);
  light(L, ...P3(10, 50, 58), 74, '#ff7ac2', 0.4 * k);
  light(L, ...P3(26, 18, 30), 54, '#ffd8a0', 0.6 * k);
  light(L, ...P3(24, 30, 26), 36, '#d8f0ff', 0.5 * k);
  light(L, ...P3(-8, RAMP.y + 26, 34), 84, '#ffe0a8', 0.85 * k);
  light(L, ...P3(150, 136, 14), 60, '#ff5fb0', 0.5 * k * pulse);
  light(L, ...P3(174, 116, 20), 50, '#5fe8ff', 0.34 * k * pulse);
  // 底盘霓虹
  for (const r of RIVALS) light(L, ...P3(r.at[0] + (r.at[2] ? 17 : 9), r.at[1] + (r.at[2] ? 9 : 17), 0), 30, r.c.n, 0.62 * k);
  if (park.raidT >= 0) {
    const a = t * 3.4;
    for (const [c, o] of [['#ff3040', 0], ['#4060ff', Math.PI]]) light(L, ...P3(24 + Math.cos(a + o) * 18, RAMP.y + 26 + Math.sin(a + o) * 40, 30), 100, c, 0.9 + 0.1 * Math.sin(a + o));
  }
  if (park.go) light(L, ...P3(park.go.x + Math.cos(park.go.a) * 28, park.go.y + Math.sin(park.go.a) * 28, 2), 52, '#fff0c8', 0.8);
  L.restore();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 1;
  g.drawImage(L.canvas, 0, 0);
  g.globalCompositeOperation = 'source-over';
}

// ---------- 绘制 ----------
function drawParkCar(g, ox, oy) {
  const go = park.go;
  if (go) {
    const z = go.x < 0 ? Math.min(26, (-go.x / RAMP.deep) ** 1.2 * 26) : 0;
    drawCarZ(g, ['coupe', COUPES[go.i]], go.t < 0.3, go.x, go.y, z, go.a, ox, oy);
  } else if (tw.out >= 0) drawCarZ(g, trayCar(tw.out), tw.phase === 'back', DISC.x, tw.y, tw.y > 45 ? 1 : 3, tw.a, ox, oy);
}
// 打磨过的地面映出车的影子
function drawSheen(g, car, x, y, a, ox, oy) {
  const p = carSprite(...car, false, a),
    s = Math.round(x - y) + ox - p.x,
    q = Math.round((x + y) / 2) + oy;
  g.save();
  g.globalAlpha = 0.16;
  g.translate(s, q + (p.c.height - p.y) + 11);
  g.scale(1, -1);
  g.drawImage(p.c, 0, 0);
  g.restore();
}
function drawParkFolk(g, p, ox, oy) {
  const [s, y] = spot2(p, ox, oy),
    moving = p.path.length > 0,
    f = Math.floor(p.step) % 4,
    im = humanSprite(p.o, moving ? ['a', 'stand', 'b', 'stand'][f] : 'stand', p.dir > 1, p.dir === 1 || p.dir === 2, (park.t + p.x) % 4.1 < 0.13),
    // 站着的人跟着拍子轻轻点头
    bob = moving ? (f & 1 ? 1 : 0) : park.music && park.lights && park.beat > 0.55 && hash(p.home[0], 3) > 0.4 ? 1 : 0;
  shadowAt(g, s, y, 7);
  g.drawImage(im, s - 8, y - im.height + 3 - bob);
}
function drawParkLeds(g, ox, oy) {
  use(g, ox, oy);
  // 天花板边的灯管
  if (park.lights || (park.raidT < 0.5 && Math.sin(park.t * 60) > 0)) {
    for (const x of [122, 152]) (onR(x, 90, 26, 3, '#e8fff0'), onR(x - 1, 93, 28, 1, '#8a90b4'));
    for (const y of [8, 48]) (onL(y, 90, 26, 3, '#e8fff0'), onL(y - 1, 93, 28, 1, '#8a90b4'));
  }
  drawNeonCar(g, ox, oy, park.t);
  // 车底霓虹
  for (const r of RIVALS) {
    const [x, y, a] = r.at;
    neonAt(g, r.c.n, x + (a ? 17 : 9), y + (a ? 9 : 17), ox, oy, park.lights ? 0.42 : 0.1);
  }
}
function renderPark() {
  const g = G,
    ox = -view.x,
    oy = -view.y,
    t = park.t,
    back = tw.out >= 0 && tw.y < 45,
    order = roomBoxes();
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#15111f';
  g.fillRect(0, 0, view.w, view.h);
  g.drawImage(rockC.canvas, ox - ROCK.ox, oy - ROCK.oy);
  g.drawImage(parkC.canvas, ox - SHELL_OX, oy - SHELL_OY);
  drawParkLeds(g, ox, oy);
  for (const r of RIVALS) drawSheen(g, ['coupe', r.c], r.at[0] + (r.at[2] ? 17 : 9), r.at[1] + (r.at[2] ? 9 : 17), r.at[2] ? 0 : Math.PI / 2, ox, oy);
  drawDisc(g, ox, oy);
  if (tw.out >= 0 && !back) drawSheen(g, trayCar(tw.out), DISC.x, tw.y, tw.a, ox, oy);
  use(g, ox, oy);
  for (const i of park.items) {
    if (i === PARK_MINE || i.def.raw) continue;
    const { w, d } = i.def;
    flat(i.x, i.y, Math.min(PARK.w, i.x + w + 4), Math.min(PARK.d, i.y + d + 4), 0, 'rgba(10,8,30,.34)');
  }
  for (const b of order) {
    if (b.me) park.go || drawMe(g, ox, oy);
    else if (b.cat) drawCat(g, ox, oy);
    else if (b.who) drawParkFolk(g, b.who, ox, oy);
    else {
      const i = b.i;
      if (i === PARK_MINE) {
        if (!back) drawParkCar(g, ox, oy);
        continue;
      }
      i.def.before?.(g, ox, oy);
      const im = itemSprite(i, 'draw');
      g.drawImage(im.c, i.x - i.y + ox - im.ox, ((i.x + i.y) >> 1) + oy - im.oy);
      i.def.live?.(g, i, ox, oy);
      // 刚滑出门的那一段，车还压在门槛上
      if (i.id === 'pk_tower' && tw.out >= 0 && (back || !park.items.includes(PARK_MINE))) {
        const p = (x, z) => [x - TOWER.y - TOWER.d + ox, (x + TOWER.y + TOWER.d) / 2 - z + oy];
        g.save();
        g.beginPath();
        // 门洞以内，加上门前的地面
        for (const q of [p(78, 27), p(100, 27), [p(100, 27)[0], p(100, 0)[1]], [p(100, 0)[0] + 40, p(100, 0)[1] + 20], [p(78, 0)[0] - 60, p(78, 0)[1] + 60], [p(78, 0)[0] - 60, p(78, 0)[1] + 26], p(78, 0)]) g.lineTo(...q);
        g.closePath();
        g.clip();
        drawParkCar(g, ox, oy);
        g.restore();
      }
      if (here(cat) && (cat.on === i || cat.jump?.on === i)) drawCat(g, ox, oy);
    }
  }
  if (park.go) drawParkCar(g, ox, oy);
  for (const p of park.smoke) {
    const k = p.t / 1.4,
      r = 2 + k * 9;
    g.globalAlpha = 0.34 * (1 - k);
    g.fillStyle = '#d8d8f0';
    for (let j = -r; j <= r; j++) {
      const m = Math.sqrt(r * r - j * j);
      g.fillRect(Math.round(p.x - p.y + ox - m), Math.round((p.x + p.y) / 2 + oy - 3 - k * 12 + j * 0.7), Math.round(m * 2), 1);
    }
  }
  g.globalAlpha = 1;
  lightPark(g, ox, oy);
  glowPark(g, ox, oy, order);
  drawEmotes(g, ox, oy);
}
// 自己发光的东西再提亮一遍；被前面的东西挡住的地方不亮
function glowPark(g, ox, oy, order) {
  const m = glowC;
  if (m.canvas.width !== view.w || m.canvas.height !== view.h) {
    m.canvas.width = view.w;
    m.canvas.height = view.h;
  }
  m.globalAlpha = 1;
  m.globalCompositeOperation = 'source-over';
  m.clearRect(0, 0, view.w, view.h);
  drawParkLeds(m, ox, oy);
  drawDisc(m, ox, oy, true);
  for (const b of order) {
    m.globalCompositeOperation = 'destination-out';
    m.globalAlpha = 1;
    if (b.me) park.go || drawMe(m, ox, oy);
    else if (b.cat) drawCat(m, ox, oy);
    else if (b.who) drawParkFolk(m, b.who, ox, oy);
    else if (b.i === PARK_MINE) drawParkCar(m, ox, oy);
    else if (b.i) {
      const i = b.i,
        im = itemSprite(i, 'draw');
      m.drawImage(im.c, i.x - i.y + ox - im.ox, ((i.x + i.y) >> 1) + oy - im.oy);
      m.globalCompositeOperation = 'source-over';
      i.def.glow?.(m, i, ox, oy);
    }
  }
  m.globalCompositeOperation = 'source-over';
  m.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.6 * (1 - park.dim * 0.75);
  g.drawImage(m.canvas, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
function parkCamTarget() {
  const c = { x: 13, y: 2 };
  if (room.wide) return c;
  // 车塔在转的时候抬头看它
  const up = tw.phase === 'spin' ? 46 : 0;
  return { x: 13 + (me.x - me.y - 13) * 0.5, y: 30 + ((me.x + me.y) / 2 - 54) * 0.5 - up };
}

// ---------- 音乐：自己写的一小段欧陆节拍 ----------
const euro = { next: 0, beat: 0, out: null };
const EURO = [45, 41, 48, 43],
  EURO_LEAD = [69, 0, 72, 69, 76, 0, 74, 72, 69, 0, 67, 69, 72, 71, 67, 0, 72, 0, 76, 72, 79, 0, 77, 76, 74, 0, 71, 74, 76, 0, 79, 0];
function stepEuro() {
  const now = sound.ctx.currentTime,
    on = inPark() && park.music && park.lights;
  if (!euro.out) {
    if (!on) return;
    const f = sound.ctx.createBiquadFilter();
    euro.out = sound.ctx.createGain();
    f.type = 'lowpass';
    f.frequency.value = 2400;
    euro.out.gain.value = 0;
    euro.out.connect(f).connect(sound.out);
  }
  euro.out.gain.setTargetAtTime(on ? 0.55 * mix.music : 0, now, 0.05);
  if (!on) return void (euro.next = 0);
  if (euro.next < now) euro.next = now + 0.1;
  const E8 = 60 / 154 / 2;
  while (euro.next < now + 0.25) {
    const b = euro.beat++,
      t = euro.next,
      k = b % 8,
      bar8 = Math.floor(b / 8),
      r = EURO[bar8 % 4];
    if (!(b & 1)) drum('kick', t, euro.out);
    if (k === 2 || k === 6) drum('snare', t, euro.out);
    if (b & 1) drum('hat', t, euro.out);
    pluck(hz(r - (b & 1 ? 0 : 12)), t, E8 * 0.9, 0.2, 'sawtooth', euro.out);
    if (k === 0 || k === 3 || k === 6) for (const n of [12, 15 + (r === 45 ? 0 : 1), 19]) pluck(hz(r + n), t, E8 * 1.6, 0.05, 'sawtooth', euro.out);
    if (bar8 % 16 > 3) {
      const n = EURO_LEAD[b % 32];
      if (n) pluck(hz(n), t, E8 * 1.7, 0.09, 'square', euro.out);
    }
    euro.next += E8;
  }
}

function initPark() {
  $('w4').onclick = () => (($('where').hidden = true), fade(enterPark));
}

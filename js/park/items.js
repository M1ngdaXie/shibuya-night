// 车库里的东西：别人的车、工具、音响车。写法和小屋的 ITEMS 一样；raw 表示自带轮廓，不再描边
const RIVALS = [
  {
    id: 'pk_r1',
    who: '黑川',
    o: 'k1',
    lv: 5,
    c: { ...COUPES[0], name: 'R34 午夜紫', a: '#3c2a78', b: '#8a90b4', n: '#a46bff', r: '#d8b050' },
    at: [146, 5, 0],
    talk: ['“湾岸线的风，只有凌晨两点才干净。”', '“这台车我开了二十年。它比我记路。”', '“赢过我的人不多。都是在弯里赢的。”'],
    dare: '“……好。检查点两个，先到为赢。”',
    lose: '“你看见了吗？刚才那盏路灯，我数过，一共四百一十二盏。你超我的是第四百盏。”',
  },
  {
    id: 'pk_r2',
    who: '美咲',
    o: 'k2',
    lv: 3,
    c: { ...COUPES[1], name: 'Supra 樱花粉', a: '#f49ac0', b: '#fff0f6', n: '#ff7ac2', r: '#ffffff' },
    at: [240, 5, 0],
    talk: ['“粉色怎么了？粉色快百分之五。”', '“2JZ 的声音，比闹钟管用。”', '“你的衣服跟我的车很配，要不要合个影？”'],
    dare: '“跟得上再说话哦。”',
    lose: '“哼。今天鞋跟太高了，下次穿平底的。”',
  },
  {
    id: 'pk_r3',
    who: '阿健',
    o: 'k3',
    lv: 2,
    c: { ...COUPES[2], name: 'RX-7 薄荷', a: '#4ac8b0', b: '#1c2a3a', n: '#4dffb8', r: '#f0f4ff' },
    at: [262, 5, 0],
    talk: ['“转子引擎吃机油？那叫有个性。”', '“我妈以为我在便利店打工。……我确实在便利店打工。”', '“你听，怠速这个声音，噗噗噗噗的，像不像小花打呼噜？”'],
    dare: '“我先说好，油只剩半箱！”',
    lose: '“果然是油的问题。绝对是油的问题。”',
  },
  {
    id: 'pk_l1',
    who: '豆腐店老爹',
    o: 'k4',
    lv: 4,
    c: { ...COUPES[3], name: 'AE86 熊猫', a: '#f4f2f8', b: '#211c34' },
    at: [6, 198, 1],
    talk: ['“送完豆腐顺路来坐坐。杯子里的水？一滴没洒。”', '“马力？够用就行。你先学会不踩刹车。”', '“年轻人，弯道不是用来减速的。”'],
    dare: '“也行。反正四点前要回去磨豆子。”',
    lose: '“嗯……不错。改天来店里，请你吃油豆腐。”',
  },
  {
    id: 'pk_l2',
    who: '莉奈',
    o: 'k5',
    lv: 1,
    c: { ...COUPES[7], name: 'Evo 柠檬', a: '#e8d83a', b: '#2a2142', n: '#ffd23f', r: '#ffffff' },
    at: [6, 150, 1],
    talk: ['“我上周刚拿的驾照！……开玩笑的，上上周。”', '“四驱的好处是，雨天也能装作很会开。”', '“那座车塔第一次看见的时候，我在门口站了一个小时。”'],
    dare: '“真的吗？！我要发动态！”',
    lose: '“好快！再来一次再来一次！”',
  },
];
Object.assign(OUTFITS, {
  k1: { f: 'short', h: '#3a3a4c', t: 'leather', o: '#2c2840', y: '#8a8aa0', b: 'pants', p: '#2c2c40', w: '#1c1828', x: 'ring' },
  k2: { f: 'long', h: '#f0a0c0', t: 'suka', o: '#f078a8', y: '#fff4f8', c: '#ffd86a', b: 'skirt', p: '#3a3048', w: '#fff0f6' },
  k3: { f: 'cap', h: '#6a4030', c: '#3fb8a0', t: 'hoodie', o: '#6a7084', y: '#fff', b: 'ripped', p: '#5a78a8', w: '#f4f0f4' },
  k4: { f: 'short', h: '#b8b4c4', t: 'cardigan', o: '#5a6a58', y: '#f4ecdc', b: 'pants', p: '#5a4a44', w: '#3a2a28' },
  k5: { f: 'twin', h: '#e8c060', c: '#ff6a7a', t: 'denim', o: '#5a86c0', y: '#fff8d0', b: 'short', p: '#e8e0d0', w: '#ff6a7a' },
  k6: { f: 'mohawk', h: '#322c40', c: '#5fe0ff', t: 'puff', o: '#3a3450', y: '#ff7ac2', b: 'wide', p: '#2e2a40', w: '#f4f0f4', x: 'phones' },
  k7: { f: 'beanie', h: '#c87838', c: '#d8503c', t: 'tee', o: '#e8e4f0', y: '#3a3450', b: 'pants', p: '#3a5a8a', w: '#4a2c30' },
  k8: { f: 'odango', h: '#2c2438', t: 'trench', o: '#7a4a5c', y: '#fff0dc', b: 'pants', p: '#2c2840', w: '#241e2c', x: 'scarf', c: '#e8b850' },
});
const carItem = (t, c, turn, back) => ({
  w: turn ? 34 : 18,
  d: turn ? 18 : 34,
  h: 14,
  raw: 1,
  draw() {
    const p = carSprite(t, c, false, turn ? 0 : back ? -Math.PI / 2 : Math.PI / 2),
      [s, q] = at(turn ? 17 : 9, turn ? 9 : 17, 0);
    P.g.drawImage(p.c, s - p.x, q - p.y);
  },
  spots: { cat: turn ? [25, 9, 9] : back ? [9, 9, 9] : [9, 25, 9] },
});

const PARK_ITEMS = {
  pk_tower: {
    n: '立体车塔',
    ...TOWER,
    draw: paintTower,
    before: drawTowerInside,
    live: (g, i, ox, oy) => (drawTowerFront(g, ox, oy), drawTowerLeds(g, ox, oy)),
    glow(g, i, ox, oy) {
      // 玻璃里面透出光；钢架、门和侧面把它挡住
      g.globalAlpha = 0.62;
      drawTowerInside(g, ox, oy);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-out';
      const im = itemSprite(i, 'draw');
      g.drawImage(im.c, i.x - i.y + ox - im.ox, ((i.x + i.y) >> 1) + oy - im.oy);
      drawTowerFront(g, ox, oy);
      g.globalCompositeOperation = 'source-over';
      drawTowerLeds(g, ox, oy);
    },
    tap: () => goTower(),
  },
  ...Object.fromEntries(
    RIVALS.map((r) => [
      r.id,
      {
        ...carItem('coupe', r.c, r.at[2]),
        n: r.c.name,
        x: r.at[0],
        y: r.at[1],
        stand: r.at[2] ? [42, 9, 2] : [9, 42, 3],
        tap: (i, then) => then(() => meetRival(r)),
      },
    ]),
  ),
  pk_van: {
    ...carItem('van', { a: '#3a3468', b: '#ff5fa8' }, 1),
    n: '音响车',
    x: 380,
    y: 58,
    stand: [12, 26, 3],
    tap: (i, then) =>
      then(() => {
        park.music = !park.music;
        clack(0, 0.5);
        if (park.music && !soundLive()) $('snd').onclick();
        note(park.music ? '尾门的六个喇叭一起推了一下你的胸口' : '音乐停了，听得见有人在拧螺丝');
      }),
  },
  pk_bench: {
    n: '工作台',
    w: 44,
    d: 13,
    h: 44,
    x: 330,
    y: 3,
    draw() {
      const { red: R, gun: G, steel: S, brass: Y, wood: W, orange: O, black: K } = TONE;
      // 背后的洞洞板，扳手从大到小挂一排
      crate(0, 0, 0, 44, 2, 46, G, {
        l: (u, v) => {
          if (v < 23) return G[1];
          if (u < 1 || u > 42 || v > 44) return G[4];
          const k = ((u - 3) / 5) | 0,
            p = (u - 3) % 5,
            n = 13 - k * 1.2;
          if (u > 2 && u < 33 && p < 3 && v > 40 - n && v < 42) return v > 39 || v < 42 - n ? (p === 1 && v > 40 ? G[1] : S[4]) : p === 1 ? S[4] : G[2];
          if (u > 34 && u < 42 && v > 28 && v < 42) return Math.abs(Math.hypot(u - 38, v - 35) - 3.6) < 1 ? S[4] : Math.hypot(u - 38, v - 35) < 2.6 ? K[1] : G[2];
          return u % 3 === 0 && v % 3 === 0 ? G[0] : G[2];
        },
      });
      // 红色工具柜和木台面
      crate(0, 2, 0, 27, 11, 20, R, { l: (u, v) => (v % 5 === 0 ? R[1] : v % 5 === 3 && u > 5 && u < 21 ? S[5] : v % 5 === 4 ? R[4] : R[3]) });
      crate(0, 2, 20, 44, 11, 2, W, { t: grain(W, 4, 44, 5, 5) });
      crate(41, 4, 0, 3, 8, 20, G);
      // 拆开的发动机：涡轮、皮带轮、橘色的盖子
      crate(29, 4, 22, 12, 7, 7, S, { l: (u, v) => (Math.hypot(u - 3, v - 3) < 2.4 ? (Math.hypot(u - 3, v - 3) < 1 ? Y[4] : S[1]) : u > 6 && u % 2 ? S[1] : S[3]) });
      crate(30, 4, 29, 10, 4, 3, O, { l: (u, v) => (u % 3 === 1 && v === 1 ? '#fff' : O[2]) });
      keg(8, 8, 22, 6, 2, TONE.blue, S[4]);
      keg(13, 9, 22, 4, 3, TONE.cream, W[0]);
      crate(17, 5, 22, 8, 6, 4, Y, { l: (u, v) => (v === 1 && u > 1 && u < 6 ? K[1] : Y[3]) });
    },
    stand: [18, 21, 3],
    tap: (i, then) => then(() => note(pick(['扳手按大小挂得整整齐齐，少的那把在阿健兜里', '一台拆到一半的 RB26，旁边贴着：别碰，黑川', '台面上有一杯凉掉的咖啡和一枚火花塞']))),
    spots: { cat: [15, 8, 26] },
  },
  pk_vend: {
    n: '自动贩卖机',
    w: 17,
    d: 14,
    h: 44,
    x: 380,
    y: 5,
    
    draw() {
      const { sky: B, black: K } = TONE,
        C = ['#e8405a', '#3f8ae0', '#3fc060', '#ffb03f', '#7a4a3a', '#a46bff'];
      crate(0, 0, 0, 17, 14, 44, B, {
        l: (u, v) => {
          if (u < 1 || u > 15) return B[2];
          if (v > 37) return v === 38 || v === 43 ? B[2] : '#ffffff';
          if (v > 14) {
            const k = (v - 15) % 8,
              a = (u - 1) % 3;
            return k === 0 ? '#7f98b4' : k === 1 ? '#fff' : a === 2 || k === 7 ? '#eefaff' : k === 4 ? '#fff' : C[(((u - 1) / 3) | 0) + (((v - 15) / 8) | 0) * 2] || C[1];
          }
          return v > 2 && v < 9 && u > 1 && u < 11 ? (v === 8 ? K[3] : K[0]) : v > 5 && v < 12 && u > 12 ? '#5dffb0' : B[1];
        },
      });
    },
    stand: [8, 22, 3],
    tap: (i, then) =>
      then(() => {
        clack(0, 0.4);
        note(pick(['咣当。一罐玉米浓汤，暖手刚好', '咣当。能量饮料，包装上画着一只跑车', '咣当。热可可。车友们人手一罐']));
      }),
  },
  pk_tyre: {
    n: '轮胎堆',
    w: 14,
    d: 14,
    h: 24,
    x: 408,
    y: 8,
    draw() {
      const { black: K, steel: S } = TONE;
      for (let k = 0; k < 4; k++) keg(7 + (k % 2), 7 - (k % 2), k * 6, 6, 9, K, (e, f) => (Math.hypot(e, f) < 0.62 ? (k === 3 ? K[0] : K[0]) : K[3]), (e, v) => (v === 5 ? K[1] : v % 2 && Math.round(e * 9 + 20) % 2 ? K[4] : K[2]));
      const [s, q] = at(7, 7, 24);
      for (let i = 0; i < 26; i++) dot1(Math.round(s + Math.cos(i / 4.1) * 4.6), Math.round(q + Math.sin(i / 4.1) * 2.3), S[4]);
    },
    stand: [7, 20, 3],
    tap: (i, then) => then(() => note(pick(['半热熔，已经磨平了三条', '轮胎堆后面藏着一只吃剩的饭团，梅子的']))),
    spots: { cat: [7, 7, 24] },
  },
  pk_cone: {
    n: '路锥',
    w: 7,
    d: 7,
    h: 15,
    x: 96,
    y: 92,
    draw() {
      const { orange: O } = TONE;
      crate(0, 0, 0, 7, 7, 1, O);
      const [s, q] = at(3.5, 3.5, 1);
      for (let v = 0; v < 13; v++) {
        const k = Math.round(4 - v * 0.27),
          c = v > 3 && v < 7 ? ['#ffffff', '#e8e4f0', '#b8b0cc'] : [O[3], O[2], O[1]];
        for (let x = -k; x < k; x++) dot1(s + x, q - v, c[x < -k * 0.3 ? 0 : x < k * 0.4 ? 1 : 2]);
      }
    },
    stand: [3, 13, 3],
    tap: (i, then) => then(() => note('路锥上写着：漂移练习用，撞倒请扶起来')),
  },
};
// 转盘上停着车的时候，那一块就走不过去
const PARK_MINE = {
  id: 'pk_mine',
  x: DISC.x - 14,
  y: DISC.y - 14,
  def: { n: '你的车', w: 28, d: 28, h: 14, stand: [14, 38, 3], tap: () => goTower(1) },
};
const PARK_LIKES = ['pk_r1', 'pk_r2', 'pk_l1', 'pk_l2', 'pk_van', 'pk_tyre', 'pk_bench'];
const TOP_LIKES = ['pk_t1', 'pk_t3', 'pk_t5', 'pk_t22', 'pk_t25', 'pk_t43', 'pk_big0'];

// 岛上的舞台：音箱、一块会滚字的灯牌、两根水泥柱。跑道把它围在中间，走不过去
const speaker = (x, y) => ({
  n: '音箱墙',
  w: 13,
  d: 18,
  h: 44,
  x,
  y,
  draw() {
    const { black: K, pink: V, teal: A } = TONE,
      cone = (n) => (u, v) => {
        const a = u % 9,
          b = v % 11,
          r = Math.hypot(a - 4, b - 5);
        return v > 42 || u < 1 ? K[3] : r < 1.2 ? (n ? A[4] : V[4]) : r < 2.4 ? K[1] : r < 3.5 ? K[3] : r < 4.3 ? (n ? A[2] : V[2]) : K[1];
      };
    crate(0, 0, 0, 13, 18, 44, K, { l: cone(0), r: cone(1) });
  },
  tap: () => tapArena(),
});
const column = (x, y) => ({
  n: '柱子',
  w: 11,
  d: 11,
  h: 58,
  x,
  y,
  draw() {
    const G = TONE.gun,
      f = (b) => (u, v) => (v < 26 ? ((u + v) % 12 < 6 ? (b > 2 ? '#e8b030' : '#b08428') : '#26243a') : v === 26 ? '#d8dcea' : v % 16 === 5 && (u === 2 || u === 8) ? G[1] : G[b]);
    crate(0, 0, 0, 11, 11, 56, G, { l: f(4), r: f(3), t: (a, b) => (Math.min(a, b, 11 - a, 11 - b) < 2 ? G[4] : G[2]) });
    // 锯断的柱头露出几根钢筋
    for (const [a, b] of [[3, 3], [8, 3], [3, 8], [8, 8]]) inkL(a, b, 56, 1, 4, () => '#a86a50');
  },
  tap: () => tapArena(),
});
Object.assign(PARK_ITEMS, {
  pk_spk1: speaker(208, 207),
  pk_spk2: speaker(304, 207),
  pk_col1: column(192, 210),
  pk_col2: column(322, 210),
  pk_truss: {
    n: '灯牌',
    w: 72,
    d: 5,
    h: 52,
    x: 227,
    y: 214,
    draw() {
      const { steel: S, black: K } = TONE;
      for (const x of [0, 68]) crate(x, 0, 0, 4, 5, 52, S, { l: (u, v) => ((u + v) % 4 === 0 ? S[4] : S[1]) });
      crate(4, 1, 22, 64, 3, 26, K, { l: (u, v) => (u < 1 || u > 62 || v < 1 || v > 24 ? K[4] : K[0]) });
      crate(0, 0, 50, 72, 5, 3, S);
    },
    live(g, i, ox, oy) {
      drawBoard(g, i, ox, oy);
    },
    glow(g, i, ox, oy) {
      drawBoard(g, i, ox, oy);
    },
    tap: () => tapArena(),
  },
});
// 灯牌上的点阵字：平时滚字，有人下场就显示连击
function drawBoard(g, i, ox, oy) {
  use(g, ox, oy);
  const b = { x0: i.x + 4, x1: i.x + 68, y0: i.y, y1: i.y + 4 },
    t = park.t,
    run = park.run && game.state === 'play',
    s = run ? (game.combo > 20 ? String(Math.round(game.combo)) : 'GO GO') : ['DRIFT', 'SIDEWAYS', 'NO GRIP', 'B2 KING'][Math.floor(t / 5) % 4],
    w = s.length * 12 - 3,
    k = run ? 3 : 3,
    off = run || w < 60 ? 32 - w / 2 : 62 - mod(t * 34, w + 64);
  glyphs(s, k, (a, v, c, d) => {
    const u = Math.round(off + a);
    for (let e = 0; e < c; e++) if (u + e > 1 && u + e < 62) face(b, 'l', u + e, 27 + (15 - v - d), 1, d, rainbow((u + e) / 90 + t * 0.12));
  });
  for (let u = 2; u < 62; u += 3) face(b, 'l', u, 24, 1, 1, (u / 3 + Math.floor(t * 8)) % 4 < 2 ? '#ffd23f' : '#5a3a2a');
}

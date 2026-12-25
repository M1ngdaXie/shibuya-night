// 便利店里的陈设。写法和小屋的 ITEMS 一样；live 画会动的部分，tap 点了做什么
const white = (x, y, w, d, z, h) => q3(x, y, w, d, z, h, '#fbfdff', '#d3dded', '#aebbd2');
// 一层密密麻麻的小商品，画在朝左下的面上。ids 决定颜色
function rowOf(x, y, z, w, tall, ids, s) {
  for (let i = 0, n = 0; i < w - 1; n++) {
    const id = ids[Math.floor((i / w) * ids.length)],
      [k, a, b, c] = GOODS[id],
      ww = { bento: 5, bowl: 5, flat: 4, bagged: 4, sando: 4, tin: 4, onigiri: 4, cup: 4, pudding: 4, mag: 5 }[k] || 3,
      hh =
        Math.min(
          tall,
          {
            bottle: 9,
            can: 6,
            carton: 8,
            onigiri: 4,
            sando: 5,
            bento: 4,
            bowl: 5,
            cup: 7,
            pudding: 4,
            bagged: 8,
            boxed: 6,
            flat: 5,
            tin: 3,
            mag: 9,
            tall: 9,
            stick: 5,
          }[k],
        ) - (hash(n, s) > 0.86 ? 1 : 0),
      W = Math.min(ww - 1, w - i);
    if (hash(n + 3, s) > 0.05) {
      sideL(x + i, y, 0, z, W, hh, a);
      if (k === 'onigiri') {
        sideL(x + i, y, 0, z, W, hh, '#ffffff');
        sideL(x + i + 1, y, 0, z, Math.max(1, W - 2), 2, '#2a3438');
        sideL(x + i + 1, y, 0, z + 2, 1, 1, a);
      } else {
        sideL(x + i, y, 0, z + (hh >> 2), W, Math.max(1, hh >> 1), b);
        sideL(x + i + (W >> 1), y, 0, z + (hh >> 1), 1, 1, c);
        if (k === 'bottle') sideL(x + i, y, 0, z + hh - 1, W, 1, c);
      }
    }
    i += ww;
  }
}
// 双面货架：顶上也摆满
function gondola(w, d, ids, top, sign) {
  white(0, 0, w, d, 0, 30);
  sideL(0, d, 0, 0, w, 3, '#5a6a88');
  for (let k = 0; k < 3; k++) {
    const z = 3 + k * 9;
    sideL(1, d, 0, z, w - 2, 8, '#8d9cba');
    rowOf(1, d, z, w - 2, 7, ids.slice(k * 3, k * 3 + 3), k + w);
    sideL(0, d, 0, z + 8, w, 1, '#ffffff');
    for (let i = 2; i < w - 3; i += 6) sideL(i, d, 0, z + 8, 3, 1, i % 4 ? '#ffd23f' : '#ff7a5f');
  }
  // 端头也挂着东西
  for (let k = 0; k < 3; k++)
    for (let y = 1; y < d - 3; y += 4)
      face(
        { x0: 0, x1: w, y0: 0, y1: d },
        'r',
        d - y - 4,
        5 + k * 8,
        3,
        6,
        ['#ff9a6a', '#7fc8a8', '#ffd070', '#8ab0f0'][(y + k) & 3],
      );
  flat(0, 0, w, d, 30, '#e8eef6');
  top();
  if (sign) {
    const c = pixText(sign, 11, '#ffffff'),
      [s, q] = at(w / 2, d / 2, 52);
    P.g.fillStyle = '#3f8fd8';
    P.g.fillRect(s - (c.width >> 1) - 2, q, c.width + 4, 15);
    P.g.drawImage(c, s - (c.width >> 1), q);
    P.g.fillStyle = '#8a9ab8';
    P.g.fillRect(s, q + 15, 1, 7);
  }
}
const cupAt = (x, y, z, c, e) => {
  cyl(x, y, z, 5, 2.2, ['#ffffff', c, e], '#fffaf0');
};
// 冷柜：一整面发光的玻璃门
function cooler(w, h, doors, ids, open) {
  white(0, 0, w, 14, 0, h);
  sideL(1, 14, 0, 5, w - 2, h - 13, open ? '#eaf4fc' : '#d8f0ff');
  sideL(0, 14, 0, 0, w, 5, '#4a5c80');
  for (let u = 2; u < w - 2; u += 3) sideL(u, 14, 0, 1, 2, 2, '#2f3c5a');
  const n = 5,
    gap = Math.floor((h - 14) / n);
  for (let k = 0; k < n; k++) {
    const z = 6 + k * gap;
    rowOf(2, 14, z, w - 3, gap - 2, ids.slice((k % 3) * 3, (k % 3) * 3 + 3), k * 7 + w);
    sideL(1, 14, 0, z - 1, w - 2, 1, '#ffffff');
    for (let i = 3; i < w - 4; i += 7) sideL(i, 14, 0, z - 1, 3, 1, i & 1 ? '#ffd23f' : '#ff8a5f');
  }
  sideL(0, 14, 0, h - 8, w, 8, open ? '#ff8a4a' : '#3f8fd8');
  sideL(0, 14, 0, h - 9, w, 1, '#ffffff');
  if (!open)
    for (let i = 0; i < doors; i++) {
      const u = Math.round((i * w) / doors);
      sideL(u, 14, 0, 4, 1, h - 12, '#8a9ab8');
      sideL(u + 2, 14, 0, 24, 1, 14, '#f8fbff');
      for (let k = 0; k < 9; k++) sideL(u + 4 + (k >> 1), 14, 0, 14 + k * 4, 1, 4, 'rgba(255,255,255,.35)');
    }
}

const SHOP_ITEMS = {
  drinks: {
    n: '饮料柜',
    w: 46,
    d: 14,
    h: 74,
    x: 3,
    y: 1,
    draw: () => cooler(46, 74, 3, RACKS.drinks.row),
    tap: (i, then) => then(() => openRack('drinks')),
  },
  fresh: {
    n: '便当柜',
    w: 46,
    d: 14,
    h: 74,
    x: 51,
    y: 1,
    draw: () => cooler(46, 74, 1, RACKS.fresh.row, true),
    tap: (i, then) => then(() => openRack('fresh')),
  },
  oden: {
    n: '关东煮',
    w: 27,
    d: 14,
    h: 26,
    x: 104,
    y: 28,
    draw() {
      counter(27);
      // 不锈钢方锅，隔成小格
      q3(3, 2, 21, 10, 22, 6, '#c8d2de', '#a8b4c4', '#8896aa');
      flat(4, 3, 23, 11, 28, '#d9a04a');
      for (const x of [10, 16]) flat(x, 3, x + 1, 11, 28, '#e8eef4');
      flat(4, 6, 23, 7, 28, '#e8eef4');
      for (const [x, y, c] of [
        [5, 4, '#fff4dc'],
        [7, 4, '#fff4dc'],
        [12, 4, '#ffe0a0'],
        [14, 5, '#e8b888'],
        [18, 4, '#8a9098'],
        [20, 4, '#8a9098'],
        [5, 8, '#fffaf0'],
        [8, 9, '#c98a4a'],
        [12, 8, '#3a5a44'],
        [14, 9, '#fff4dc'],
        [18, 8, '#e8b888'],
        [21, 9, '#ffe0a0'],
      ])
        flat(x, y, x + 2, y + 2, 29, c);
      sideL(0, 14, 0, 6, 27, 14, '#c8303f');
      upright([0, 14, 1], 6, '关东煮', 9, '#fff4d0', 8);
    },
    live(g, i, ox, oy) {
      steamAt(g, i.x + 13, i.y + 7, 31, ox, oy, 9);
    },
    stand: [13, 22, 3],
    tap: (i, then) => then(() => (clerkGo(118), openOden())),
  },
  till: {
    n: '收银台',
    w: 26,
    d: 14,
    h: 22,
    x: 131,
    y: 28,
    draw() {
      counter(26);
      // 收银机：朝着店员的屏幕，朝着你的小屏
      q3(14, 3, 9, 7, 22, 4, '#4a5468', '#3a4254', '#2a3040');
      q3(15, 5, 7, 2, 26, 8, '#5a6478', '#3a4254', '#2a3040');
      sideL(16, 7, 0, 28, 5, 5, '#8fe8d0');
      sideL(17, 7, 0, 30, 3, 1, '#1f6a5a');
      // 零钱盘、扫码枪、募捐箱
      flat(2, 7, 10, 12, 22, '#3f8fd8');
      flat(3, 8, 9, 11, 22, '#5fa8e8');
      q3(2, 2, 5, 4, 22, 6, '#e8f8ff', '#b8dcf0', '#98c0d8');
      sideL(3, 6, 0, 22, 3, 2, '#e8b04a');
      sideL(3, 14, 0, 7, 20, 11, '#ffffff');
      paw((u, v, w, h, c) => sideL(8 + u, 14, 0, 8 + v, w, h, c), 0, 0, '#3f8fd8');
    },
    stand: [13, 22, 3],
    tap: () => talkClerk(),
  },
  hot: {
    n: '热食柜',
    w: 27,
    d: 14,
    h: 26,
    x: 157,
    y: 28,
    draw() {
      counter(27);
      // 暖黄的玻璃柜，里面是炸鸡和包子
      q3(3, 3, 21, 9, 22, 2, '#5a6478', '#4a5468', '#3a4254');
      q3(4, 4, 19, 7, 24, 13, '#fff0c8', '#ffd88a', '#e8b860');
      sideL(4, 11, 0, 30, 19, 1, '#8a5a3a');
      for (let i = 0; i < 5; i++) sideL(5 + i * 3.6, 11, 0, 25, 3, 3, i & 1 ? '#c97a34' : '#d98a3a');
      for (let i = 0; i < 4; i++) {
        sideL(5 + i * 4.6, 11, 0, 31, 4, 3, '#fffaf0');
        sideL(6 + i * 4.6, 11, 0, 34, 1, 1, '#ff9ab0');
      }
      q3(3, 3, 21, 9, 37, 2, '#ff8a4a', '#e8702f', '#c85a20');
      for (let i = 0; i < 6; i++) sideL(6 + i * 3, 11, 0, 25, 1, 11, 'rgba(255,255,255,.22)');
      sideL(3, 14, 0, 6, 21, 13, '#fff4e0');
      sideL(5, 14, 0, 8, 8, 7, '#d98a3a');
      sideL(14, 14, 0, 14, 8, 2, '#e8402f');
      sideL(14, 14, 0, 10, 6, 1, '#8a6a58');
    },
    stand: [13, 22, 3],
    tap: (i, then) =>
      then(() => {
        clerkGo(171);
        note(
          pick([
            '店员夹了一块炸鸡给你：“刚出锅的，趁热。”',
            '最后一个肉包，被小心地装进纸袋',
            '玻璃上贴着：今日推荐，酥脆炸鸡',
          ]),
        );
        rumble(0.5, 2600, 0.12, 0.05, 'bandpass');
        emote('heart', me);
        shop.basket.push('karaage');
      }),
  },
  gondA: {
    n: '零食货架',
    w: 58,
    d: 13,
    h: 30,
    x: 42,
    y: 60,
    draw: () =>
      gondola(
        58,
        13,
        RACKS.snack.row,
        () => {
          for (let i = 0; i < 9; i++) cupAt(5 + i * 6, 4, 30, '#fff4e0', '#e0d0b8');
          for (let i = 0; i < 9; i++) cupAt(5 + i * 6, 9, 30, i % 3 ? '#e8503f' : '#4f8fd0', '#8a3028');
        },
        '泡面',
      ),
    stand: [29, 21, 3],
    tap: (i, then) => then(() => openRack('snack')),
  },
  gondB: {
    n: '日用品货架',
    w: 58,
    d: 13,
    h: 30,
    x: 74,
    y: 100,
    draw: () =>
      gondola(
        58,
        13,
        RACKS.daily.row,
        () => {
          for (let i = 0; i < 8; i++)
            q3(
              3 + i * 7,
              3,
              4,
              7,
              30,
              3 + (i % 3),
              '#dfe6f0',
              ['#3f7fc8', '#e8a03f', '#ff8aa8'][i % 3],
              ['#2f5f98', '#b87a2f', '#c86a84'][i % 3],
            );
        },
        '日用',
      ),
    stand: [29, 21, 3],
    tap: (i, then) => then(() => openRack('daily')),
  },
  freezer: {
    n: '冰柜',
    w: 46,
    d: 17,
    h: 18,
    x: 134,
    y: 68,
    draw() {
      white(0, 0, 46, 17, 0, 18);
      sideL(0, 17, 0, 0, 46, 3, '#4a5c80');
      sideL(0, 17, 0, 6, 46, 7, '#5fb8e8');
      for (let i = 2; i < 44; i += 7) {
        sideL(i + 1, 17, 0, 8, 3, 1, '#fff');
        sideL(i + 2, 17, 0, 7, 1, 3, '#fff');
      }
      flat(2, 2, 44, 15, 18, '#8fc8e8');
      for (let x = 3; x < 43; x += 4)
        for (let y = 3; y < 14; y += 4)
          flat(
            x,
            y,
            x + 3,
            y + 3,
            18,
            ['#7fd8f0', '#fff8e0', '#9a5a5a', '#a8c86a', '#ffb84a', '#ffffff'][(hash(x, y) * 6) | 0],
          );
      flat(22, 1, 24, 16, 19, '#dfe8f4');
      for (let i = 0; i < 7; i++) flat(6 + i, 4 + i, 9 + i, 5 + i, 19, 'rgba(255,255,255,.6)');
    },
    live(g, i, ox, oy, t) {
      // 冷气顺着边往下流
      g.fillStyle = '#eaf8ff';
      for (let k = 0; k < 9; k++) {
        const p = (t * 0.3 + k / 9) % 1,
          x = i.x + 4 + ((k * 17) % 40);
        g.globalAlpha = 0.35 * (1 - p);
        g.fillRect(Math.round(x - i.y - 17 + ox), Math.round((x + i.y + 17) / 2 - 17 + p * 14 + oy), 3, 1);
      }
      g.globalAlpha = 1;
    },
    stand: [22, 24, 3],
    tap: (i, then) => then(() => openRack('ice')),
  },
  gacha: {
    n: '扭蛋机',
    w: 42,
    d: 12,
    h: 40,
    x: 142,
    y: 116,
    draw() {
      const C = [
        ['#ff6a7a', '#d8404f', '#a82c3c'],
        ['#5fb8f0', '#3f8fd0', '#2c6aa0'],
        ['#ffd05f', '#e8a83a', '#b87f28'],
      ];
      for (let k = 0; k < 3; k++) {
        const x = k * 14;
        q3(x, 0, 13, 12, 0, 17, ...C[k]);
        q3(x + 1, 1, 11, 10, 17, 17, '#f0faff', '#c8e4f4', '#a4c8e0');
        for (let i = 0; i < 12; i++) {
          const u = x + 2 + (i % 4) * 2.4,
            v = 18 + ((i / 4) | 0) * 4 + (hash(i, k) > 0.5 ? 1 : 0);
          sideL(Math.round(u), 11, 0, v, 2, 2, NEON[(i + k * 2) % 6]);
          sideL(Math.round(u), 11, 0, v + 2, 2, 1, '#ffffff');
        }
        q3(x, 0, 13, 12, 34, 3, ...C[k]);
        // 旋钮和出口
        sideL(x + 3, 12, 0, 8, 6, 6, '#f4f8fc');
        sideL(x + 5, 12, 0, 8, 2, 6, '#7a88a0');
        sideL(x + 3, 12, 0, 2, 7, 4, '#2a3040');
      }
    },
    stand: [21, 20, 3],
    tap: (i, then) => then(openGacha),
  },
  copier: {
    n: '复印机',
    w: 20,
    d: 18,
    h: 26,
    x: 1,
    y: 116,
    draw() {
      q3(0, 0, 20, 18, 0, 20, '#f0f4fa', '#ccd6e4', '#aab6ca');
      for (const v of [3, 9]) {
        sideL(2, 18, 0, v, 16, 4, '#b4c0d2');
        sideL(8, 18, 0, v + 2, 4, 1, '#5a6a88');
      }
      q3(0, 0, 20, 14, 20, 5, '#5a6888', '#4a5674', '#3a445e');
      q3(3, 14, 12, 3, 20, 3, '#8fe8d0', '#5f9a90', '#4a7a72');
      face({ x0: 0, x1: 20, y0: 0, y1: 18 }, 'r', 3, 12, 11, 3, '#ffffff');
    },
    stand: [28, 9, 2],
    tap: (i, then) => then(copyCat),
  },
  bar: {
    n: '窗边座位',
    w: 13,
    d: 66,
    h: 24,
    x: 0,
    y: 26,
    draw() {
      for (const y of [2, 32, 61]) q3(3, y, 3, 3, 0, 22, '#8a9ab8', '#7484a4', '#5f6e90');
      q3(0, 0, 13, 66, 22, 2, '#e0b078', '#c08a54', '#a06c3c');
      for (const x of [4, 9]) flat(x, 1, x + 1, 65, 24, '#cf9c62');
      // 插座、纸巾盒、七味粉
      q3(2, 30, 5, 5, 24, 4, '#ffffff', '#dfe6f0', '#b8c4d6');
      cyl(9, 33, 24, 4, 1.2, ['#e8503f', '#c8303f', '#982430'], '#ffd23f');
      flat(2, 8, 5, 11, 24, '#f4f8fc');
      flat(2, 52, 5, 55, 24, '#f4f8fc');
    },
    stand: [24, 24, 2],
    tap: () => sitWindow('stool2'),
  },
  stool1: { ...stool(), x: 17, y: 34 },
  stool2: { ...stool(), x: 17, y: 54 },
  stool3: { ...stool(), x: 17, y: 74 },
  mags: {
    n: '杂志架',
    w: 26,
    d: 10,
    h: 26,
    x: 100,
    y: 144,
    draw() {
      q3(0, 0, 26, 10, 0, 6, '#5a6888', '#4a5674', '#3a445e');
      q3(0, 0, 26, 7, 6, 9, '#6a789a', '#56637f', '#434e68');
      q3(0, 0, 26, 4, 15, 9, '#7a88aa', '#626f8e', '#4c5874');
      const covers = (y, z, s) => {
        for (let i = 0; i < 5; i++) {
          const [, a, b, c] = GOODS[RACKS.mags.row[(i + s) % 6]];
          sideL(1 + i * 5, y, 0, z, 4, 8, a);
          sideL(1 + i * 5, y, 0, z + 5, 4, 2, b);
          sideL(2 + i * 5, y, 0, z + 1, 2, 3, c);
        }
      };
      covers(4, 16, 0);
      covers(7, 8, 2);
      covers(10, 1, 4);
    },
    stand: [-7, 6, 0],
    tap: (i, then) => then(() => openRack('mags')),
  },
  promo: {
    n: '泡面塔',
    w: 22,
    d: 16,
    h: 30,
    x: 146,
    y: 142,
    draw() {
      q3(0, 0, 22, 16, 0, 8, '#ffd23f', '#e8402f', '#b82c24');
      sideL(3, 16, 0, 2, 16, 4, '#fff4d0');
      for (const [n, z, o] of [
        [4, 8, 0],
        [3, 14, 2.6],
        [2, 20, 5.2],
      ])
        for (let y = 0; y < Math.min(3, n); y++)
          for (let x = 0; x < n; x++)
            cupAt(3 + o + x * 5.2, 3 + o * 0.7 + y * 4.6, z, (x + y) & 1 ? '#e8503f' : '#4f8fd0', '#8a3028');
      if (xmas()) {
        // 圣诞期间塔尖是一棵小树
        const [s, q] = at(11, 8, 26);
        for (let i = 0; i < 15; i++) {
          const w = 1 + ((i % 5) + (i / 5) * 1.4);
          P.g.fillStyle = i % 5 > 3 ? '#2f7a4a' : '#4fa86a';
          P.g.fillRect(Math.round(s - w), q - 17 + i, Math.round(w * 2), 1);
        }
        P.g.fillStyle = '#ffd84f';
        P.g.fillRect(s - 1, q - 20, 3, 3);
      }
    },
    stand: [-7, 8, 0],
    tap: (i, then) =>
      then(() => {
        shop.basket.push(pick(['shoyu', 'seafood', 'curry', 'spicy']));
        clack(0, 0.3);
        note(pick(['小心翼翼地从塔上抽了一杯，没倒', '抽走一杯。店员在那边松了口气']));
      }),
  },
  stand: {
    n: '伞架',
    w: 12,
    d: 8,
    h: 12,
    x: 64,
    y: 148,
    draw() {
      q3(0, 0, 12, 8, 0, 9, '#4a5674', '#8a9ab8', '#6a7898');
      flat(1, 1, 11, 7, 9, '#2a3040');
      for (const [x, y, c] of [
        [3, 3, '#e8f4ff'],
        [6, 5, '#ff8a9a'],
        [9, 3, '#3a4a78'],
      ]) {
        const [s, q] = at(x, y, 9);
        P.g.fillStyle = c;
        P.g.fillRect(s, q - 9, 2, 9);
        P.g.fillStyle = '#c98a4a';
        P.g.fillRect(s, q - 12, 1, 3);
        P.g.fillRect(s + 1, q - 13, 2, 1);
      }
    },
    stand: [-8, 2, 0],
    tap: (i, then) =>
      then(() =>
        note(pick(['一把透明伞上贴着字条：别拿错，拜托', '你的伞和别人的一模一样', '有把红伞，已经在这儿三年了'])),
      ),
  },
};
function counter(w) {
  q3(0, 0, w, 14, 0, 20, '#ffffff', '#5f9fe0', '#3f78b8');
  sideL(0, 14, 0, 0, w, 3, '#3a5a88');
  sideL(0, 14, 0, 4, w, 1, '#ff8ab0');
  q3(-0, 0, w, 14, 20, 2, '#f4f8fc', '#dfe7f2', '#b4c2d8');
}
function stool() {
  return {
    n: '高脚凳',
    w: 9,
    d: 9,
    h: 14,
    draw() {
      cyl(4.5, 4.5, 0, 1, 3.4, ['#c8d2e0', '#a8b4c8', '#8a96b0'], '#b8c4d6');
      cyl(4.5, 4.5, 1, 11, 0.9, ['#dfe6f0', '#a8b4c8', '#7a88a4']);
      cyl(4.5, 4.5, 11, 3, 4, ['#6fb0f0', '#3f8fd8', '#2c6cac'], '#7fbcf4');
    },
    top: 15,
    stand: [15, 5, 2],
    tap: (i) => sitWindow(i.id),
  };
}
function steamAt(g, x, y, z, ox, oy, wide) {
  const s = x - y + ox,
    q = (x + y) / 2 - z + oy,
    t = shop.t;
  g.fillStyle = '#fffaf0';
  for (let i = 0; i < 14; i++) {
    const k = (t * 0.4 + i / 14) % 1;
    g.globalAlpha = 0.42 * (1 - k);
    g.fillRect(
      Math.round(s + (hash(i, 7) - 0.5) * wide * 2 + Math.sin(k * 6 + i) * 2),
      Math.round(q - k * 22),
      k > 0.5 ? 2 : 1,
      2,
    );
  }
  g.globalAlpha = 1;
}
const SHOP_LIKES = ['gondB', 'freezer', 'copier', 'bar', 'gondB'];
SHOP_ITEMS.gondB.spots = { cat: [30, 7, 33] };
SHOP_ITEMS.freezer.spots = { cat: [34, 9, 19] };
SHOP_ITEMS.copier.spots = { cat: [10, 8, 25] };
SHOP_ITEMS.bar.spots = { cat: [7, 44, 24] };

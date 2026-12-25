// 便利店里的陈设。写法和小屋的 ITEMS 一样；live 画会动的部分，tap 点了做什么
// 货架上的商品：每种包装有自己的形状。[宽, 高, 画法]，画法给出 (u, v) 处的颜色，v 从下往上，返回空就是透明
const lit3 = (u, w) => (u === 0 ? 1 : u === w - 1 ? 2 : 0); // 左边受光、右边背光
const tone3 = (c, k) => (k === 1 ? blend(c, '#ffffff', 0.72) : k === 2 ? blend(c, '#2a1450', 0.74) : c);
const FACING = {
  bottle: [4, 10, (u, v, a, b, c) => (v > 8 ? (u === 1 || u === 2 ? c : 0) : v === 8 ? (u && u < 3 ? tone3(a, 1) : 0) : tone3(v > 2 && v < 6 ? (v === 4 && u === 1 ? c : b) : a, lit3(u, 4)))],
  can: [4, 7, (u, v, a, b, c) => (v === 6 ? '#dce4f0' : v === 0 ? '#8a94ac' : tone3(v > 1 && v < 5 ? (v === 3 && (u === 1 || u === 2) ? c : b) : a, lit3(u, 4)))],
  carton: [5, 9, (u, v, a, b, c) => (v === 8 ? (u && u < 4 ? '#ffffff' : 0) : v > 5 ? tone3(a, lit3(u, 5)) : v > 1 && v < 5 && u && u < 4 ? (v === 3 && u === 2 ? c : b) : tone3('#fff8f0', lit3(u, 5)))],
  onigiri: [7, 6, (u, v, a) => (Math.abs(u - 3) > 3.4 - v * 0.56 ? 0 : v < 2 && Math.abs(u - 3) < 2 ? '#22343c' : v === 3 && Math.abs(u - 3) < 2 ? a : u > 4 ? '#d4deee' : '#ffffff')],
  sando: [7, 6, (u, v, a, b) => (u + v > 6.4 ? 0 : v === 0 ? '#d8a868' : u === 0 ? '#e8c890' : u + v > 5 ? '#fff4dc' : (u + v) % 3 === 0 ? b : a)],
  bento: [9, 5, (u, v, a, b, c) => (v === 0 || u === 0 || u === 8 ? '#2a2038' : v === 4 ? '#c8d8e8' : u < 4 ? (u === 2 && v === 2 ? '#e8364f' : '#fffaf0') : v > 1 ? (u < 7 ? a : c) : b)],
  bowl: [8, 6, (u, v, a, b, c) => (v === 5 ? b : v === 4 ? '#ffffff' : (u < 1 || u > 6) && v < 2 ? 0 : tone3(v === 2 && u > 1 && u < 6 ? c : a, lit3(u, 8)))],
  cup: [6, 8, (u, v, a, b, c) => (v === 7 ? '#ffffff' : v === 6 ? '#ccd4e4' : (u < 1 || u > 4) && v < 2 ? 0 : tone3(v > 2 && v < 6 ? (v === 4 && u > 1 && u < 4 ? c : b) : a, lit3(u, 6)))],
  pudding: [6, 5, (u, v, a, b, c) => (v === 4 ? '#ffffff' : (u < 1 || u > 4) && v < 1 ? 0 : v < 2 ? b : v === 3 && u === 2 ? c : tone3(a, lit3(u, 6)))],
  bagged: [7, 9, (u, v, a, b, c) => ((v === 8 || v === 0) && u % 2 ? 0 : v > 4 && v < 7 && u && u < 6 ? b : v > 1 && v < 4 && u > 1 && u < 5 ? c : tone3(a, lit3(u, 7)))],
  boxed: [5, 8, (u, v, a, b, c) => (v > 4 && v < 7 ? b : v > 0 && v < 4 && (u === 1 || u === 3) ? c : tone3(a, v === 7 ? 1 : lit3(u, 5)))],
  flat: [7, 7, (u, v, a, b, c) => (v === 6 ? (u === 3 ? '#8a94ac' : tone3(a, 1)) : v > 3 && u && u < 5 ? b : v > 0 && v < 4 && u > 3 && u < 6 ? c : tone3(a, lit3(u, 7)))],
  tin: [7, 8, (u, v, a, b, c) => (v % 4 === 3 ? '#dfe8f4' : v % 4 === 0 ? '#98a4bc' : u > 1 && u < 5 ? (v % 4 === 2 && u !== 3 ? c : b) : tone3(a, lit3(u, 7)))],
  stick: [5, 8, (u, v, a, b, c) => (v < 2 ? (u === 2 ? '#e0b878' : 0) : tone3(v > 5 ? b : v === 4 && u === 2 ? c : a, lit3(u, 5)))],
  tall: [3, 10, (u, v, a, b, c) => (v > 7 ? (u === 1 ? '#d8a868' : 0) : v < 2 ? (u === 1 ? '#8a94ac' : 0) : u === 1 ? a : u ? b : c)],
  mag: [6, 9, (u, v, a, b, c) => (v > 6 ? b : v > 1 && v < 6 && u && u < 5 ? c : tone3(a, lit3(u, 6)))],
};
// 一层商品：先铺一排暗的，再摆前排；同一种摆几件，偶尔被拿走一件
function rowOf(x, y, z, w, tall, ids, s) {
  const each = w / ids.length;
  ids.forEach((id, n) => {
    const [k, a, b, c] = GOODS[id],
      [ww, hh, fn] = FACING[k],
      m = Math.max(1, Math.floor((each + 1) / ww)),
      gap = (each - m * ww) / m,
      drop = Math.max(0, hh - tall);
    for (const back of [1, 0])
      for (let i = 0; i < m; i++) {
        if (!back && hash(i + n * 7, s) > 0.93) continue;
        const X = Math.round(x + n * each + i * (ww + gap) + gap / 2);
        inkL(X, y, z + back, ww, Math.min(tall - back, hh), (u, v) => {
          const col = X + u < x + w && fn(u, v >= hh - drop - 1 ? v + drop : v, a, b, c);
          return col && (back ? blend(col, '#4a4a88', 0.42) : col);
        });
      }
  });
}
// 层板前沿：白边、价签，隔一段一张黄色的特价
const lip = (x, y, z, w, s) =>
  inkL(x, y, z, w, 2, (u, v) => {
    const p = mod(u + s * 3, 9);
    return p > 1 && p < 6 ? (hash((u / 9) | 0, s) > 0.7 ? (v ? '#ffe060' : '#e85a4a') : v ? '#ffffff' : p === 3 ? '#6a7498' : '#ffffff') : v ? '#e4ecf8' : '#98a8c8';
  });

// 双面货架：顶上也摆满
function gondola(w, d, ids, top, sign) {
  const { white: W, sky: B } = TONE;
  crate(0, 0, 0, w, d, 31, W, {
    l: (u, v) => (v < 3 ? '#4a5a84' : '#7886b0'),
    // 端头：挂着一包包小东西
    r: (u, v) => {
      if (v < 3) return '#3a4870';
      const a = ((u - 1) / 4) | 0,
        k = ((v - 4) / 9) | 0,
        p = (u - 1) % 4,
        q = (v - 4) % 9;
      if (u < 1 || u > 11 || p === 3 || q > 7 || v < 4) return q === 8 ? '#e4ecf8' : '#9aa8cc';
      const c = ['#ff9a6a', '#6ac4a4', '#ffc860', '#7aa4f0', '#f08ab4', '#b48ae8'][(a * 2 + k) % 6];
      return q === 7 ? '#ffffff' : q > 3 ? c : q > 0 && p === 1 ? '#fff8e8' : tone3(c, 2);
    },
    t: () => W[3],
  });
  for (let k = 0; k < 3; k++) {
    const z = 4 + k * 9;
    rowOf(1, d, z + 1, w - 2, 7, ids.slice(k * 3, k * 3 + 3), k + w);
    lip(0, d, z - 1, w, k + w);
  }
  top();
  if (sign) {
    // 从天花板吊下来的牌子
    const c = pixText(sign, 11, '#ffffff'),
      [s, q] = at(w / 2, d / 2, 52),
      m = (c.width >> 1) + 3;
    bar(s - m + 2, q + 15, 1, 6, '#8a98bc');
    bar(s + m - 3, q + 15, 1, 6, '#8a98bc');
    bar(s - m, q - 1, m * 2, 17, '#ffffff');
    bar(s - m + 1, q, m * 2 - 2, 15, B[2]);
    bar(s - m + 1, q, m * 2 - 2, 2, B[3]);
    bar(s - m + 1, q + 13, m * 2 - 2, 2, '#ff7aa8');
    P.g.drawImage(c, s - (c.width >> 1), q - 1);
  }
}
const cupAt = (x, y, z, r) => keg(x, y, z, 6, 3, r, '#fffaf0', (e, v) => (v === 5 ? '#ffffff' : v > 1 && v < 4 ? (Math.abs(e) < 0.4 ? TONE.brass[4] : TONE.cream[5]) : 0));
// 冷柜：一整面发光的玻璃门
function cooler(w, h, doors, ids, open) {
  const { white: W, sky: B, orange: O, black: K } = TONE,
    top = h - 9,
    H = open ? O : B;
  crate(0, 0, 0, w, 14, h, W, {
    l: (u, v) => (v < 2 ? K[1] : v < 5 ? (u % 3 ? '#3c4870' : '#5a6894') : v >= top ? H[v > h - 4 ? 3 : 2] : open ? '#fff2d4' : '#cdeeff'),
    r: (u, v) => (v < 5 ? '#3a4668' : v >= top ? H[1] : u === 7 ? W[1] : v % 24 === 8 ? W[1] : W[2]),
    t: () => W[4],
  });
  const n = 5,
    gap = Math.floor((top - 6) / n);
  for (let k = 0; k < n; k++) {
    const z = 6 + k * gap;
    // 每层顶上一条灯
    inkL(1, 14, z + gap - 2, w - 2, 1, () => '#ffffff');
    rowOf(2, 14, z + 1, w - 4, gap - 3, ids.slice((k % 3) * 3, (k % 3) * 3 + 3), k * 7 + w);
    lip(1, 14, z - 1, w - 2, k + w);
  }
  // 灯箱：小图案一排
  inkL(0, 14, top - 1, w, 1, () => '#ffffff');
  for (let i = 3; i < w - 6; i += 9)
    inkL(i, 14, top + 2, 5, 5, (u, v) => {
      const p = open ? ['.xxx.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'] : ['..x..', 'x.x.x', '.xxx.', 'x.x.x', '..x..'];
      return p[4 - v][u] === 'x' ? '#ffffff' : 0;
    });
  if (!open)
    for (let i = 0; i < doors; i++) {
      const u = Math.round((i * w) / doors),
        ww = Math.round(w / doors);
      // 门框、把手、玻璃上斜着的反光
      inkL(u, 14, 5, 1, top - 6, () => '#5a6894');
      inkL(u + 1, 14, 5, 1, top - 6, () => '#b8c8e4');
      inkL(u + 2, 14, 26, 1, 16, () => '#ffffff');
      inkL(u + 3, 14, 26, 1, 16, () => '#6a78a0');
      inkL(u + 2, 14, 6, ww - 3, top - 8, (a, v) => {
        const p = a - v * 0.4 + 9;
        return p > 0 && p < 2.2 ? 'rgba(255,255,255,.5)' : p > 3.4 && p < 4.4 ? 'rgba(255,255,255,.32)' : 0;
      });
    }
  if (!open) inkL(w - 1, 14, 5, 1, top - 6, () => '#5a6894');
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
      const { steel: S, red: R, brass: Y, cream: C } = TONE;
      counter(27, 'red');
      // 不锈钢方锅：六个格子，汤是金色的
      const F = { 萝卜: ['#fff0cc', '#ffffff'], 蛋: ['#e8b478', '#ffe0ac'], 竹轮: ['#d89a58', '#fff0d0'], 魔芋: ['#7c7f92', '#a8acc0'], 福袋: ['#d88a3a', '#ffc070'], 海带: ['#2f5a48', '#5a9070'] },
        K = Object.values(F);
      crate(3, 2, 22, 21, 10, 6, S, {
        t: (a, b) => {
          a |= 0;
          b |= 0;
          if (a < 1 || b < 1 || a > 19 || b > 8 || a % 7 === 6 || b === 5) return S[4];
          const c = K[((a / 7) | 0) + (b > 5 ? 3 : 0)];
          return a % 7 === 3 ? '#c88434' : (a + b) % 2 ? c[0] : c[1];
        },
      });
      inkL(5, 12, 23, 5, 3, (u, v) => (v === 1 ? '#fff' : C[4])); // 贴着价签
      upright([0, 14, 1], 6, '关东煮', 9, '#fff4d0', 8);
      inkL(24, 14, 8, 2, 8, () => Y[3]);
      keg(26, 11, 22, 5, 2, R, C[5]);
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
      const { gun: G, sky: B, white: W, brass: Y, red: R } = TONE;
      counter(26);
      // 收银机：朝店员的大屏，朝你的小屏
      crate(13, 3, 22, 11, 8, 4, G, { t: (a, b) => (b > 4 && a > 1 && a < 9 && (a | 0) % 2 ? G[5] : G[3]) });
      crate(15, 5, 26, 8, 2, 9, G, { l: (u, v) => (u > 0 && u < 7 && v > 1 && v < 8 ? (v === 6 ? '#e8fff4' : v === 3 && u > 3 ? '#ffd86a' : '#48b8a0') : G[1]) });
      // 零钱盘、招财猫、募捐箱、刷卡机
      inkT(2, 8, 11, 13, 22, (a, b) => (a < 1 || b < 1 || a > 8 || b > 4 ? B[2] : Math.hypot(a - 3, b - 2.5) < 1 ? Y[4] : B[4]));
      crate(1, 2, 22, 5, 4, 6, W, { l: (u, v) => (v > 0 && v < 3 ? Y[(u % 2) + 2] : v === 4 ? R[3] : B[5]) });
      stamp(9, 4, 21, ['w..w...', 'wwww.k.', 'wowo.ww', 'wwww.ww', 'rryrrw.', 'wwwwww.', 'wyyyww.', 'wwwwww.'], { w: '#fff8ee', o: '#3a2038', k: '#ffc8c0', r: R[2], y: Y[4] });
      crate(23, 9, 22, 3, 4, 2, G, { t: (a, b) => (b < 1.5 ? '#7fe0c8' : G[4]) });
      inkL(3, 14, 6, 20, 12, (u, v) => (!u || !v || u === 19 || v === 11 ? B[4] : '#ffffff'));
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
      const { orange: O, gun: G, brass: Y, card: B, cream: C, red: R } = TONE;
      counter(27);
      crate(3, 3, 22, 21, 9, 2, G);
      // 保温柜：上层包子，下层炸鸡，顶上一排暖灯
      const inside = (u, v) => {
        if (v > 11) return '#fff6d0';
        if (v === 6) return B[1];
        if (v === 5 || v === 11) return '#ffe8a8';
        if (v < 5) {
          const p = u % 5,
            y = v;
          if (p > 0 && y < 3 + (p === 2 || p === 3 ? 1 : 0)) return y > 2 ? O[4] : (u * 7 + v * 3) % 5 < 2 ? O[1] : O[2];
          return '#ffd488';
        }
        const p = u % 5,
          y = v - 7;
        if (p > 0 && y < (p === 1 || p === 4 ? 2 : 3)) return y === 2 ? '#ffffff' : p > 3 ? C[3] : C[4];
        if (y === 3 && p === 2) return '#ff9ab0';
        return '#ffe0a0';
      };
      crate(4, 4, 24, 19, 7, 13, Y, { l: (u, v) => (u % 9 === 8 && v < 12 ? '#fffbe8' : inside(u, v)), r: (u, v) => (v === 6 ? B[1] : v > 11 ? '#ffe8a8' : v < 4 && u > 1 && u < 6 ? O[1] : '#e8b058') });
      crate(3, 3, 37, 21, 9, 3, O, { l: (u, v) => (v === 1 && u % 4 < 2 ? '#fff4d8' : O[2]) });
      // 海报：炸鸡
      inkL(3, 14, 6, 21, 12, (u, v) => {
        if (!u || !v || u === 20 || v === 11) return O[3];
        const d = Math.hypot((u - 6) / 1.25, v - 5.5);
        if (d < 3.4) return d < 1.6 ? O[3] : (u + v) % 3 ? O[2] : O[1];
        return v > 7 && u > 11 && u < 19 ? R[2] : v === 5 && u > 11 && u < 18 ? B[1] : v === 3 && u > 11 && u < 16 ? B[1] : C[5];
      });
    },
    stand: [13, 22, 3],
    tap: (i, then) =>
      then(() => {
        clerkGo(171);
        note(
          pick([
            '小克夹了一块炸鸡给你：“刚出锅的，趁热。”',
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
          for (let i = 0; i < 8; i++) cupAt(5 + i * 7, 4, 31, TONE.brass);
          for (let i = 0; i < 8; i++) cupAt(5 + i * 7, 9, 31, i % 3 ? TONE.red : TONE.sky);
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
          // 纸巾、洗衣液、保鲜盒，高高低低
          for (let i = 0; i < 8; i++) {
            const r = [TONE.sky, TONE.pink, TONE.brass, TONE.teal][i % 4];
            if (i % 3 === 1) keg(6 + i * 7, 6, 31, 7, 3, r, '#ffffff', (e, v) => (v === 6 ? '#ffffff' : v > 1 && v < 4 ? TONE.white[4] : 0));
            else crate(3 + i * 7, 3, 31, 5, 7, 3 + (i % 3), r, { l: (u, v) => (v === 1 && u > 0 && u < 4 ? '#ffffff' : r[3]) });
          }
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
      const { white: W, sky: B, black: K } = TONE;
      crate(0, 0, 0, 46, 17, 18, W, {
        l: (u, v) => {
          if (v < 3) return v ? '#3a4a74' : K[1];
          if (v > 13) return W[4];
          // 蓝底上一片片雪花
          const p = ((u - 2) % 9) - 3,
            q = v - 8;
          if (u > 1 && u < 44 && ((p === 0 && Math.abs(q) < 4) || (q === 0 && Math.abs(p) < 3) || (Math.abs(p) === Math.abs(q) && Math.abs(p) === 2))) return '#ffffff';
          return v > 11 ? B[4] : v < 5 ? B[2] : B[3];
        },
        r: (u, v) => (v < 3 ? '#2c3a5e' : v > 13 ? W[3] : B[2]),
        t: (a, b) => {
          // 从上面看进去：一格一格的冰淇淋，玻璃盖有斜斜的反光
          if (a < 2 || b < 2 || a > 43 || b > 14) return W[4];
          if (Math.abs(a - 22.5) < 1) return W[2];
          const i = (a / 5) | 0,
            j = (b / 4.4) | 0,
            p = a % 5,
            q = b % 4.4,
            c = [B[4], '#fff0c8', '#a85a60', '#a8d070', '#ffb850', '#ffc0d4', '#8a5a44'][(hash(i, j + 3) * 7) | 0];
          const base = p < 0.9 || q < 0.8 ? '#5a88b8' : p > 1.6 && p < 3.4 && q > 1.4 && q < 2.8 ? '#ffffff' : c;
          const sh = mod(a + b * 1.4, 22);
          return sh < 3 ? blend(base, '#ffffff', 0.35) : sh < 4.2 ? blend(base, '#ffffff', 0.65) : base;
        },
      });
      inkL(20, 17, 14, 6, 2, () => K[4]);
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
      const C = [TONE.red, TONE.sky, TONE.brass],
        { steel: S, black: K } = TONE;
      for (let k = 0; k < 3; k++) {
        const x = k * 14,
          R = C[k];
        crate(x, 0, 0, 13, 12, 17, R, {
          l: (u, v) => {
            // 投币旋钮、出口、价签
            const d = Math.hypot(u - 6, v - 11);
            if (d < 3) return Math.abs(v - 11) < 1 ? S[1] : S[4];
            if (d < 3.8) return S[2];
            if (v > 1 && v < 7 && u > 2 && u < 10) return v === 6 ? K[3] : v === 2 ? S[3] : K[0];
            if (u === 11 && v > 9 && v < 13) return '#fff';
            return R[3];
          },
        });
        // 透明罩里一颗颗双色扭蛋
        const balls = (s) => (u, v) => {
          const a = (u / 3) | 0,
            b = (v / 3) | 0,
            p = u % 3,
            q = v % 3,
            c = NEON[((hash(a + s * 5, b + k * 3) * 6) | 0) % 6];
          if (v > 13) return '#e4f4ff';
          if (u === 1) return '#ffffff';
          return q === 0 ? blend(c, '#2a1040', 0.75) : q === 1 ? c : p === 0 ? '#ffffff' : '#e0ecf8';
        };
        crate(x + 1, 1, 17, 11, 10, 17, TONE.white, { l: balls(1), r: balls(2) });
        crate(x, 0, 34, 13, 12, 4, R, { t: (a, b) => (Math.hypot(a - 6, b - 6) < 2.5 ? '#ffffff' : R[4]) });
        inkL(x + 2, 12, 35, 9, 2, (u, v) => (u % 2 ? '#ffffff' : R[3]));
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
      const { white: W, gun: G, teal: A } = TONE;
      crate(0, 0, 0, 20, 18, 20, W, {
        l: (u, v) => {
          if (v < 2) return G[1];
          const k = (v - 2) % 6;
          if (v < 14 && u > 0 && u < 19) return k === 5 ? W[1] : k === 3 && u > 6 && u < 13 ? G[2] : k === 4 ? W[5] : W[3];
          return v === 16 && u > 1 && u < 12 ? '#3f8fd8' : W[3];
        },
        r: (u, v) => (v > 8 && v < 13 && u > 3 && u < 14 ? (v === 9 ? W[1] : '#ffffff') : v < 2 ? G[1] : u > 12 && v % 2 && v > 13 ? W[1] : W[2]),
      });
      crate(0, 0, 20, 20, 13, 5, G, { l: () => G[2], t: (a, b) => (a > 3 && a < 16 && b > 3 && b < 9 ? G[4] : G[3]) });
      crate(2, 13, 20, 13, 4, 3, G, { t: (a, b) => (a > 1 && a < 8 ? (b > 1 && b < 3 ? A[5] : A[3]) : (a | 0) % 2 ? '#ffffff' : '#5fd090') });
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
      const { wood: W, steel: S, white: H, red: R, leaf: L } = TONE;
      for (const y of [2, 32, 61]) {
        crate(3, y, 0, 5, 3, 1, S);
        crate(4, y, 1, 3, 3, 21, S);
      }
      crate(0, 0, 21, 13, 66, 3, W, { t: across(grain(W, 4, 66, 8, 5)) });
      inkR(13, 66, 21, 66, 3, (u, v) => W[v === 2 ? 5 : v ? 3 : 1]);
      // 充电口、纸巾盒、七味粉、小盆栽、别人留下的空杯
      crate(2, 30, 24, 5, 6, 4, H, { t: (a, b) => (a > 1 && a < 4 && b > 1.5 && b < 4 ? '#8fa4c8' : '#ffffff') });
      const [s, q] = at(4, 33, 28);
      bar(s - 1, q - 2, 3, 2, '#ffffff');
      keg(9, 37, 24, 5, 2, R, TONE.brass[4], (e, v) => (v === 2 ? '#fff4d8' : 0));
      for (const y of [9, 52]) inkT(3, y, 7, y + 4, 24, (a, b) => (a < 1 || b < 1 ? S[2] : (a | 0) === 2 ? S[1] : H[5]));
      keg(5, 60, 24, 3, 3, TONE.cream, W[0]);
      stamp(5, 60, 26, ['..l..', '.lgl.', 'lgggd', '.gdg.', '..d..'], { l: L[4], g: L[3], d: L[1] });
      keg(9, 20, 24, 5, 3, H, W[1], (e, v) => (v === 2 ? '#3f8fd8' : 0));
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
      const { gun: G } = TONE;
      const rack = (y, z, s) =>
        inkL(0, y, z, 26, 10, (u, v) => {
          const n = (u / 6.5) | 0,
            p = Math.floor(u - n * 6.5);
          if (v === 9 || p > 5) return G[1];
          if (v === 0) return G[5]; // 挡条
          const [, a, b, c] = GOODS[RACKS.mags.row[(n + s) % 6]];
          if (v === 8) return p < 5 ? b : a;
          if (v === 7) return p > 0 && p < 5 ? '#ffffff' : a;
          if (v > 1 && v < 6 && p > 0 && p < 5) return v === 5 && (p === 1 || p === 4) ? a : v === 3 && (p === 2 || p === 3) ? '#3a2038' : v < 3 ? b : c;
          return p === 0 ? blend(a, '#ffffff', 0.7) : a;
        });
      crate(0, 0, 0, 26, 4, 25, G);
      crate(0, 0, 0, 26, 7, 16, G);
      crate(0, 0, 0, 26, 10, 7, G);
      rack(4, 15, 0);
      rack(7, 7, 2);
      rack(10, 0, 4);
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
      const { red: R, brass: Y, leaf: L } = TONE;
      crate(0, 0, 0, 22, 16, 8, R, { l: (u, v) => (v > 1 && v < 6 && u > 2 && u < 19 ? (v === 5 || v === 2 ? Y[5] : u % 3 ? R[1] : Y[5]) : R[3]), t: () => Y[4] });
      for (const [n, z, o] of [
        [4, 8, 0],
        [3, 14, 2.6],
        [2, 20, 5.2],
      ])
        for (let y = 0; y < Math.min(3, n); y++)
          for (let x = 0; x < n; x++) cupAt(3 + o + x * 5.2, 3 + o * 0.7 + y * 4.6, z, [TONE.red, TONE.sky, TONE.brass][(x + y + z) % 3]);
      if (xmas()) {
        // 圣诞期间塔尖是一棵小树
        const [s, q] = at(11, 8, 26);
        for (let i = 0; i < 15; i++) {
          const w = Math.round(1 + (i % 5) + (i / 5) * 1.4);
          for (let x = -w; x < w; x++) dot1(s + x, q - 17 + i, L[i % 5 === 4 ? 1 : x < -w / 3 ? 3 : x > w / 2 ? 1 : 2]);
          if (i % 3 === 1) dot1(s - w + 1 + ((i * 5) % (w * 2 - 1)), q - 17 + i, FAIRY[i % 5]);
        }
        bar(s - 1, q - 20, 3, 3, '#ffd84f');
        bar(s, q - 21, 1, 5, '#fff4b0');
      } else {
        // 平时插着一块手写的牌子
        const [s, q] = at(11, 8, 26);
        bar(s, q - 8, 1, 8, TONE.wood[1]);
        bar(s - 9, q - 18, 20, 11, '#fff8e0');
        bar(s - 9, q - 18, 20, 1, R[3]);
        bar(s - 9, q - 8, 20, 1, R[3]);
        glyphs('100', 1, (a, b, w, h) => bar(s - 8 + a, q - 15 + b, w, h, R[2]));
        // 円
        bar(s + 5, q - 15, 4, 1, R[2]);
        bar(s + 5, q - 15, 1, 5, R[2]);
        bar(s + 8, q - 15, 1, 5, R[2]);
        bar(s + 5, q - 13, 4, 1, R[2]);
      }
    },
    stand: [-7, 8, 0],
    tap: (i, then) =>
      then(() => {
        shop.basket.push(pick(['shoyu', 'seafood', 'curry', 'spicy']));
        clack(0, 0.3);
        note(pick(['小心翼翼地从塔上抽了一杯，没倒', '抽走一杯。小克在那边松了口气']));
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
      const { gun: G, wood: W } = TONE;
      crate(0, 0, 0, 12, 8, 9, G, { l: (u, v) => (u % 3 === 1 && v > 1 && v < 7 ? G[1] : G[3]), t: (a, b) => (a < 1 || b < 1 ? G[4] : G[0]) });
      for (const [x, y, r] of [
        [3, 3, TONE.sky],
        [6, 5, TONE.red],
        [9, 3, TONE.blue],
        [9, 6, TONE.white],
      ]) {
        const [s, q] = at(x, y, 8);
        bar(s, q - 10, 3, 10, r[3]);
        bar(s, q - 10, 1, 10, r[5]);
        bar(s + 2, q - 9, 1, 9, r[1]);
        bar(s + 1, q - 14, 1, 4, W[3]);
        bar(s + 2, q - 15, 2, 1, W[4]);
        dot1(s + 3, q - 14, W[2]);
      }
    },
    stand: [-8, 2, 0],
    tap: (i, then) =>
      then(() =>
        note(pick(['一把透明伞上贴着字条：别拿错，拜托', '你的伞和别人的一模一样', '有把红伞，已经在这儿三年了'])),
      ),
  },
};
// 柜台：白色台面，下面一整块色板，粉色细线
function counter(w, tone = 'sky') {
  const C = TONE[tone],
    W = TONE.white;
  crate(0, 0, 0, w, 14, 20, C, {
    l: (u, v) => (v < 3 ? '#2c3a64' : v === 4 ? '#ff8ab0' : v === 3 ? '#ffffff' : v > 17 ? C[4] : u % 9 === 0 ? C[2] : C[3]),
    r: (u, v) => (v < 3 ? '#222e52' : v === 4 ? '#d86a94' : C[2]),
  });
  crate(0, 0, 20, w, 14, 2, W, { t: (a, b) => (noise(a / 6, b / 3) > 0.7 ? W[3] : W[4]) });
  inkL(0, 14, 20, w, 2, (u, v) => (v ? '#ffffff' : W[2]));
}
function stool() {
  return {
    n: '高脚凳',
    w: 9,
    d: 9,
    h: 14,
    draw() {
      const { steel: S, sky: B } = TONE;
      keg(4.5, 4.5, 0, 1, 5, S, S[3]);
      keg(4.5, 4.5, 1, 11, 1, S);
      inkL(2, 7, 4, 5, 1, () => S[4]);
      keg(4.5, 4.5, 11, 3, 6, B, (e, f) => (Math.hypot(e, f) < 0.25 ? B[5] : B[3]), (e, v) => (v === 0 ? S[4] : 0));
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

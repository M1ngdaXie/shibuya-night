// 基地里的家具。写法和小屋的 ITEMS 一样，多两样：live 画会动的部分，tap 点了做什么
// 在物体朝左下的面上点一颗灯
const led = (g, i, ox, oy, x, y, z, c, w = 1, h = 1) => {
  const X = i.x + x,
    Y = i.y + y;
  g.fillStyle = c;
  g.fillRect(X - Y + ox, Math.floor((X + Y) / 2) + oy - z - h, w, h);
};
const crtC = canvas(13, 10),
  arcC = canvas(12, 11);

function paintRack(n) {
  const { black: K, gun: G } = TONE;
  crate(0, 0, 0, 18, 20, 71, K, {
    // 正面一格一格的机器：有的是硬盘架，有的是交换机
    l: (u, v) => {
      if (u < 1 || u > 16 || v < 3 || v > 68) return K[3];
      const k = ((v - 4) / 6.5) | 0,
        q = Math.floor(v - 4 - k * 6.5);
      if (q > 4 || q < 0) return K[0];
      if (q === 4) return G[4];
      if (k % 4 === n) return q > 0 && q < 4 && u % 3 !== 1 ? (q === 3 ? G[4] : G[2]) : G[1];
      return u < 8 && q > 0 && q < 3 ? (u % 2 ? K[0] : G[1]) : q ? G[2] : G[1];
    },
    // 侧面是冲孔板
    r: (u, v) => (u > 2 && u < 17 && v > 5 && v < 66 ? (u % 3 === 0 && v % 3 === 0 ? K[0] : v % 22 === 0 ? K[1] : K[2]) : K[1]),
    t: (a, b) => (Math.hypot(a - 9, b - 10) < 5 ? ((a | 0) % 2 ? K[0] : K[2]) : K[3]),
  });
}
function rackLights(g, i, ox, oy, s) {
  const t = base.t;
  for (let k = 0; k < 10; k++) {
    const z = ((4 + k * 6.5) | 0) + 1;
    for (let a = 0; a < 4; a++) {
      const v = hash(a + s * 7 + k * 13, Math.floor(t * (3 + hash(a, k + s) * 9)));
      led(
        g,
        i,
        ox,
        oy,
        10 + a * 1.7,
        20,
        z + (a & 1),
        v > 0.45 ? ['#4dffb8', '#3fe0ff', '#ffd23f', '#4dffb8'][(a + k) & 3] : '#1c3038',
      );
    }
  }
}

// 机柜边上的一条状态灯，有光点往上爬
function rackBar(g, i, ox, oy) {
  for (let v = 4; v < 68; v++) {
    const k = mod(v / 64 - base.t * 0.35 + i.x, 1);
    led(g, i, ox, oy, 0, 20, v, k > 0.85 ? '#c8fff0' : '#1f7a8a');
  }
}

// ---------- 桌上和茶几上的黑色屏幕 ----------
const wideC = canvas(40, 17),
  bookC = canvas(15, 9);
const rainbow = (k) => `hsl(${Math.round(mod(k, 1) * 150 + 175)},90%,64%)`; // 只在青、蓝、紫、粉之间走
// 屏幕会再叠一层光，颜色要取得浓一点才不会发白
const SYNTAX = ['#e03c8c', '#2aa8d8', '#d89428', '#46b060', '#8078c0', '#6a64a8', '#4e4a80'];
// 一行代码：缩进加几个不同颜色的词
function codeLine(f, n, x, y, w) {
  let u = x + ((hash(n, 7) * 3) | 0) * 2;
  if (hash(n, 8) < 0.14) return;
  for (let k = 0; k < 4 && u < x + w - 1; k++) {
    const l = Math.min(x + w - u, 1 + ((hash(n, k + 11) * 6) | 0));
    f(SYNTAX[(hash(n, k + 21) * 7) | 0], u, y, l, 1);
    u += l + 1;
  }
}
// 带鱼屏：左边文件树，中间代码，右边终端和一小格监控
function paintWide(t) {
  const f = put(wideC),
    n = Math.floor(t * (base.hack ? 7 : 1.2));
  f('#0d0b1a', 0, 0, 40, 17);
  f('#1a1730', 0, 0, 40, 2);
  for (const [x, c] of [[1, '#ff6a6a'], [3, '#ffc85a'], [5, '#5fe08a']]) f(c, x, 0, 1, 1);
  f('#2c2850', 9, 0, 9, 2);
  f('#141126', 0, 2, 7, 15);
  for (let y = 4; y < 16; y += 3) f(y === 7 ? '#2aa8d8' : '#4e4a80', 1 + (hash(y, 3) > 0.5 ? 1 : 0), y, 2 + ((hash(y, 4) * 3) | 0), 1);
  for (let y = 0; y < 5; y++) {
    f('#3a3660', 8, 3 + y * 3, 1, 1);
    codeLine(f, n + y, 10, 3 + y * 3, 15);
  }
  if (t % 1 < 0.5) f('#fff', 10 + (Math.floor(t * 9) % 12), 15, 1, 1);
  f('#2c2850', 26, 2, 1, 15);
  for (let y = 0; y < 4; y++) f(y === 3 ? '#5fe090' : '#2a8a58', 28, 10 + y * 2, 2 + ((hash(n + y, 31) * 9) | 0), 1);
  // 右上角：小花在一格监控里走
  f('#241c44', 28, 3, 11, 5);
  const x = 28 + Math.abs(mod(t * 2, 16) - 8);
  f('#fff4e4', x, 6, 3, 1);
  f('#f0a04b', x + 2, 5, 1, 1);
}
// 笔记本：代码、终端、桌面轮着来
function paintBook(t) {
  const f = put(bookC),
    k = Math.floor(t / 7) % 3;
  if (k === 0) {
    f('#0d0b1a', 0, 0, 15, 9);
    f('#241f42', 0, 0, 15, 1);
    for (let y = 0; y < 3; y++) codeLine(f, Math.floor(t * 0.8) + y + 40, 1, 2 + y * 3, 13);
  } else if (k === 1) {
    f('#06140e', 0, 0, 15, 9);
    for (let y = 0; y < 3; y++) f(y === 2 ? '#7fe8a0' : '#2a9a5a', 1, 1 + y * 3, 2 + ((hash(Math.floor(t * 2) + y, 41) * 10) | 0), 1);
    if (t % 0.8 < 0.4) f('#fff', 12, 7, 1, 1);
  } else {
    for (let y = 0; y < 9; y++) f(['#2a1a5a', '#40206e', '#6a2a80', '#a03a88', '#d85a88', '#ff8a7a', '#ffb870', '#3a1a50', '#2a1440'][y], 0, y, 15, 1);
    f('#ffe89a', 6, 4, 4, 3);
    for (let x = 0; x < 15; x += 2) f('#1a1038', x, 7 - (hash(x, 3) > 0.6 ? 1 : 0), 1, 1);
    for (let x = 4; x < 11; x += 2) f('#e8e4ff', x, 8, 1, 1);
  }
  f('#08070f', 7, 0, 1, 1);
}

const HIDE_ITEMS = {
  console: {
    n: '控制台',
    w: 106,
    d: 22,
    h: 26,
    x: 40,
    y: 3,
    draw() {
      const { gun: G, black: K, cream: C, pink: V, teal: A } = TONE;
      // 两头的铁皮抽屉柜
      for (const x of [1, 88])
        crate(x, 1, 0, 17, 19, 20, G, {
          l: (u, v) => {
            const k = (v - 1) % 6;
            if (v < 1 || k === 5 || u < 1 || u > 15) return G[1];
            if (k === 4) return G[4];
            if (k === 2 && u > 5 && u < 11) return G[5];
            return k === 0 ? G[2] : G[3];
          },
        });
      // 三台黑色主机，玻璃侧板；风扇的光在 glow 里转
      for (const x of [22, 35, 66]) {
        crate(x, 2, 1, 11, 17, 17, K, {
          l: (u, v) => {
            if (u < 1 || u > 9 || v < 1 || v > 15) return K[3];
            const d = Math.hypot(u - 5, ((v - 1) % 5) - 2);
            return d < 1 ? K[4] : d < 2.6 ? K[0] : K[1];
          },
        });
        for (const [a, b] of [[1, 17], [8, 17]]) crate(x + a, b, 0, 2, 2, 1, K);
      }
      // 垂下来的线束
      for (let n = 0; n < 9; n++)
        for (let i = 0; i < 15; i++)
          inkL(48 + n * 2 + Math.round(Math.sin(i * 0.4 + n * 1.3) * 1.4), 10, 4 + i, 1, 1, () => [K[1], A[1], K[3], V[1]][n % 4]);
      // 黑色桌面，前沿有一条亮边
      crate(0, 0, 20, 106, 22, 3, K, {
        t: (a, b) => (a < 1 || b < 1 ? K[1] : noise(a / 9, b * 1.3) > 0.66 ? K[3] : K[2]),
      });
      inkL(0, 22, 20, 106, 3, (u, v) => K[v === 2 ? 5 : v ? 3 : 1]);
      // 超大鼠标垫，上面有线路图
      inkT(33, 9, 84, 21, 23, (a, b) => {
        a |= 0;
        b |= 0;
        if (a < 1 || b < 1 || a > 49 || b > 10) return A[2];
        return (b === 3 && a > 30 && a < 46) || (a === 30 && b > 2 && b < 8) || (b === 8 && a > 4 && a < 30) ? V[1] : '#17152a';
      });
      // 带鱼屏：黑边框、底座
      crate(48, 4, 23, 12, 7, 1, K);
      crate(52, 5, 24, 4, 2, 4, G);
      crate(33, 2, 27, 42, 3, 20, K, { l: () => K[0] });
      // 机械键盘：每个键都有点颜色
      crate(38, 12, 23, 25, 7, 1, K, {
        t: (a, b) => {
          a |= 0;
          b |= 0;
          if (a < 1 || b < 1 || a > 23 || b > 5) return K[4];
          if (b === 5 && a > 6 && a < 16) return C[3];
          return a % 2 ? (b % 2 ? [V[3], A[3], K[5], K[4]][(a * 3 + b) % 4] : K[1]) : K[0];
        },
      });
      crate(66, 13, 23, 3, 5, 2, K, { t: (a, b) => (b < 2 && a > 1 && a < 2 ? A[4] : K[4]) });
      // 分体的小键盘
      crate(72, 12, 23, 10, 7, 1, C, { t: (a, b) => ((a | 0) % 2 && (b | 0) % 2 ? ((a + b) | 0) % 5 ? C[5] : V[3] : C[2]) });
      // 调音台
      crate(85, 6, 23, 19, 14, 4, G, {
        t: (a, b) => {
          a |= 0;
          b |= 0;
          const k = (a - 1) % 3;
          if (a < 1 || a > 17) return G[2];
          if (k === 1 && b > 1 && b < 8) return b === 2 + ((hash(a, 121) * 5) | 0) ? '#ffd86a' : G[0];
          if (k === 1 && (b === 9 || b === 11)) return [V[3], A[4], '#ffb050'][(a / 3) % 3 | 0];
          return G[2];
        },
      });
      // 老终端：也是黑壳，绿色荧光屏
      crate(3, 3, 23, 19, 14, 16, K, {
        l: (u, v) => (u > 1 && u < 17 && v > 2 && v < 14 ? '#050a08' : v === 1 && u > 12 && u < 16 ? '#5dff9a' : K[2]),
        t: (a, b) => (a > 3 && a < 15 && b > 2 && b < 9 && (b | 0) % 2 ? K[0] : K[3]),
      });
      for (const q of gadgetsOn('console')) q.paint?.();
      // 咖啡、能量饮料
      keg(34, 17, 23, 5, 3, V, TONE.wood[0], (e, v) => (v === 2 ? C[4] : 0));
      keg(24, 20, 23, 7, 2, TONE.leaf, TONE.steel[4], (e, v) => (v === 4 ? C[5] : 0));
      keg(28, 20, 23, 7, 2, TONE.leaf, TONE.steel[4], (e, v) => (v === 4 ? C[5] : 0));
    },
    live(g, i, ox, oy) {
      const c = put(crtC),
        t = base.t;
      c('#04180e', 0, 0, 13, 10);
      const n = Math.floor(t * (base.hack ? 9 : 2));
      for (let y = 0; y < 5; y++) c(y === 4 ? '#c8ffd8' : '#4fe88a', 1, 1 + y * 2, 2 + ((hash(y + n, 5) * 9) | 0), 1);
      if (t % 0.8 < 0.4) c('#c8ffd8', 1, 9, 2, 1);
      paintWide(t);
      blitFace(g, crtC.canvas, 'l', i.x + 6, i.y + 17, 26, ox, oy);
      blitFace(g, wideC.canvas, 'l', i.x + 34, i.y + 5, 28, ox, oy);
      for (let k = 0; k < 7; k++)
        led(g, i, ox, oy, 87 + k * 2.4, 20, 24, k / 7 < 0.3 + noise(t * 6, 4) * 0.8 ? (k > 4 ? '#ff5a4a' : '#4dffb8') : '#24303a');
      // 咖啡的热气
      for (let k = 0; k < 4; k++) {
        const u = (t * 0.5 + k / 4) % 1;
        g.globalAlpha = 0.35 * (1 - u);
        g.fillStyle = '#fff';
        g.fillRect(Math.round(i.x + 17 - i.y + Math.sin(u * 6 + k) * 2) + ox, Math.round((i.x + 51 + i.y) / 2 - 30 - u * 11) + oy, 1, 2);
      }
      g.globalAlpha = 1;
    },
    // 自己发光的部分：屏幕、桌沿灯带、主机里的风扇
    glow(g, i, ox, oy) {
      const t = base.t;
      blitFace(g, crtC.canvas, 'l', i.x + 6, i.y + 17, 26, ox, oy);
      blitFace(g, wideC.canvas, 'l', i.x + 34, i.y + 5, 28, ox, oy);
      for (let x = 0; x < 106; x++) led(g, i, ox, oy, x, 22, 19, rainbow(t * 0.06 + x / 150));
      for (const [n, x] of [22, 35, 66].entries())
        for (let k = 0; k < 3; k++)
          for (let a = 0; a < 6; a++) {
            const r = t * 5 + (a / 6) * 6.28 + n;
            led(g, i, ox, oy, x + 5 + Math.round(Math.cos(r) * 2.2), 19, 4 + k * 5 + Math.round(Math.sin(r) * 1.7), rainbow(t * 0.06 + (x + k * 9) / 150));
          }
    },
    spots: { cat: [79, 6, 23] },
    tap: () => sitConsole(),
  },
  seat: {
    n: '椅子',
    w: 14,
    d: 13,
    h: 10,
    x: 84,
    y: 31,
    draw() {
      const { black: K, pink: V, gun: G } = TONE;
      for (const [a, b, w, d] of [
        [0, 6, 15, 2],
        [6, 0, 2, 13],
      ])
        crate(a, b, 0, w, d, 1, G);
      crate(6, 5, 1, 3, 3, 6, G);
      crate(0, 0, 7, 14, 13, 4, K, {
        t: (a, b) => (a < 1.4 || a > 11.6 ? V[3] : b < 1 ? K[2] : (b | 0) % 4 === 3 ? K[1] : a > 5 && a < 9 ? V[2] : K[3]),
      });
    },
    top: 11,
    tap: () => sitConsole(),
  },
  rack1: {
    n: '服务器',
    w: 18,
    d: 20,
    h: 71,
    x: 148,
    y: 2,
    draw: () => paintRack(1),
    live: (g, i, ox, oy) => rackLights(g, i, ox, oy, 1),
    glow: (g, i, ox, oy) => (rackLights(g, i, ox, oy, 1), rackBar(g, i, ox, oy)),
    stand: [9, 27, 3],
    tap: (i, then) =>
      then(() => note(pick(['机柜嗡嗡响，热风吹在脸上', '这台存着小花的八千张照片', '标签写着：别拔这根线']))),
  },
  rack2: {
    n: '服务器',
    w: 18,
    d: 20,
    h: 71,
    x: 167,
    y: 2,
    draw() {
      const { pink: V } = TONE;
      paintRack(2);
      // 小花的软垫，机柜顶上最暖和
      crate(2, 4, 71, 14, 13, 2, V, { t: (a, b) => (Math.hypot(a - 7, b - 6.5) < 4 ? V[3] : V[4]) });
    },
    live: (g, i, ox, oy) => rackLights(g, i, ox, oy, 2),
    glow: (g, i, ox, oy) => (rackLights(g, i, ox, oy, 2), rackBar(g, i, ox, oy)),
    spots: { cat: [9, 11, 73] },
    stand: [6, 27, 3],
    tap: (i, then) =>
      then(() =>
        cat.on === i ? note('小花：这里是我的机房') : (note('机柜顶上铺着小花的垫子'), here(cat) && catGo('rack2')),
      ),
  },
  cot: {
    n: '行军床',
    w: 26,
    d: 54,
    h: 12,
    x: 3,
    y: 42,
    draw() {
      const { gun: G, sage: S, orange: O, cream: C, blue: B, black: K } = TONE;
      for (const [x, y] of [
        [1, 2],
        [22, 2],
        [1, 50],
        [22, 26],
        [22, 50],
      ])
        crate(x, y, 0, 2, 2, 7, G);
      crate(0, 0, 7, 26, 54, 2, S);
      // 羽绒睡袋：一格一格鼓起来，拉链开了一半
      const puffy = (b) => (u, v) => O[v === 3 ? b + 1 : u % 6 === 5 ? b - 2 : v ? b : b - 1];
      inkL(2, 52, 9, 22, 4, puffy(3));
      inkR(24, 52, 9, 38, 4, puffy(2));
      inkT(2, 14, 24, 52, 13, (a, b) => {
        const k = b % 6;
        if (b < 6 && a > 9) return b > 5 ? C[2] : (a + b) % 4 < 1 ? C[3] : C[4]; // 翻开的内衬
        if (a > 10 && a < 11.4) return C[3];
        return O[k < 1 ? 0 : k < 2 ? 1 : k > 4.4 ? 3 : a > 20 ? 3 : 2];
      });
      inkL(4, 12, 9, 18, 4, (u, v) => C[v === 3 ? 5 : v ? 3 : 2]);
      inkR(22, 12, 9, 10, 4, (u, v) => C[v === 3 ? 4 : v ? 2 : 1]);
      inkT(4, 2, 22, 12, 13, (a, b) => C[Math.hypot((a - 8) / 6, (b - 5) / 3) < 0.8 ? 3 : a > 16.7 || b > 8.7 ? 5 : 4]);
      // 枕边一台黑色手机和一本翻开的书
      crate(17, 5, 13, 4, 6, 1, K, { t: (a, b) => (a < 1 || b < 1 ? K[3] : B[3]) });
      inkT(5, 3, 13, 9, 14, (a, b) => ((a | 0) === 4 ? C[1] : (b | 0) % 2 ? C[2] : C[5]));
    },
    spots: { cat: [13, 34, 13] },
    top: 13,
    stand: [32, 34, 2],
    tap: (i) =>
      goTo(i.x + 32, i.y + 34, () => {
        sit(i, 'rest', 0);
        me.x = i.x + 20;
        note(pick(['在行军床上坐一会儿，听机柜嗡嗡响', '下一班列车还有几分钟', '通宵写代码的人都睡过这张床']));
      }),
  },
  vend: {
    n: '自动贩卖机',
    w: 20,
    d: 22,
    h: 50,
    x: 1,
    y: 100,
    draw() {
      const { red: R, steel: S, ink: K } = TONE,
        C = ['#e8405a', '#3f8ae0', '#3fc060', '#ffb03f', '#a46bff', '#7a4a3a', '#ff7ab0', '#3fd0d0'];
      crate(0, 0, 0, 20, 22, 50, R, {
        l: (u, v) => {
          // 侧面印着一只猫爪
          const p = ['.x.x.x.', '.x.x.x.', '.......', '..xxx..', '.xxxxx.', '.xxxxx.'][32 - v]?.[u - 7];
          return p === 'x' ? R[5] : v < 4 ? R[1] : u % 6 === 0 ? R[2] : R[3];
        },
        t: () => R[4],
      });
      inkR(20, 22, 0, 22, 50, (u, v) => {
        if (u < 1 || u > 20) return R[u ? 1 : 4];
        if (v > 41 && v < 49) return '#fff4e8'; // 灯箱
        if (v > 17 && v < 42) {
          // 三排饮料：瓶身有高光，下面是价签
          const r = ((v - 18) / 8) | 0,
            k = (v - 18) % 8,
            n = ((u - 2) / 3) | 0,
            a = (u - 2) % 3,
            c = C[(n + r * 3) % 8];
          if (u < 2 || u > 19) return '#a8c0d4';
          if (k === 0) return '#7f98b4';
          if (k === 1) return a < 2 ? '#ffffff' : '#c8dcea';
          if (a === 2 || k === 7) return '#eefaff';
          return k === 6 ? '#d8dcec' : k === 4 ? '#ffffff' : a ? blend(c, '#2a1040', 0.72) : c;
        }
        if (v > 11 && v < 16) return u < 14 ? (v === 14 ? '#fff' : '#ffd8c8') : u > 15 && u < 19 ? (v === 13 ? '#5dffb0' : K[1]) : R[2];
        if (v > 2 && v < 10 && u > 2 && u < 16) return v > 7 ? K[2] : v === 3 ? K[3] : K[0];
        if (u > 16 && u < 20 && v > 5 && v < 10) return v % 2 ? S[3] : S[1];
        return v < 2 ? K[1] : R[2];
      });
      const front = { x0: 0, x1: 20, y0: 0, y1: 22 };
      glyphs('HOT', 1, (a, b, w, h) => face(front, 'r', 5 + a, 48 - b - h, w, h, '#d8304a'));
    },
    spots: { cat: [10, 11, 50] },
    stand: [28, 11, 2],
    tap: (i, then) =>
      then(() => {
        clack(0, 0.4);
        rumble(0.25, 300, 0.9, 0.01, 'lowpass', 0.5);
        note(
          pick([
            '咣当。滚出来一罐热咖啡',
            '咣当。滚出来一罐哈密瓜苏打',
            '咣当。滚出来……一罐猫粮？',
            '咣当。滚出来一罐玉米浓汤，还是热的',
          ]),
        );
        emote('heart', me);
      }),
  },
  cipher: {
    n: '加密机',
    w: 40,
    d: 20,
    h: 34,
    x: 120,
    y: 52,
    draw() {
      const { wood: W, walnut: N, brass: Y, gun: G, cream: C, ink: K, leaf: L } = TONE;
      for (const [x, y] of [
        [1, 1],
        [36, 1],
        [1, 16],
        [36, 16],
      ])
        crate(x, y, 0, 3, 3, 16, G);
      crate(2, 3, 4, 36, 14, 1, G);
      crate(5, 5, 5, 12, 9, 7, TONE.card, { l: (u, v) => (u > 3 && u < 8 && v > 2 && v < 5 ? TONE.card[1] : TONE.card[3]) });
      crate(21, 5, 5, 12, 9, 5, G);
      crate(0, 0, 16, 40, 20, 2, N, { t: grain(N, 4, 40, 6, 5) });
      // 机身：木盒里嵌着黑面板，转子、灯板、圆键
      crate(8, 3, 18, 25, 14, 6, W, {
        l: grain(W, 3, 25, 2, 4),
        r: grain(W, 2, 14, 3, 4),
        t: (a, b) => {
          a |= 0;
          b |= 0;
          if (a < 1 || a > 23 || b > 12) return W[4];
          if (b > 5) {
            const r = (b - 6) >> 1,
              k = (a + r) % 3;
            return (b - 6) % 2 === 0 && k < 2 ? (k ? C[3] : C[5]) : K[0];
          }
          return K[1];
        },
      });
      crate(8, 3, 24, 25, 5, 5, G, { l: () => K[0] });
      for (let k = 0; k < 4; k++) {
        crate(11 + k * 5, 4, 29, 3, 3, 4, Y, { l: (u, v) => (v % 2 ? Y[1] : Y[4]) });
      }
      for (const q of gadgetsOn('cipher')) q.paint?.();
      // 密码本和一卷纸带
      inkT(34, 6, 39, 15, 18, (a, b) => (a < 1 || b < 1 ? L[0] : b > 2 && b < 5 && a > 1 ? Y[4] : L[1]));
      inkL(34, 15, 18, 5, 1, () => C[4]);
      inkL(3, 20, 4, 4, 12, (u, v) => (v < 5 && u === 3 ? 0 : v % 2 ? (u % 2 ? K[4] : C[4]) : C[4]));
    },
    live(g, i, ox, oy) {
      // 灯板上的字母轮流亮
      const t = base.t,
        n = Math.floor(t * 2.5);
      for (let k = 0; k < 7; k++)
        led(g, i, ox, oy, 11 + k * 3, 8, 25, k === ((hash(n, 9) * 7) | 0) ? '#ffe27a' : '#5a5030', 2, 2);
    },
    spots: { cat: [20, 12, 24] },
    stand: [20, 27, 3],
    tap: (i, then) => then(() => openCipher()),
  },
  arcade: {
    n: '街机',
    w: 18,
    d: 20,
    h: 50,
    x: 166,
    y: 66,
    draw() {
      const { violet: V, pink: R, black: K, brass: Y } = TONE;
      const art = (z0) => (u, v) => {
        // 侧板：夕阳和格子
        const z = v + z0;
        if (u < 1 || u > 18) return V[1];
        const d = Math.hypot(u - 10, z - 26);
        if (z > 21 && z < 36 && d < 8) return z % 3 ? (z > 29 ? '#ffd86a' : z > 25 ? '#ff9a5a' : R[3]) : V[1];
        if (z < 20) return (z === 19 || z === 15 || z === 9 || (u + z) % 6 === 0) ? '#5fd8e8' : '#2a1858';
        return z > 42 ? V[2] : V[1];
      };
      crate(0, 0, 0, 18, 20, 20, V, { r: art(0), l: (u, v) => (v < 2 ? K[1] : V[2]) });
      crate(0, 0, 20, 18, 12, 30, V, { l: () => K[1], r: art(20) });
      inkL(1, 12, 42, 16, 7, (u, v) => (v === 6 ? R[5] : v ? R[3] : R[1]));
      glyphs('HANA', 1, (u, v, w, h) => sideL(2 + u, 12, 0, 48 - v - 1, w, h, '#fff'));
      sideL(2, 12, 0, 27, 14, 14, '#0c0a18');
      // 操作台：摇杆、六个按钮
      crate(0, 11, 20, 18, 9, 2, K, { l: () => R[3], r: () => R[1] });
      inkL(0, 20, 21, 18, 1, () => R[5]);
      crate(4, 14, 22, 2, 2, 3, K);
      keg(5, 15, 25, 3, 2, TONE.red);
      for (const [x, y, c] of [
        [9, 13, '#ffd23f'],
        [12, 13, '#4dffb8'],
        [15, 13, '#3fe0ff'],
        [9, 16, '#ff6a8a'],
        [12, 16, '#a88aff'],
        [15, 16, '#fff'],
      ])
        flat(x, y, x + 2, y + 2, 22, c);
      for (const x of [3, 10]) {
        inkL(x, 20, 7, 5, 8, (u, v) => (u === 0 || u === 4 || !v || v === 7 ? K[4] : K[0]));
        sideL(x + 2, 20, 0, 10, 1, 3, Y[4]);
        sideL(x + 1, 20, 0, 13, 3, 1, '#ff5a6a');
      }
    },
    live(g, i, ox, oy) {
      const c = put(arcC),
        t = base.t;
      c('#0c0a20', 0, 0, 12, 11);
      if (t % 6 < 1.5) {
        if (t % 0.6 < 0.4) glyphs('1UP', 1, (u, v, w, h) => c('#ffd23f', u + 1, v + 3, w, h));
      } else {
        for (let k = 0; k < 6; k++)
          c(k & 1 ? '#4dffb8' : '#ff6ab0', 1 + (k % 3) * 3 + (Math.floor(t * 2) & 1), 1 + ((k / 3) | 0) * 3, 2, 2);
        const x = 5 + Math.round(Math.sin(t * 1.7) * 4);
        c('#fff', x, 9, 3, 1);
        c('#ffe27a', x + 1, 8 - (Math.floor(t * 14) % 8), 1, 2);
      }
      blitFace(g, arcC.canvas, 'l', i.x + 3, i.y + 12, 28, ox, oy);
    },
    spots: { cat: [9, 6, 50] },
    stand: [9, 27, 3],
    tap: (i, then) =>
      then(() => {
        if (base.coin > base.t) return launchGame('hw');
        base.coin = base.t + 8;
        beep(988, 0.08, 0.06);
        setTimeout(() => beep(1319, 0.3, 0.06), 90);
        note('投了一枚硬币。再点一下就开始：首都高夜奔');
      }),
  },
  reel: {
    n: '线轴茶几',
    w: 24,
    d: 24,
    h: 13,
    x: 58,
    y: 80,
    draw() {
      const { card: B, gun: G, cream: C, black: K, red: R } = TONE;
      // 电缆轴：木头圆盘，中间绕着粗电缆
      keg(12, 12, 0, 2, 17, B, B[3]);
      keg(12, 12, 2, 7, 11, G, G[1], (e, v) => (v % 2 ? G[1] : G[3]));
      keg(12, 12, 9, 2, 17, B, (e, f) => {
        const r = Math.hypot(e, f);
        return r < 0.1 ? G[0] : Math.abs(r - 0.66) < 0.03 ? B[1] : noise(e * 17, f * 3) > 0.62 ? B[2] : B[3];
      });
      // 披萨
      crate(1, 12, 11, 11, 10, 1, C, {
        t: (a, b) => {
          if (a < 1 || b < 1) return C[3];
          const d = Math.hypot(a - 5.5, b - 5);
          if (d > 4.2 || (a > 5.5 && b < 5)) return C[4];
          return d > 3.4 ? '#c87a3a' : hash(a | 0, b | 0) > 0.72 ? '#d8402f' : hash(b | 0, a | 0) > 0.8 ? '#5a9a4a' : '#ffc850';
        },
      });
      // 笔记本：黑色，薄薄一片，键盘透着背光
      crate(6, 3, 11, 17, 10, 1, K, {
        t: (a, b) => {
          a |= 0;
          b |= 0;
          if (a < 1 || b < 1 || a > 15 || b > 8) return K[4];
          if (b < 6) return a % 2 && b % 2 === 0 ? (b === 4 && a > 4 && a < 11 ? '#8ab4d8' : '#6a94c0') : K[0];
          return a > 4 && a < 12 ? (b === 6 ? K[1] : K[3]) : K[2];
        },
      });
      inkL(6, 13, 11, 17, 1, (u) => (u > 6 && u < 10 ? K[1] : K[5]));
      crate(6, 2, 12, 17, 1, 12, K, { l: () => K[0] });
      inkL(6, 3, 23, 17, 1, () => K[4]);
      keg(18, 18, 11, 6, 2, R, TONE.steel[4], (e, v) => (v === 3 ? C[5] : 0));
    },
    live(g, i, ox, oy) {
      paintBook(base.t);
      blitFace(g, bookC.canvas, 'l', i.x + 7, i.y + 3, 13, ox, oy);
    },
    glow(g, i, ox, oy) {
      blitFace(g, bookC.canvas, 'l', i.x + 7, i.y + 3, 13, ox, oy);
    },
    spots: { cat: [9, 14, 12] },
    stand: [12, 31, 3],
    tap: (i, then) =>
      then(() => note(pick(['披萨还剩两块，凉了也好吃', '笔记本上贴着：Privacy is not secrecy', '线轴当茶几，完美']))),
  },
  bean: {
    n: '懒人沙发',
    w: 22,
    d: 20,
    h: 12,
    x: 86,
    y: 86,
    draw() {
      const A = TONE.teal,
        [s, q] = at(11, 10, 0);
      // 软塌塌的一坨：左上受光，坐下去的地方有个窝，缝线从顶上散开
      for (let y = -17; y <= 8; y++)
        for (let x = -16; x < 16; x++) {
          const top = y < -4,
            r = top ? Math.hypot(x / 14, (y + 4) / 12) : Math.hypot(x / 16, (y + 4) / 12);
          if (r > 1) continue;
          const k = -x * 0.045 - (y + 4) * 0.09 + (noise(x / 4 + 9, y / 3) - 0.5) * 0.7,
            dent = Math.hypot((x + 1) / 8, (y + 9) / 4) < 1;
          let c = k > 0.9 ? 4 : k > 0.3 ? 3 : k > -0.4 ? 2 : 1;
          if (dent) c = y > -9 ? 4 : 2;
          if (Math.abs(x - (y + 8) * 0.7) < 0.6 && y > -5) c = 1;
          if (Math.abs(x + (y + 8) * 0.8) < 0.6 && y > -5) c = Math.max(1, c - 1);
          dot1(s + x, q + y, A[c]);
        }
    },
    spots: { cat: [11, 10, 9] },
    top: 8,
    stand: [11, 26, 3],
    tap: (i) =>
      goTo(i.x + 11, i.y + 26, () => {
        sit(i, 'rest', 1);
        note(pick(['整个人陷进懒人沙发里', '屏幕的光在天花板上晃', '楼上在下雨，这里谁也找不到你']));
      }),
  },
  crates: {
    n: '木箱',
    w: 24,
    d: 22,
    h: 32,
    x: 5,
    y: 5,
    draw() {
      const { card: B, leaf: L, brass: Y, red: R, blue: U, steel: S } = TONE;
      // 木箱：外框、斜撑、钉子
      const wood = (x, y, w, d, z, h, seed) => {
        const f = (b, n) => (u, v) => {
          if (u < 2 || v < 2 || u > n - 3 || v > h - 3) return (u < 2 || u > n - 3) && (v === 1 || v === h - 2) ? B[0] : B[b + 1];
          if (Math.abs((u / n) * h - v) < 1.2) return B[b + 1];
          return v % 4 === 1 ? B[b - 2] : grain(B, b, n, seed, 4)(u, v);
        };
        crate(x, y, z, w, d, h, B, { l: f(3, w), r: f(2, d), t: (a, b) => ((b | 0) % 5 === 4 ? B[2] : grain(B, 4, w, seed, 5)(a, b)) });
      };
      wood(0, 0, 23, 21, 0, 17, 3);
      inkL(4, 21, 5, 14, 8, () => B[4]);
      wallText({ x0: 0, x1: 23, y0: 0, y1: 21 }, 'l', 5, 4, 'B7', 1, B[0]);
      wood(1, 1, 15, 14, 17, 12, 7);
      // 囤的罐头，和一块旧电路板
      for (const [x, y, r] of [
        [19, 5, R],
        [19, 10, U],
        [20, 15, Y],
      ])
        keg(x, y, 17, 5, 3, r, S[4], (e, v) => (v === 2 ? TONE.cream[4] : 0));
      keg(5, 6, 29, 5, 3, L, S[4], (e, v) => (v === 2 ? TONE.cream[4] : 0));
      crate(9, 5, 29, 5, 7, 2, L, { t: (a, b) => ((a | 0) % 2 && (b | 0) % 3 === 1 ? Y[3] : L[2]) });
    },
    spots: { cat: [9, 8, 29] },
    stand: [30, 26, 2],
    tap: (i, then) =>
      then(() =>
        note(pick(['一箱旧主板，说不定哪天用得上', '箱子上写着：易碎，内有猫毛', '翻出一台 1996 年的掌上电脑'])),
      ),
  },
  trolley: {
    n: '工具车',
    w: 18,
    d: 13,
    h: 22,
    x: 156,
    y: 112,
    draw() {
      const { red: R, gun: G, steel: S, brass: Y, teal: A } = TONE;
      for (const [x, y] of [
        [1, 1],
        [14, 1],
        [1, 10],
        [14, 10],
      ])
        crate(x, y, 0, 2, 2, 2, G);
      crate(0, 0, 2, 18, 13, 17, R, {
        l: (u, v) => {
          const k = (v - 1) % 5;
          if (u < 1 || u > 16 || k === 4 || v < 1) return R[1];
          return k === 3 ? R[4] : k === 2 && u > 3 && u < 14 ? S[5] : k === 1 && u > 3 && u < 14 ? S[1] : R[3];
        },
        t: (a, b) => (a < 1 || b < 1 ? R[2] : G[2]),
      });
      // 烙铁台、螺丝刀、示波器
      crate(2, 2, 19, 9, 6, 7, G, {
        l: (u, v) => (u > 0 && u < 6 && v > 1 && v < 6 ? (v === 3 + Math.round(Math.sin(u * 1.4)) ? '#8dffb0' : '#0c2a20') : u === 7 && v % 2 ? Y[3] : G[3]),
      });
      flat(12, 3, 16, 4, 19, S[4]);
      flat(12, 6, 14, 7, 19, S[4]);
      flat(14, 6, 17, 7, 19, A[3]);
      flat(4, 10, 8, 11, 19, S[4]);
      flat(8, 10, 12, 11, 19, '#ff9a4a');
    },
    stand: [9, 20, 3],
    tap: (i, then) => then(() => note(pick(['烙铁还热着，小心', '少了一把十字螺丝刀，多半是小花推下去的']))),
  },
};
Object.assign(HIDE_ITEMS, {
  amp: {
    n: '吉他音箱',
    w: 14,
    d: 11,
    h: 34,
    x: 60,
    y: 136,
    draw() {
      const { black: K, brass: Y, steel: S } = TONE;
      crate(0, 0, 0, 14, 11, 20, K, {
        l: (u, v) => {
          if (u < 1 || u > 12 || v < 1) return K[2];
          if (v > 13 && v < 18) return v === 17 ? Y[5] : v === 14 ? Y[2] : u % 2 && u < 10 ? (v === 16 ? K[4] : K[0]) : Y[3];
          if (v === 13) return S[5];
          if (v > 17) return K[2];
          // 网罩后面隐约一个大喇叭
          const d = Math.hypot(u - 6.5, v - 6.5);
          return (u + v) % 2 ? (d < 1.5 ? K[4] : d < 4.6 ? K[1] : K[3]) : d < 5.4 ? K[0] : K[2];
        },
      });
      inkL(2, 11, 10, 5, 2, (u, v) => (v ^ (u & 1) ? S[5] : 0));
      crate(4, 4, 20, 6, 3, 1, K);
    },
    live(g, i, ox, oy) {
      led(g, i, ox, oy, 11, 11, 15, base.music ? '#ff3b4e' : '#5a2a30', 2, 2);
      if (base.music && base.t % 1.4 < 1 / 50) emote('note', me);
    },
    spots: { cat: [7, 5, 20] },
    stand: [6, 18, 3],
    tap: (i, then) =>
      then(() => {
        togglePunk();
        note(base.music ? '音箱嗡的一声，吉他冲了出来' : '音箱关了，耳朵还在响');
      }),
  },
});
const HIDE_LIKES = ['rack2', 'rack2', 'cot', 'bean', 'crates', 'console', 'vend', 'arcade'];

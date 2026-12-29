// 家具：每件写明占地、怎么画、点了会怎样
// 局部坐标：x 0..w，y 0..d。q(x, y, w, d, z, h, 顶色, 左面, 右面) 画一个小方块
const q3 = (x, y, w, d, z, h, t, l, r) => box({ x0: x, x1: x + w, y0: y, y1: y + d }, z, h, t, l, r);
const wd = (x, y, w, d, z, h) => q3(x, y, w, d, z, h, WOOD.t, WOOD.l, WOOD.r);
const sideL = (x, y, w, z, ww, h, c) => face({ x0: x, x1: x + ww, y0: y, y1: y }, 'l', 0, z, ww, h, c);
const BOOKS = ['#d9705f', '#e8b04a', '#7fa88a', '#7f97b8', '#efe6d8', '#b0654a', '#5f7a6a', '#c99a6a', '#8a5a6e'];

// 一排书脊，朝左下
function booksL(x, y, z, w, h, s) {
  for (let i = 0, n = 0; i < w; n++) {
    const b = 1 + ((hash(s, n) * 2.4) | 0),
      hh = h - ((hash(s + 9, n) * 4) | 0);
    sideL(x + i, y, 0, z, Math.min(b, w - i), hh, BOOKS[(hash(n, s) * BOOKS.length) | 0]);
    if (b > 1 && hh > 5) sideL(x + i, y, 0, z + hh - 3, Math.min(b, w - i), 1, '#fff4d8');
    i += b;
  }
}
function stack(x, y, z, n, s) {
  for (let i = 0; i < n; i++) {
    const c = BOOKS[(hash(i, s) * BOOKS.length) | 0],
      dx = (hash(s, i) * 3) | 0;
    q3(x + dx, y + ((hash(i + 3, s) * 2) | 0), 10, 8, z + i * 2, 2, '#fff4d8', c, c);
    flat(x + dx, y, x + dx + 10, y + 8, z + i * 2 + 2, c);
  }
}
function leaf(s, y, r, c) {
  P.g.fillStyle = c;
  P.g.fillRect(s - r, y, r * 2, 2);
  P.g.fillRect(s - r + 1, y - 1, r * 2 - 2, 4);
}
// 圆柱：杯子、水壶、花盆、炉子都靠它。cols 从亮到暗三种颜色，top 是顶面颜色
function cyl(x, y, z, h, r, cols, top) {
  const [s, q] = at(x, y, z),
    g = P.g,
    w = Math.round(r * 1.4);
  for (let i = -w; i < w; i++) {
    const k = Math.sqrt(1 - ((i + 0.5) / w) ** 2) * w * 0.5;
    g.fillStyle = cols[i < -w * 0.35 ? 0 : i < w * 0.4 ? 1 : 2];
    g.fillRect(s + i, Math.round(q - h), 1, Math.round(h + k));
  }
  if (top)
    for (let j = Math.round(-w / 2); j <= w / 2; j++) {
      const k = Math.round(Math.sqrt(Math.max(0, 1 - (j / (w / 2)) ** 2)) * w);
      g.fillStyle = top;
      g.fillRect(s - k, Math.round(q - h) + j, k * 2, 1);
    }
}
// 把字符画直接盖上去，中心在 (x, y, z)
function stamp(x, y, z, rows, pal, flip) {
  const im = sprite(rows, pal, flip),
    [s, q] = at(x, y, z);
  P.g.drawImage(im, s - (im.width >> 1), q - im.height);
}
const at = (x, y, z) => [x - y + P.ox, Math.floor((x + y) / 2) + P.oy - z];

const ITEMS = {
  desk: {
    n: '电脑桌',
    w: 56,
    d: 25,
    h: 24,
    x: 24,
    y: 1,
    draw(s) {
      const { wood: W, ink: K, cream: C } = TONE;
      crate(1, 1, 0, 3, 23, 22, deeper(W));
      // 主机：散热孔、光驱、电源灯
      crate(7, 6, 0, 9, 17, 18, K.map((_, i) => K[Math.max(0, i - 1)]), {
        l: (u, v) =>
          v === 13
            ? u === 7
              ? s.pc
                ? '#ff9ac8'
                : K[3]
              : u > 1 && u < 6
                ? K[4]
                : K[1]
            : v > 2 && v < 10 && u > 1 && u < 7
              ? s.pc
                ? v & 1
                  ? '#7fd8e8'
                  : '#3f8aa8'
                : K[v & 1 ? 0 : 2]
              : K[1],
      });
      // 三个抽屉，铜把手
      crate(40, 1, 0, 15, 22, 22, W, {
        l: (u, v) => {
          const k = (v - 1) % 7;
          if (u < 1 || u > 13 || v < 1 || k === 6) return W[1];
          if (k === 5 || u === 1) return W[4];
          if (k === 0 || u === 13) return W[2];
          if (k === 3 && u > 5 && u < 9) return TONE.brass[4];
          if (k === 2 && u > 5 && u < 9) return W[0];
          return grain(W, 3, 13, 3 + v, 9)(u, v);
        },
        r: grain(W, 2, 22, 4, 6),
      });
      crate(0, 0, 22, 56, 25, 2, W, { t: grain(W, 4, 56, 3, 6) });
      inkL(0, 25, 22, 56, 2, (u, v) => (v ? W[4] : W[2]));
      inkR(56, 25, 22, 25, 2, (u, v) => (v ? W[3] : W[1]));
      // 显示器：底座、厚边框、边角圆一点
      crate(17, 4, 24, 16, 8, 1, K);
      crate(23, 6, 25, 5, 3, 3, K);
      crate(10, 7, 27, 31, 3, 21, K, { l: (u, v) => (v === 1 && u === 27 ? (s.pc ? '#7dffb0' : K[4]) : K[1]) });
      // 边上贴的便签
      inkL(9, 11, 40, 4, 4, (u, v) => (v === 3 ? TONE.brass[3] : v === 1 && u < 3 ? TONE.brass[2] : TONE.brass[4]));
      inkL(38, 11, 29, 4, 4, (u, v) => (v === 3 ? TONE.red[3] : v === 1 && u < 3 ? TONE.red[3] : TONE.red[5]));
      // 鼠标垫、键盘、鼠标
      inkT(12, 14, 46, 24, 24, (a, b) =>
        a < 1 || b < 1 || a > 33 || b > 9 ? TONE.blue[4] : (a | 0) % 6 === 3 && (b | 0) % 4 === 2 ? TONE.blue[3] : TONE.blue[2],
      );
      crate(14, 16, 24, 21, 6, 1, C, {
        t: (a, b) =>
          a < 1 || b < 1 ? C[4] : a > 17 && b < 3 ? TONE.red[3] : (a | 0) % 2 && (b | 0) % 2 ? C[5] : (b | 0) % 2 ? C[3] : C[2],
      });
      crate(39, 17, 24, 3, 4, 1, C, { t: (a, b) => (b > 2 && a < 2 ? C[2] : C[5]) });
      pile(43, 2, 24, 5, 21);
      // 马克杯（冒热气的那只）
      const [ms, mq] = keg(6, 17, 24, 5, 4, TONE.red, '#4a2430', (e, v) => (v === 2 && e < 0.5 ? TONE.cream[4] : 0));
      bar(ms - 6, mq - 4, 2, 1, TONE.red[3]);
      bar(ms - 7, mq - 3, 1, 2, TONE.red[2]);
      bar(ms - 6, mq - 1, 2, 1, TONE.red[1]);
      // 笔筒
      for (const [x, c, h] of [
        [2, TONE.red, 6],
        [4, TONE.blue, 8],
        [6, TONE.leaf, 5],
      ])
        inkL(x, 6, 28, 1, h, (u, v) => (v === h - 1 ? C[5] : c[3]));
      crate(3, 4, 24, 5, 5, 5, TONE.brass);
      // 书上的小仙人掌
      keg(47, 5, 34, 3, 3, TONE.red, W[0]);
      const [cs, cq] = at(47, 5, 37);
      const L = TONE.leaf;
      bar(cs - 2, cq - 6, 4, 6, L[2]);
      bar(cs - 1, cq - 7, 2, 1, L[3]);
      bar(cs - 2, cq - 5, 1, 4, L[3]);
      bar(cs + 1, cq - 6, 1, 6, L[1]);
      dot1(cs, cq - 5, L[5]);
      dot1(cs - 1, cq - 3, L[5]);
      dot1(cs, cq - 8, TONE.red[4]);
      keg(38, 5, 24, 6, 2, TONE.red, TONE.steel[4], (e, v) => (v === 3 ? C[5] : 0));
      keg(34, 12, 24, 6, 2, TONE.mint, TONE.steel[4], (e, v) => (v === 3 ? C[5] : 0));
      paintPi(PI_AT.x, PI_AT.y, 24);
    },
    spots: { cat: [24, 19, 25] },
    seat: 'chair',
  },
  chair: {
    n: '椅子',
    w: 15,
    d: 14,
    h: 9,
    x: 42,
    y: 30,
    draw() {
      const { wood: W, red: R } = TONE;
      for (const [x, y] of [
        [1, 1],
        [12, 1],
        [1, 11],
      ])
        crate(x, y, 0, 2, 2, 7, deeper(W));
      inkL(3, 12, 2, 9, 1, () => W[2]);
      inkR(13, 11, 2, 9, 1, () => W[1]);
      crate(12, 11, 0, 2, 2, 7, W);
      crate(0, 0, 7, 15, 14, 2, W);
      inkL(0, 14, 7, 15, 2, (u, v) => (v ? W[4] : W[2]));
      inkR(15, 14, 7, 14, 2, (u, v) => (v ? W[3] : W[1]));
      // 软垫：井字缝线，中间一颗扣子
      inkL(1, 13, 9, 13, 2, (u, v) => R[v ? 3 : 2]);
      inkR(14, 13, 9, 12, 2, (u, v) => R[v ? 2 : 1]);
      inkT(1, 1, 14, 13, 11, (a, b) => {
        a |= 0;
        b |= 0;
        if (!a || !b) return R[3];
        if (a > 11 || b > 10) return R[5];
        if (a === 6 && b === 6) return TONE.brass[4];
        if ((a % 6 === 0) !== (b % 6 === 0)) return R[3];
        return a % 6 === 3 && b % 6 === 3 ? R[5] : R[4];
      });
    },
    top: 10,
    use: 'desk',
  },
  shelf: {
    n: '书架',
    w: 25,
    d: 14,
    h: 74,
    x: 84,
    y: 1,
    draw() {
      const { wood: W, cream: C, walnut: N, red: R } = TONE;
      crate(0, 0, 0, 25, 14, 74, W, { l: () => W[2], r: across(grain(W, 2, 74, 5, 5)), t: grain(W, 4, 25, 2) });
      for (let k = 0; k < 4; k++) {
        const z = 3 + k * 18,
          books = shelfOf(21, 14, 50 + k * 13);
        inkL(2, 14, z, 21, 15, (u, v) => (v === 14 || !u ? W[0] : books(u, v)));
        inkL(1, 14, z - 1, 23, 1, () => W[5]); // 层板前沿
        inkL(1, 14, z - 2, 23, 1, () => W[3]);
        if (k === 1)
          // 小收音机
          inkL(13, 14, z, 10, 9, (u, v) =>
            v === 8 || !u
              ? C[5]
              : u < 5 && v > 1 && v < 7
                ? (u + v) & 1
                  ? N[1]
                  : N[2]
                : v > 4 && v < 7 && u > 5
                  ? R[v === 5 ? 3 : 4]
                  : v === 2 && u === 7
                    ? N[1]
                    : u === 9 || !v
                      ? C[2]
                      : C[3],
          );
        if (k === 3) {
          // 招财猫
          const cat = ['o..o...', 'oooo.k.', 'xoxo.oo', 'oooo.oo', 'rryrroo', 'oooooo.', 'oyyooo.', 'oyyooo.', 'oooooo.'];
          inkL(2, 14, z, 7, 14, () => W[0]);
          inkL(2, 14, z, 7, 9, (u, v) => ({ o: u > 3 ? C[3] : C[5], x: '#3a2038', k: C[4], r: R[2], y: TONE.brass[3] })[cat[8 - v][u]]);
        }
      }
      // 顶上的纸箱
      const B = TONE.card;
      crate(1, 2, 74, 12, 10, 8, B, {
        l: (u, v) => (u > 4 && u < 7 ? B[4] : v > 1 && v < 4 && u > 7 && u < 11 ? B[1] : B[3]),
        t: (a) => (a > 4 && a < 7 ? B[5] : B[4]),
      });
      // 吊兰：白瓷盆，藤蔓垂下来
      const [s] = keg(20, 8, 74, 5, 5, C, W[0]),
        y = at(20, 8, 82)[1],
        L = TONE.leaf;
      for (const [a, b, n] of [
        [7, 5, 13],
        [-7, 6, 9],
        [3, 4, 8],
      ])
        for (let i = 0; i < n; i++) {
          const x = s + a + (Math.sin(i * 0.9) > 0 ? 1 : 0);
          dot1(x, y + b + i, L[1]);
          if (i % 3 === 1) (bar(x - 1, y + b + i, 2, 2, L[2]), dot1(x - 1, y + b + i, L[4]));
          if (i % 3 === 2) dot1(x + 1, y + b + i, L[3]);
        }
      const tuft = ['...ll....', '.lgglgl..', 'lgggdgggl', 'ggdgggdgg', '.dggdggd.', '..d..dd..'];
      stamp(20, 8, 77, tuft, { l: L[4], g: L[3], d: L[1] });
      stamp(18, 9, 79, ['..ll..', '.lggl.', 'lggdgg', '.gdgd.'], { l: L[5], g: L[3], d: L[2] });
    },
    spots: {},
  },
  tv: {
    n: '老电视',
    w: 21,
    d: 44,
    h: 32,
    x: 1,
    y: 52,
    draw(s) {
      const { wood: W, walnut: N, ink: K, cream: C, red: R } = TONE;
      // 矮脚柜：左边放书，右边是抽屉
      for (const [x, y] of [
        [1, 1],
        [17, 1],
        [1, 40],
        [17, 40],
      ])
        crate(x, y, 0, 2, 3, 3, deeper(W));
      crate(0, 0, 2, 20, 44, 10, W, { l: grain(W, 3, 20, 2), t: across(grain(W, 4, 44, 3)) });
      const books = shelfOf(18, 7, 23);
      inkR(20, 44, 3, 44, 8, (u, v) => {
        if (u > 1 && u < 21) return u === 2 || v === 7 ? W[0] : books(u - 3, v);
        const a = u - 23;
        if (a < 0 || a > 18) return;
        if (!a || !v || v === 7) return W[a && !v ? 1 : 0];
        if (a === 18 || v === 6) return W[4];
        if (v === 1 || a === 1) return W[2];
        if (v === 4 && a > 7 && a < 12) return TONE.brass[4];
        if (v === 3 && a > 7 && a < 12) return W[0];
        return grain(W, 3, 19, 5, 4)(a, v);
      });
      // 显像管电视：木壳、圆角屏幕、频道旋钮、喇叭孔
      crate(3, 17, 12, 13, 2, 1, K);
      crate(3, 36, 12, 13, 2, 1, K);
      crate(2, 14, 13, 16, 26, 18, N, {
        l: grain(N, 3, 16, 4, 6),
        t: (a, b) => (a < 5 && b > 8 && b < 19 && (b | 0) % 2 ? N[1] : grain(N, 4, 26, 6, 6)(b, a)),
      });
      // 屏幕占 u 3..18、高 15..27，和播放的画面对齐
      inkR(18, 40, 13, 26, 18, (u, v) => {
        if (u < 2 || u > 23 || v < 1 || v > 15) return;
        if (u < 20) {
          const a = u - 3,
            b = v - 2,
            cut = (a === 0 || a === 15) && (b === 0 || b === 12);
          if (a < 0 || a > 15 || b < 0 || b > 12) return N[0];
          if (cut) return N[0];
          if (a + b > 12 && a + b < 16 && a > 1 && a < 6 && b < 12) return K[4];
          if (a + b === 17 && a < 8) return K[3];
          return b < 4 || a > 12 ? K[1] : K[2];
        }
        if (u === 20) return N[1];
        if (v > 10 && v < 14) return u === 21 && v === 13 ? C[5] : v === 11 || u === 23 ? N[1] : TONE.brass[3];
        if (v > 6 && v < 10) return u === 21 && v === 9 ? C[5] : v === 7 || u === 23 ? N[1] : C[3];
        return v < 6 && v % 2 ? N[0] : N[3];
      });
      // 垫布和天线
      inkT(4, 23, 13, 35, 31, (a, b) => (a < 1 || b < 1 || a > 8 || b > 11 ? C[3] : ((a | 0) + (b | 0)) % 4 === 0 ? R[4] : C[4]));
      const [a, y] = at(8, 28, 31);
      for (let i = 1; i < 11; i++) {
        dot1(a - i, y - 1 - i, i < 4 ? K[1] : K[3]);
        dot1(a + (i >> 1), y - 1 - i, i < 4 ? K[1] : K[3]);
      }
      bar(a - 12, y - 13, 2, 2, R[4]);
      bar(a + 5, y - 13, 2, 2, R[4]);
      bar(a - 2, y - 2, 5, 2, K[1]);
      bar(a - 1, y - 2, 2, 1, K[4]);
      // 游戏机和卡带
      crate(4, 1, 12, 13, 10, 3, C, {
        t: (p, q) => (p > 2 && p < 11 && q > 2 && q < 7 ? (q < 3.5 ? K[1] : p < 6 ? R[3] : K[3]) : q > 7.5 && p < 4 ? R[3] : C[4]),
      });
    },
    spots: { cat: [9, 27, 31] },
    stand: [30, 26, 2],
  },
  fridge: {
    n: '小冰箱',
    w: 17,
    d: 16,
    h: 30,
    x: 1,
    y: 108,
    draw() {
      const { mint: M, cream: C, red: R, ink: K, brass: Y, card: B } = TONE;
      crate(1, 1, 0, 15, 14, 2, K);
      crate(0, 0, 2, 17, 16, 28, M, {
        l: (u, v) => (u === 2 && v > 8 && v < 24 ? M[4] : u === 3 && v > 18 && v < 23 ? M[4] : v < 5 || u < 2 ? M[2] : M[3]),
      });
      const cat = ['.o..o.', '.oooo.', '.xoxo.', '.oooo.', '..oo..'];
      inkR(17, 16, 2, 16, 28, (u, v) => {
        if (v === 18) return M[0];
        if (v === 17 || v === 19) return M[3];
        if (u === 1 && v > 2 && v < 27) return M[3];
        if (u === 14 && v > 1 && v < 27) return M[1];
        if (u === 3 && ((v > 20 && v < 26) || (v > 9 && v < 16))) return C[5];
        if (u === 4 && ((v > 19 && v < 25) || (v > 8 && v < 15))) return M[0];
        if (u > 6 && u < 9 && v > 21 && v < 24) return R[v === 23 ? 4 : 2];
        if (u > 10 && u < 13 && v > 22 && v < 25) return Y[v === 24 ? 4 : 2];
        // 磁铁压着的小花画像
        if (u > 6 && u < 13 && v > 5 && v < 14) {
          const c = cat[11 - v]?.[u - 7];
          return v === 13 && u === 9 ? R[3] : v === 6 ? C[2] : c === 'o' ? B[3] : c === 'x' ? K[1] : C[5];
        }
        if (v > 0 && v < 3 && u > 2 && u < 13) return u % 2 ? M[0] : M[1];
      });
      // 格子布、电饭锅、茶罐
      inkT(1, 1, 13, 12, 30, (a, b) => {
        const p = (a | 0) % 4 === 0,
          q = (b | 0) % 4 === 0;
        return p && q ? R[2] : p || q ? R[3] : C[4];
      });
      keg(14, 3, 30, 5, 3, TONE.sage, TONE.walnut[2], (e, v) => (v === 2 ? C[4] : 0));
      const [s, y] = at(7, 6, 30);
      for (let i = -7; i < 7; i++) {
        const k = Math.round(Math.sqrt(1 - ((i + 0.5) / 7) ** 2) * 3.4),
          edge = i === -7 || i === 6;
        for (let j = -6 - k; j <= k; j++) {
          const lid = j < k - 6;
          dot1(
            s + i,
            y + j,
            j === k ? K[2] : edge && !lid ? C[1] : lid ? (i < 1 && j < -6 ? C[5] : C[4]) : j === k - 6 ? C[2] : i < -4 ? C[3] : i < 1 ? C[4] : i < 4 ? C[3] : C[2],
          );
        }
      }
      bar(s - 2, y - 8, 4, 1, K[2]);
      bar(s - 1, y - 9, 2, 1, K[4]);
      bar(s - 3, y - 1, 5, 3, K[1]);
      dot1(s - 2, y, R[4]);
      dot1(s, y, M[4]);
    },
    stand: [23, 8, 2],
  },
  table: {
    n: '被炉',
    w: 38,
    d: 30,
    h: 14,
    x: 62,
    y: 68,
    draw(s) {
      const { wood: W, red: R, cream: C, ink: K, leaf: L, brass: Y, orange: O } = TONE;
      // 被炉：厚棉被从桌板下垂下来，下摆散开，有褶子和小花
      const w = 48,
        d = 40,
        quilt = (len, b) => (u, v) => {
          if (!v) return C[b];
          if (v === 1) return R[b - 2];
          const f = u % 12,
            g = v - 5;
          if (f === 11) return R[b - 2];
          if (f === 10 || (f === 0 && v < 7)) return R[b - (f === 10 ? 1 : 0)];
          if ((f === 5 && Math.abs(g) < 2) || (g === 0 && f > 3 && f < 7)) return f === 5 && !g ? Y[3] : C[b + 1];
          if ((f === 2 || f === 8) && v === 8) return R[b + 1];
          return v > 9 ? R[b + 1] : R[b - 1];
        };
      crate(-6, -6, 0, 50, 42, 2, R);
      inkL(-6, 36, 0, 50, 2, (u, v) => (v ? C[4] : C[2]));
      inkR(44, 36, 0, 42, 2, (u, v) => (v ? C[3] : C[1]));
      inkL(-5, 35, 1, w, 10, quilt(w, 3));
      inkR(43, 35, 1, d, 10, quilt(d, 2));
      inkT(-5, -5, 43, 35, 11, (a, b) => {
        const e = Math.min(a, b, w - a, d - b);
        return e < 1 ? R[5] : e < 2 ? R[4] : ((a | 0) + (b | 0)) % 6 === 0 ? C[3] : ((a | 0) - (b | 0)) % 6 === 0 ? R[4] : R[3];
      });
      crate(0, 0, 11, 38, 30, 3, W, { t: (a, b) => (a < 1 || b < 1 ? W[3] : grain(W, 4, 38, 3, 7)(a, b)) });
      inkL(0, 30, 11, 38, 3, (u, v) => W[v === 2 ? 5 : v ? 3 : 1]);
      inkR(38, 30, 11, 30, 3, (u, v) => W[v === 2 ? 4 : v ? 2 : 0]);
      // 桌上东西的影子
      const shade = (x, y, r) => inkT(x - r, y - r, x + r + 2, y + r + 1, 14, (a, b) => (Math.hypot(a - r - 1, b - r) < r ? W[2] : 0));
      shade(20, 14, 8);
      shade(32, 8, 5);
      shade(7, 24, 3);
      // 一篮橘子
      keg(19, 13, 14, 3, 9, TONE.walnut, W[0], (e, v) => (v === 1 && Math.round(e * 9) % 2 ? TONE.walnut[4] : 0));
      for (const [x, y, z] of [
        [16, 11, 16],
        [21, 10, 16],
        [17, 15, 16],
        [22, 15, 16],
        [19, 13, 19],
      ])
        stamp(x, y, z, ['..g..', '.hoo.', 'hhood', 'ooodd', '.ddr.'], { g: L[2], h: O[4], o: O[3], d: O[2], r: O[1] });
      // 铁壶
      stamp(
        31,
        7,
        12,
        [
          '....kkkkk....',
          '...k.....k...',
          '...k..y..k...',
          '...k.ldd.k...',
          '....mlmdd....',
          'd..mlmmmdd...',
          'md.mlmmmmdd..',
          '.mdmllmmmdk..',
          '..mmlmmmmdk..',
          '...mmmmmddk..',
          '....mdddkk...',
        ],
        { k: K[2], y: Y[4], l: TONE.mint[4], m: TONE.mint[2], d: TONE.mint[1] },
      );
      keg(6, 23, 14, 4, 3, C, s.tea ? L[3] : C[2], (e, v) => (v === 1 ? TONE.blue[2] : 0));
      // 摊开的杂志
      inkT(26, 16, 36, 27, 14, (a, b) => {
        a |= 0;
        b |= 0;
        if (a === 5) return C[2];
        if (a === 9 || b === 10) return C[3];
        if (a > 0 && a < 4 && b > 0 && b < 5) return b < 3 ? R[4] : R[3];
        if (a > 6 && b > 5 && b < 9) return b < 7 ? L[4] : L[3];
        return b % 2 && a > 0 && a !== 4 && a !== 6 ? C[2] : C[5];
      });
      // 零食盒、遥控器
      crate(3, 5, 14, 8, 7, 4, R, {
        l: (u, v) => (v > 0 && v < 3 && u > 1 && u < 6 ? Y[4] : R[3]),
        t: (a, b) => (a > 1.5 && a < 6 && b > 1.5 && b < 5 ? ((a | 0) + (b | 0)) % 2 ? Y[3] : Y[4] : R[4]),
      });
      crate(12, 24, 14, 7, 3, 1, K, { t: (a, b) => ((a | 0) === 1 ? R[3] : (a | 0) % 2 && b > 0.8 && b < 2 ? K[5] : K[2]) });
    },
    spots: { cat: [22, 24, 14] },
    use: 'zabu',
  },
  zabu: {
    n: '坐垫',
    w: 19,
    d: 17,
    h: 3,
    x: 71,
    y: 103,
    soft: 1,
    draw() {
      const { red: R, brass: Y } = TONE;
      inkL(0, 17, 0, 19, 3, (u, v) => (v === 1 ? R[4] : v ? R[3] : R[1]));
      inkR(19, 17, 0, 17, 3, (u, v) => (v === 1 ? R[3] : v ? R[2] : R[1]));
      // 菱格暗纹，中间收一针，四角有穗子
      inkT(0, 0, 19, 17, 3, (a, b) => {
        a |= 0;
        b |= 0;
        const e = Math.min(a, b, 18 - a, 16 - b),
          m = Math.hypot(a - 9, b - 8);
        if (m < 1) return Y[4];
        if (m < 2.3) return R[2];
        if (e < 1) return a > 9 || b > 8 ? R[5] : R[3];
        return (a + b) % 6 === 0 || (a - b + 60) % 6 === 0 ? R[4] : R[3];
      });
      for (const [x, y] of [
        [0, 17],
        [19, 17],
        [19, 0],
      ]) {
        const [s, q] = at(x, y, 2);
        bar(s - 1, q, 2, 2, Y[4]);
        bar(s - 1, q + 2, 2, 1, Y[2]);
      }
    },
    top: 3,
    face: 3,
    spots: { cat: [9, 9, 3] },
  },
  zabu2: {
    n: '蓝坐垫',
    w: 18,
    d: 17,
    h: 3,
    x: 38,
    y: 76,
    soft: 1,
    draw() {
      const { blue: B, cream: C } = TONE;
      inkL(0, 17, 0, 18, 3, (u, v) => B[v === 1 ? 4 : v ? 3 : 1]);
      inkR(18, 17, 0, 17, 3, (u, v) => B[v === 1 ? 3 : v ? 2 : 1]);
      // 小波浪纹
      inkT(0, 0, 18, 17, 3, (a, b) => {
        a |= 0;
        b |= 0;
        if (Math.min(a, b, 17 - a, 16 - b) < 1) return a > 9 || b > 8 ? B[5] : B[2];
        const p = (a + ((b >> 2) & 1) * 3) % 6,
          q = b % 4;
        return (q === 1 && p > 1 && p < 4) || (q === 2 && (p === 1 || p === 4)) ? C[4] : q === 2 && p > 1 && p < 4 ? B[3] : B[2];
      });
    },
    top: 3,
    face: 0,
    spots: { cat: [9, 9, 3] },
  },
  futon: {
    n: '被窝',
    w: 42,
    d: 62,
    h: 6,
    x: 142,
    y: 96,
    soft: 1,
    draw(s) {
      const { cream: C, leaf: L, blue: B } = TONE;
      inkL(0, 62, 0, 42, 4, (u, v) => (v === 3 ? C[5] : v === 1 ? C[2] : v ? C[3] : C[1]));
      inkR(42, 62, 0, 62, 4, (u, v) => (v === 3 ? C[4] : v === 1 ? C[1] : v ? C[2] : C[1]));
      inkT(0, 0, 42, 62, 4, (a, b) => (a > 40.7 ? C[5] : noise(a / 6, b / 4) > 0.72 ? C[3] : C[4]));
      // 枕头：中间压出一个窝，边上有滚边
      inkT(9, 3, 34, 16, 4, () => C[2]);
      inkL(10, 14, 4, 22, 4, (u, v) => (v === 3 ? C[5] : v ? C[3] : C[2]));
      inkR(32, 14, 4, 11, 4, (u, v) => (v === 3 ? C[4] : v ? C[2] : C[1]));
      inkT(10, 3, 32, 14, 8, (a, b) => {
        const m = Math.hypot((a - 11) / 7, (b - 5.5) / 3.4);
        return a > 20.7 || b > 9.7 ? B[4] : a < 1 || b < 1 ? C[3] : m < 0.75 ? C[3] : m < 1.05 && b > 5.5 ? C[5] : C[4];
      });
      // 枕边的书
      inkL(34, 13, 4, 6, 2, (u, v) => L[v ? 3 : 2]);
      inkR(40, 13, 4, 8, 2, (u, v) => (u ? C[v ? 4 : 2] : L[2]));
      inkT(34, 5, 40, 13, 6, (a, b) => (a > 1.2 && a < 4.6 && b > 1.5 && b < 4 ? C[4] : a > 4.8 || b > 6.8 ? L[4] : L[3]));
      if (!s.sleep) blanket();
    },
    over(s) {
      if (s.sleep) blanket(3);
    },
    top: 6,
    spots: { cat: [27, 44, 9] },
  },
  record: {
    n: '唱片机',
    w: 34,
    d: 18,
    h: 19,
    x: 148,
    y: 38,
    draw() {
      const { wood: W, walnut: N, ink: K, steel: S, red: R } = TONE;
      for (const [x, y] of [
        [1, 1],
        [31, 1],
        [1, 15],
        [31, 15],
      ])
        crate(x, y, 0, 2, 2, 3, deeper(W));
      const lp = shelfOf(28, 10, 61, true);
      crate(0, 0, 3, 34, 18, 14, W, { r: grain(W, 2, 18, 4), t: grain(W, 4, 34, 7, 6) });
      inkL(2, 18, 5, 30, 10, (u, v) => (!u || u === 29 || v === 9 ? W[0] : u === 15 ? W[3] : lp(u - 1, v)));
      // 唱机：唱片有纹路和反光，旁边是唱臂
      crate(2, 2, 17, 19, 14, 3, N, { t: grain(N, 3, 40, 2, 20) });
      const [s, y] = at(10, 9, 20);
      for (let j = -5; j <= 5; j++)
        for (let i = -10; i < 10; i++) {
          const r = Math.hypot((i + 0.5) / 10, j / 5);
          if (r > 1) continue;
          const shine = Math.abs(i + 0.5 + j * 3) < 2 + r * 2 && r > 0.4;
          dot1(s + i, y + j, r < 0.14 ? S[5] : r < 0.36 ? R[j < 0 ? 4 : 3] : r > 0.9 ? K[2] : shine ? K[3] : Math.round(r * 10) % 2 ? K[0] : K[1]);
        }
      const [q, p] = at(18, 4, 20);
      bar(q - 1, p - 2, 3, 2, S[4]);
      for (let i = 0; i < 7; i++) dot1(q - (i >> 1), p + i, S[i < 6 ? 4 : 5]);
      dot1(q - 3, p + 7, R[3]);
      // 音箱：高低音两个喇叭
      crate(23, 3, 17, 9, 11, 13, N, {
        l: (u, v) => {
          const a = Math.hypot(u - 4, v - 4),
            b = Math.hypot(u - 4, v - 9.5);
          if (a < 1) return S[4];
          if (a < 2.4) return K[1];
          if (a < 3.4) return v > 4 ? N[1] : S[2];
          return b < 0.8 ? S[3] : b < 1.8 ? K[1] : N[3];
        },
        r: across(grain(N, 2, 13, 3, 5)),
      });
    },
    spots: {},
    stand: [16, 27, 3],
  },
  lamp: {
    n: '纸灯',
    w: 12,
    d: 12,
    h: 46,
    x: 6,
    y: 5,
    draw(s) {
      const { wood: W, cream: C } = TONE;
      crate(2, 2, 0, 8, 8, 2, W);
      for (const [x, y] of [
        [0, 0],
        [10, 0],
        [0, 10],
      ])
        crate(x, y, 0, 2, 2, 44, deeper(W));
      // 和纸：亮着的时候中间最亮，往上下渐渐变橙
      const hot = ['#e8964a', '#f8b860', '#ffd888', '#fff0b8', '#fffbe0'],
        paper = (b) => (u, v) => {
          if (v % 9 === 8) return s.lamp ? '#c87840' : W[2];
          if (u === 5) return s.lamp ? '#e8a458' : C[2];
          const k = 1 - Math.abs(v - 16) / 19,
            n = noise(u * 0.6 + b * 9, v * 0.5) * 0.25;
          return s.lamp ? hot[clamp(Math.round(k * 4.4 - n - b), 0, 4)] : C[n > 0.17 ? 2 - b : 3 - b];
        };
      inkL(1, 11, 8, 10, 35, paper(0));
      inkR(11, 11, 8, 10, 35, paper(0.6));
      inkT(1, 1, 11, 11, 43, () => (s.lamp ? hot[3] : C[3]));
      inkL(0, 12, 6, 12, 2, (u, v) => W[v ? 4 : 2]);
      inkR(12, 12, 6, 12, 2, (u, v) => W[v ? 3 : 1]);
      crate(10, 10, 0, 2, 2, 44, W);
      inkL(0, 12, 42, 12, 2, (u, v) => W[v ? 5 : 3]);
      inkR(12, 12, 42, 12, 2, (u, v) => W[v ? 4 : 2]);
      crate(0, 10, 0, 2, 2, 44, W);
      crate(10, 0, 0, 2, 2, 44, W);
    },
    stand: [18, 14, 2],
  },
  box: {
    n: '纸箱',
    w: 20,
    d: 17,
    h: 11,
    x: 104,
    y: 136,
    draw() {
      const { card: B, red: R } = TONE;
      inkT(1, 1, 20, 17, 0, () => B[0]);
      inkL(0, 1, 0, 20, 11, (u, v) => B[v < 4 ? 0 : v > 9 ? 2 : 1]);
      inkR(1, 17, 0, 17, 11, (u, v) => B[v < 5 ? 0 : 1]);
      inkT(4, 4, 18, 15, 2, (a, b) => (((a | 0) + (b | 0)) % 5 === 0 ? R[4] : R[3])); // 小花的垫子
      inkT(-1, -4, 20, 0, 11, (a, b) => (b < 1 ? B[5] : (b | 0) === 2 ? B[3] : B[4]));
      inkL(-1, 0, 10, 21, 1, () => B[1]);
    },
    over() {
      const B = TONE.card;
      const paw = ['x.x.x', '.....', '.xxx.', '.xxx.'];
      inkL(0, 17, 0, 20, 11, (u, v) => {
        if (v === 10) return B[5];
        if (!v || !u) return B[2];
        if (u > 8 && u < 12) return v < 4 ? B[3] : u === 9 ? B[5] : B[4]; // 胶带
        if (v > 2 && v < 7 && u > 1 && u < 7 && paw[6 - v][u - 2] === 'x') return B[1];
        return v % 4 === 2 && u % 7 < 4 ? B[4] : B[3];
      });
      inkR(20, 17, 0, 17, 11, (u, v) =>
        v === 10 || !u ? B[4] : !v ? B[1] : v > 5 && v < 8 && u > 5 && u < 11 ? B[0] : v === 5 && u > 5 && u < 11 ? B[3] : v % 4 === 2 && u % 6 < 3 ? B[3] : B[2],
      );
      inkT(0, 17, 20, 21, 10, (a, b) => (b > 2.7 ? B[5] : (b | 0) === 1 && a % 7 < 4 ? B[3] : B[4]));
      inkT(20, 0, 24, 17, 10, (a) => (a > 2.7 ? B[4] : B[3]));
    },
    spots: { cat: [10, 9, 3] },
  },
  bowl: {
    n: '猫饭碗',
    w: 15,
    d: 8,
    h: 3,
    x: 44,
    y: 146,
    soft: 1,
    draw(s) {
      const { mint: M, red: R, blue: B, wood: W, brass: Y } = TONE;
      inkT(-1, -1, 16, 9, 0, (a, b) => (a < 1 || b < 1 || a > 16 || b > 9 ? M[2] : ((a | 0) + (b | 0)) % 4 ? M[3] : M[4]));
      keg(4, 4, 0, 3, 5, R, (e, f) => (s.food ? (hash((e * 9) | 0, (f * 7) | 0) > 0.55 ? Y[2] : W[2]) : R[1]));
      keg(12, 4, 0, 3, 5, B, (e, f) => (e < -0.1 && f < 0 ? B[5] : B[4]));
    },
    stand: [8, 14, 3],
  },
  books: {
    n: '书堆',
    w: 13,
    d: 11,
    h: 14,
    x: 112,
    y: 40,
    draw() {
      pile(0, 1, 0, 7, 5);
    },
  },
  plant: {
    n: '龟背竹',
    w: 12,
    d: 12,
    h: 34,
    x: 28,
    y: 30,
    draw() {
      const { cream: C, red: R, leaf: L, wood: W } = TONE;
      const [s, y0] = keg(6, 6, 0, 10, 8, C, (e, f) => (hash((e * 8) | 0, (f * 5) | 0) > 0.7 ? W[1] : W[0]), (e, v) =>
        v === 6 || v === 3 ? R[e > 0.3 ? 2 : 3] : v > 3 && v < 6 && Math.round(e * 8 + 20) % 4 < 2 ? R[4] : 0,
      );
      const y = y0 - 10;
      for (const [k, n] of [
        [-1, 17],
        [0, 22],
        [1, 18],
        [-2, 9],
        [2, 10],
      ])
        for (let i = 0; i < n; i++) dot1(s + Math.round((k * i * i) / 40), y - i, i < 5 ? L[1] : L[2]);
      // 龟背竹的裂口叶子：叶脉亮，下半边暗
      const leaf = [
        '...llll....',
        '..lgggggl..',
        '.lgg.gg.gg.',
        'lgggvggggg.',
        'gg.gvgg..gd',
        'ggggvggggd.',
        '.g.dvd.ggd.',
        '.ddgvggdd..',
        '...dvdd....',
        '....d......',
      ];
      for (const [a, b, f, k] of [
        [-8, 0, 0, 0],
        [9, -1, 1, 0],
        [-10, -11, 0, 1],
        [10, -12, 1, 1],
        [0, -19, 0, 1],
      ]) {
        const im = sprite(leaf, { l: L[3 + k], g: L[2 + k], v: L[4 + k], d: L[1] }, !!f);
        tintLineOn(im);
        P.g.drawImage(im, s + a - 5, y + b - 5);
      }
    },
    stand: [6, 18, 3],
  },
  stove: {
    n: '煤油炉',
    w: 18,
    d: 15,
    h: 28,
    x: 26,
    y: 106,
    draw() {
      const { ink: K, sage: G, brass: Y, orange: O, steel: S } = TONE;
      keg(9, 7.5, 0, 3, 11, K, K[2]);
      const [s, y] = keg(9, 7.5, 3, 17, 9, G, K[2], (e, v) => (v === 15 || v === 1 ? Y[e < -0.3 ? 4 : e < 0.4 ? 3 : 2] : v === 14 ? G[1] : 0));
      // 火光小窗：外圈铜框，里面的火一层层变亮
      bar(s - 6, y - 10, 12, 12, Y[2]);
      bar(s - 6, y - 10, 12, 1, Y[4]);
      bar(s - 6, y - 10, 1, 12, Y[3]);
      bar(s - 5, y - 9, 10, 10, '#4a1626');
      for (let i = 0; i < 10; i++) {
        const h = 5 + Math.round(3 * Math.abs(Math.sin(i * 1.3 + 0.6)));
        bar(s - 5 + i, y + 1 - h, 1, h, O[1]);
        bar(s - 5 + i, y + 2 - h, 1, h - 1, O[2]);
        bar(s - 5 + i, y + 1 - (h >> 1), 1, h >> 1, O[3]);
        bar(s - 5 + i, y + 1 - (h >> 2), 1, h >> 2, O[5]);
      }
      for (const i of [-3, 0, 3]) bar(s + i, y - 9, 1, 10, S[1]);
      bar(s - 5, y - 5, 10, 1, S[1]);
      // 黄铜水壶
      const pot = [
        '....kkkkk......',
        '...kw....k.....',
        '..k..kk...k....',
        '..k.kfek..k....',
        '..kkkeedkkk....',
        '.kfhfeeeedk.k.k',
        'kfhhfeeeeddkfek',
        'kfhfeeeeeddeedk',
        'kffeeeeeeddedk.',
        'kefeeeeeedddk..',
        '.kdddddddcck...',
        '..kkkkkkkkk....',
      ];
      stamp(10, 7.5, 16, pot, { k: Y[0], w: K[4], h: Y[5], f: Y[4], e: Y[3], d: Y[2], c: Y[1] });
    },
    stand: [8, 22, 3],
  },
  guitar: {
    n: '吉他',
    w: 8,
    d: 13,
    h: 42,
    x: 1,
    y: 30,
    draw() {
      const { wood: W, brass: Y, red: R, cream: C, orange: O } = TONE;
      const G = [
        '....kkkkk....',
        '....khgHk....',
        '...wkhgHkw...',
        '....khgHk....',
        '...wkhgHkw...',
        '....khgHk....',
        '.....kkk.....',
        ...Array.from({ length: 13 }, (_, i) => (i % 3 === 1 ? '.....nwn.....' : '.....nsn.....')),
        '...kknsnkk...',
        '..kffnsneek..',
        '..kfensneek..',
        '..keensnedk..',
        '...keensdk...',
        '...kernrdk...',
        '..kferhhredk.',
        '.kffehhhredk.',
        'kfeerhhhreedk',
        'kfeeerrreeddk',
        'kfeebbbbbeddk',
        'kfeeesseeeddk',
        '.keeeeeedddk.',
        '..kkkkkkkkk..',
      ];
      stamp(4, 7, -3, G, { k: W[0], h: '#3a1a2c', H: W[1], g: W[2], w: C[5], n: W[1], s: C[4], f: Y[4], e: O[3], d: W[2], b: W[0], r: R[1] });
    },
    stand: [18, 8, 2],
  },
  basket: {
    n: '衣服篮',
    w: 17,
    d: 14,
    h: 16,
    x: 168,
    y: 11,
    draw() {
      const { card: B, cream: C, blue: U, red: R } = TONE;
      // 藤编：一格压一格
      const weave = (b) => (u, v) =>
        v > 7 ? B[b + 1] : v % 3 === 0 ? B[b - 2] : ((u >> 1) + ((v / 3) | 0)) % 2 ? B[b] : v % 3 === 2 ? B[b + 1] : B[b - 1];
      inkL(0, 14, 0, 17, 10, weave(3));
      inkR(17, 14, 0, 14, 10, weave(2));
      inkT(0, 0, 17, 14, 10, (a, b) => (Math.min(a, b, 17 - a, 14 - b) < 1.3 ? B[5] : B[0]));
      // 没叠的衣服：软软的，有褶
      const cloth = (x, y, w, d, h, r, k) => {
        inkL(x, y + d, 10, w, h, (u, v) => r[v === h - 1 ? 4 : (u + k) % 4 === 0 ? 1 : 3]);
        inkR(x + w, y + d, 10, d, h, (u, v) => r[v === h - 1 ? 3 : (u + k) % 4 === 0 ? 1 : 2]);
        inkT(x, y, x + w, y + d, 10 + h, (a, b) => r[noise(a / 3 + k, b / 2) > 0.6 ? 2 : b > d - 1.3 ? 5 : 4]);
      };
      cloth(1, 1, 9, 8, 3, C, 0);
      cloth(6, 4, 9, 8, 4, U, 1);
      cloth(2, 7, 8, 5, 5, R, 2);
      inkL(3, 14, 4, 4, 8, (u, v) => (v < 1 && (u === 0 || u === 3) ? 0 : R[u === 3 ? 2 : v < 2 ? 4 : 3]));
      inkL(11, 14, 6, 4, 5, (u, v) => U[u === 3 ? 1 : v < 1 ? 5 : 3]);
    },
    stand: [-6, 8, 0],
  },
  books2: {
    n: '漫画堆',
    w: 24,
    d: 11,
    h: 20,
    x: 156,
    y: 66,
    draw() {
      pile(12, 1, 0, 9, 17);
      pile(0, 1, 0, 5, 12);
    },
  },
  books3: {
    n: '杂志堆',
    w: 13,
    d: 11,
    h: 10,
    x: 80,
    y: 140,
    draw() {
      pile(0, 1, 0, 4, 44);
      keg(6, 6, 8, 4, 4, TONE.cream, TONE.walnut[1], (e, v) => (v === 2 ? TONE.red[3] : 0));
    },
  },
  kitchen: {
    n: '小厨房',
    w: 28,
    d: 17,
    h: 40,
    x: 112,
    y: 1,
    draw() {
      const { wood: W, cream: C, steel: S, ink: K, brass: Y, leaf: L, red: R, orange: O, blue: B } = TONE;
      crate(0, 0, 0, 28, 17, 25, W, {
        l: (u, v) => {
          if (v < 2) return W[0];
          const a = (u - 1) % 13;
          if (u < 1 || u > 26 || v > 22) return W[2];
          if (!a || a === 12 || v === 2) return W[a === 12 ? 1 : 2];
          if (v === 22 || a === 1) return W[4];
          if (a === (u < 14 ? 10 : 2) && v > 13 && v < 18) return Y[v === 17 ? 5 : 3];
          if (a > 2 && a < 10 && v > 4 && v < 20 && (a === 3 || v === 19)) return W[2]; // 凹进去的门板
          return across(grain(W, 3, 24, 4, 4))(u, v);
        },
        r: across(grain(W, 2, 25, 6, 5)),
      });
      crate(-1, 0, 25, 30, 18, 2, C, { t: (a, b) => (a < 1 || b < 1 ? C[2] : (a | 0) % 6 === 0 || (b | 0) % 6 === 0 ? C[3] : C[4]) });
      inkL(-1, 18, 25, 30, 2, (u, v) => C[v ? 5 : 2]);
      inkR(29, 18, 25, 18, 2, (u, v) => C[v ? 4 : 1]);
      // 水槽：后沿和左沿照不到光
      inkT(1, 2, 13, 14, 27, (a, b) => {
        const e = Math.min(a, b, 12 - a, 12 - b);
        if (e < 1) return S[5];
        if (a < 3.5 || b < 3.5) return S[1];
        return Math.hypot(a - 7, b - 7) < 1.3 ? K[1] : e < 2 ? S[4] : S[2];
      });
      // 弯管水龙头
      const [fs, fy] = at(6, 3, 27);
      bar(fs, fy - 11, 2, 11, S[4]);
      bar(fs + 1, fy - 11, 1, 11, S[2]);
      bar(fs - 5, fy - 12, 6, 2, S[5]);
      bar(fs - 5, fy - 11, 5, 1, S[2]);
      bar(fs - 6, fy - 11, 2, 4, S[4]);
      bar(fs - 6, fy - 8, 2, 1, S[1]);
      bar(fs + 2, fy - 3, 3, 1, R[3]);
      bar(fs - 1, fy - 1, 4, 1, S[1]);
      // 单口灶和雪平锅
      crate(15, 3, 27, 12, 12, 2, K, { l: (u, v) => (v && u === 5 ? R[4] : K[v ? 2 : 1]) });
      keg(21, 9, 29, 6, 7, Y, (e, f) => {
        const h = hash((e * 7 + 20) | 0, (f * 4 + 20) | 0);
        return h > 0.8 ? L[3] : h > 0.62 ? O[3] : h < 0.15 ? C[5] : Y[4];
      }, (e, v) => (v === 3 && Math.round(e * 7 + 14) % 3 === 0 ? Y[4] : 0));
      crate(20, 14, 33, 2, 7, 1, W);
      // 刚洗好的碗
      for (const [x, r] of [
        [3, C],
        [7, B],
        [11, C],
      ])
        keg(x, 15, 27, 3, 3, r, r[2]);
    },
    stand: [14, 24, 3],
  },
  tower: {
    n: '猫爬架',
    w: 20,
    d: 18,
    h: 54,
    x: 116,
    y: 60,
    draw() {
      const { card: B, cream: C, red: R, sage: G, ink: K } = TONE;
      // 绒布面：细碎的深浅
      const plush = (b) => (u, v) => C[noise(u * 0.8, v * 0.8) > 0.62 ? b - 1 : b];
      crate(0, 0, 0, 20, 18, 3, C, { l: plush(3), r: plush(2), t: plush(4) });
      const rope = (x, y, z, h) => {
        inkL(x, y + 4, z, 4, h, (u, v) => (v % 2 ? B[u ? 3 : 2] : B[u < 2 ? 5 : 4]));
        inkR(x + 4, y + 4, z, 4, h, (u, v) => (v % 2 ? B[1] : B[u > 2 ? 2 : 3]));
      };
      rope(2, 2, 3, 40);
      rope(14, 12, 3, 17);
      crate(8, 6, 20, 12, 12, 3, C, { t: plush(4) });
      // 小窝：圆拱门，里面有软垫
      crate(1, 6, 3, 10, 11, 11, B, {
        l: (u, v) => {
          const a = Math.hypot(u - 4.5, Math.max(0, v - 4));
          return a < 3.2 ? (v < 2 ? R[3] : v < 3 ? R[2] : K[1]) : a < 4.2 ? B[5] : noise(u, v) > 0.6 ? B[2] : B[3];
        },
        r: (u, v) => B[noise(u + 9, v) > 0.6 ? 1 : 2],
        t: (a, b) => B[noise(a, b) > 0.6 ? 3 : 4],
      });
      crate(-1, -1, 43, 15, 14, 3, C, { l: plush(3), r: plush(2) });
      inkT(0, 0, 13, 12, 46, (a, b) => {
        const e = Math.min(a, b, 13 - a, 12 - b);
        return e < 1 ? R[5] : e < 2 ? R[3] : ((a | 0) + (b | 0)) % 5 === 0 ? R[4] : R[3];
      });
      // 垂下来的毛球
      const [s, y] = at(13, 13, 43);
      bar(s, y, 1, 9, C[2]);
      stamp(13, 13, 31, ['.gg.', 'lggd', 'ggdd', '.dd.'], { l: G[5], g: G[3], d: G[1] });
    },
    spots: { cat: [7, 7, 47] },
    stand: [10, 25, 3],
  },
};

function blanket(up = 0) {
  const { blue: B, cream: C, brass: Y } = TONE,
    z = 4,
    h = 3 + up,
    top = z + h;
  inkL(-1, 62, z, 44, h, (u, v) => (v === h - 1 ? B[4] : !v ? B[1] : u % 9 === 4 ? B[1] : B[3]));
  inkR(43, 62, z, 46, h, (u, v) => (u > 40 ? C[v ? 3 : 1] : v === h - 1 ? B[3] : !v ? B[0] : u % 9 === 4 ? B[0] : B[2]));
  inkT(-1, 16, 43, 62, top, (a, b) => {
    // 翻过来的白边
    if (b < 6) return b > 5 ? C[2] : b < 1 ? C[5] : noise(a / 5, b) > 0.7 ? C[3] : C[4];
    if (b < 7) return B[1];
    if (a > 42.7 || b > 44.7) return B[4];
    // 小花布：花心黄、四瓣白，隔行错开；绗缝线把被子分成一格一格
    a |= 0;
    const q = (b | 0) - 10,
      row = Math.floor(q / 9),
      c = mod(a + (row & 1) * 6, 12) - 5,
      d = mod(q, 9) - 4;
    if (Math.abs(c) + Math.abs(d) < 2) return c || d ? C[4] : Y[3];
    if (Math.abs(c) === 1 && Math.abs(d) === 1) return B[3];
    if (mod(q, 9) === 8) return B[1];
    if (mod(q, 9) === 0) return B[3];
    return a > 34 ? B[3] : B[2];
  });
  // 搭在被角的毯子：条纹、流苏
  inkL(1, 58, top, 13, 2, (u, v) => (v ? Y[4] : u % 2 ? Y[3] : 0));
  inkR(14, 58, top, 12, 2, (u, v) => Y[v ? 3 : 1]);
  inkT(1, 46, 14, 58, top + 2, (a, b) => {
    const k = (b | 0) % 6;
    return k === 2 ? C[5] : k === 4 ? TONE.red[3] : a > 11.8 ? Y[5] : (a | 0) % 3 ? Y[3] : Y[4];
  });
}

// 随手放在地上的小东西，不挡路。只画一次，之后整张贴
let litterC = null;
function paintLitter() {
  const X = ROOM.d + 20,
    Y = 40;
  if (!litterC) {
    const keep = { ...P };
    litterC = canvas(ROOM.w + ROOM.d + 40, ((ROOM.w + ROOM.d) >> 1) + 80);
    use(litterC, X, Y);
    strew();
    mute(litterC);
    Object.assign(P, keep);
  }
  P.g.drawImage(litterC.canvas, P.ox - X, P.oy - Y);
}
function strew() {
  const { cream: C, red: R, leaf: L, brass: Y, blue: B, mint: M, ink: K, steel: S } = TONE;
  const soft = 'rgba(60,24,50,.25)';
  // 杂志：标题、封面图、底下一行小字
  const mag = (x, y, r) => {
    flat(x + 1, y + 1, x + 11, y + 13, 0, soft);
    inkT(x, y, x + 10, y + 12, 0, (a, b) => {
      a |= 0;
      b |= 0;
      if (a === 9 || b === 11) return C[2];
      if (b < 3) return b === 1 && a > 0 && a < 7 ? C[5] : r[2];
      if (b > 3 && b < 9 && a > 0 && a < 8) return Math.hypot(a - 5, b - 6) < 1.6 ? Y[4] : b > 6 ? r[2] : r[4];
      return b === 9 && a > 0 && a < 6 ? C[1] : C[4];
    });
  };
  mag(118, 90, R);
  mag(123, 96, L);
  mag(92, 56, Y);
  mag(40, 128, B);
  // 零食袋、空罐子、揉成团的纸
  crate(98, 112, 0, 7, 5, 3, R, { t: (a) => (a < 1 || a > 5 ? Y[3] : a > 2 && a < 5 ? Y[4] : R[3]) });
  keg(50, 101, 0, 6, 2, R, S[4], (e, v) => (v === 3 ? C[5] : 0));
  keg(45, 99, 0, 6, 2, M, S[4], (e, v) => (v === 3 ? C[5] : 0));
  for (const [x, y] of [
    [74, 30],
    [79, 33],
    [70, 34],
  ])
    stamp(x, y, -2, ['.lww.', 'lwwcw', 'wcwwd', '.wdd.'], { l: C[5], w: C[4], c: C[2], d: C[1] });
  // 袜子
  const sock = (x, y, r) => {
    inkT(x, y, x + 6, y + 4, 0, (a) => (a < 1 ? C[4] : r[3]));
    inkT(x + 4, y + 2, x + 8, y + 8, 0, (a, b) => (b > 5 ? r[4] : r[2]));
  };
  sock(130, 46, L);
  sock(128, 74, C);
  // 拖鞋
  for (const y of [DOOR.y + 5, DOOR.y + 11]) {
    flat(14, y + 1, 24, y + 5, 0, soft);
    inkT(14, y, 23, y + 4, 0, (a, b) => (a < 1 || b > 3 ? R[1] : C[3]));
    inkT(18, y, 23, y + 4, 1, (a, b) => (a > 4 ? R[5] : b > 3 ? R[2] : a < 1 ? R[4] : R[3]));
  }
  // 毛线球
  stamp(94, 150, -2, ['..kkkk..', '.kfheek.', 'kfeedefk', 'khedeedk', 'kedeeddk', '.kdeddk.', '..kkkk..'], {
    k: R[1],
    f: R[5],
    h: C[5],
    e: '#f08a9a',
    d: '#c85a78',
  });
  for (let i = 0; i < 16; i++) dot1(92 - 148 + P.ox - i, ((92 + 148) >> 1) + P.oy + 2 + Math.round(Math.sin(i * 0.7) * 2), '#e07a90');
  // 游戏手柄，线连着老电视
  for (let i = 0; i < 17; i++)
    dot1(25 - 62 + P.ox + i, ((25 + 62) >> 1) + P.oy + Math.round(i * 0.35 + Math.sin(i * 0.6) * 1.5), K[2]);
  flat(37, 55, 43, 65, 0, soft);
  crate(36, 54, 0, 6, 10, 2, C, {
    t: (a, b) => {
      a |= 0;
      b |= 0;
      return (b < 4 && b > 0 && a === 2) || (b === 2 && a > 0 && a < 4) ? K[1] : b === 6 && a > 1 ? R[3] : b === 8 && a > 1 && a < 4 ? R[3] : C[4];
    },
  });
  // 从电脑桌拖出来的电线
  for (let i = 0; i < 26; i++) dot1(24 - 26 + P.ox - i, 25 + P.oy + (i >> 1) + Math.round(Math.sin(i * 0.4) * 2), K[2]);
}

// 基地里的家具。写法和小屋的 ITEMS 一样，多两样：live 画会动的部分，tap 点了做什么
const steel = (x, y, w, d, z, h) => q3(x, y, w, d, z, h, '#8a93ae', '#5f6880', '#474f66');
const dark = (x, y, w, d, z, h) => q3(x, y, w, d, z, h, '#4a4e64', '#30334a', '#232639');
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
  dark(0, 0, 18, 20, 0, 70);
  q3(0, 0, 18, 20, 70, 1, '#6a7090', '#5a6080', '#3a3f58');
  const b = { x0: 0, x1: 18, y0: 0, y1: 20 };
  for (let k = 0; k < 10; k++) {
    const z = 4 + k * 6.5;
    sideL(1, 20, 0, z | 0, 16, 5, k % 4 === n ? '#5a6480' : '#3f445c');
    sideL(1, 20, 0, (z | 0) + 4, 16, 1, '#6a7290');
    if (k % 4 === n) for (let i = 0; i < 5; i++) sideL(2 + i * 2, 20, 0, (z | 0) + 1, 1, 2, '#232639');
    else sideL(2, 20, 0, (z | 0) + 1, 6, 2, '#262a3c');
  }
  // 侧面散热孔
  for (let v = 10; v < 64; v += 3) for (let u = 4; u < 17; u += 3) face(b, 'r', u, v, 2, 1, '#171a28');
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

const HIDE_ITEMS = {
  console: {
    n: '控制台',
    w: 106,
    d: 22,
    h: 26,
    x: 40,
    y: 3,
    draw() {
      // 两头是柜子，中间是主机和线
      steel(1, 1, 16, 19, 0, 20);
      steel(88, 1, 17, 19, 0, 20);
      for (const x of [2, 89])
        for (const z of [2, 8, 14]) {
          sideL(x, 20, 0, z, 14, 5, '#727c98');
          sideL(x + 5, 20, 0, z + 2, 4, 1, '#30334a');
        }
      for (const [x, c] of [
        [22, '#3fe0ff'],
        [34, '#ff4f9a'],
        [66, '#a46bff'],
      ]) {
        dark(x, 3, 9, 16, 0, 17);
        sideL(x + 1, 19, 0, 2, 1, 13, c);
        for (let z = 4; z < 14; z += 3) sideL(x + 4, 19, 0, z, 4, 1, '#565c78');
      }
      P.g.fillStyle = '#16182a';
      for (let n = 0; n < 6; n++)
        for (let i = 0; i < 12; i++)
          sideL(46 + n * 3 + Math.round(Math.sin(i * 0.5 + n)), 12, 0, 6 + i, 1, 1, n & 1 ? '#c04a90' : '#2f9ab0');
      q3(0, 0, 106, 22, 20, 3, '#5d6580', '#3f465e', '#2f354a');
      sideL(0, 22, 0, 22, 106, 1, '#9aa4c0');
      for (let x = 6; x < 104; x += 14) flat(x, 1, x + 1, 21, 23, '#525a74');
      // 主键盘、副键盘、拆开的键盘
      const kb = (x, w, c, e, cap) => {
        q3(x, 12, w, 7, 23, 1, c, e, e);
        for (let a = x + 1; a < x + w - 1; a += 2)
          for (const y of [13, 15, 17]) flat(a, y, a + 1, y + 1, 24, cap[(a + y) % cap.length]);
      };
      kb(39, 24, '#2a2c40', '#1c1e2e', ['#ff6ab0', '#6ae8e0', '#c8c0e8', '#c8c0e8']);
      kb(68, 14, '#e8e4d8', '#b8b2a4', ['#a8a090', '#a8a090', '#d9705f']);
      q3(65, 14, 2, 3, 23, 1, '#fff', '#ccc', '#aaa');
      // 调音台：推子和旋钮
      q3(84, 6, 20, 14, 23, 4, '#3a3e54', '#2a2d40', '#1e2030');
      for (let i = 0; i < 6; i++) {
        flat(86 + i * 3, 8, 87 + i * 3, 13, 27, '#14161f');
        const y = 8 + ((hash(i, 121) * 4) | 0);
        flat(85 + i * 3, y, 88 + i * 3, y + 1, 27, '#ffd23f');
        flat(86 + i * 3, 15, 88 + i * 3, 17, 27, ['#ff6a5a', '#4dffb8', '#3fe0ff'][i % 3]);
      }
      // 旧 CRT 终端
      q3(3, 3, 19, 14, 23, 15, '#d8d0bc', '#c0b6a0', '#9a917e');
      sideL(5, 17, 0, 25, 15, 12, '#2a2c34');
      for (const q of gadgetsOn('console')) q.paint?.();
      // 咖啡、能量饮料、耳机、小花的摆件
      cyl(34, 16, 23, 5, 2.6, ['#ff8ac0', '#e0509a', '#a83a74'], '#3a2018');
      cyl(64, 6, 23, 7, 1.8, ['#8dff9a', '#3fc060', '#2a8a48'], '#dfe6ea');
      cyl(69, 5, 23, 7, 1.8, ['#8dff9a', '#3fc060', '#2a8a48'], '#dfe6ea');
      q3(50, 4, 9, 5, 23, 2, '#2a2c40', '#1c1e2e', '#141624');
      flat(51, 5, 53, 8, 25, '#ff6ab0');
      flat(56, 5, 58, 8, 25, '#ff6ab0');
    },
    live(g, i, ox, oy) {
      const c = crtC,
        t = base.t;
      c.fillStyle = '#04180e';
      c.fillRect(0, 0, 13, 10);
      c.fillStyle = '#5dff9a';
      const n = Math.floor(t * (base.hack ? 9 : 2));
      for (let y = 0; y < 5; y++) c.fillRect(1, 1 + y * 2, 2 + ((hash(y + n, 5) * 10) | 0), 1);
      if (t % 0.8 < 0.4) c.fillRect(1, 9, 2, 1);
      blitFace(g, c.canvas, 'l', i.x + 6, i.y + 17, 26, ox, oy);
      for (let k = 0; k < 7; k++)
        led(
          g,
          i,
          ox,
          oy,
          86 + k * 2.4,
          20,
          24,
          k / 7 < 0.3 + noise(t * 6, 4) * 0.8 ? (k > 4 ? '#ff5a4a' : '#4dffb8') : '#24303a',
          1,
          1,
        );
      // 咖啡的热气
      g.fillStyle = '#fff';
      for (let k = 0; k < 4; k++) {
        const u = (t * 0.5 + k / 4) % 1;
        g.globalAlpha = 0.35 * (1 - u);
        g.fillRect(
          Math.round(i.x + 34 - i.y - 16 + Math.sin(u * 6 + k) * 2) + ox,
          Math.round((i.x + 34 + i.y + 16) / 2 - 30 - u * 11) + oy,
          1,
          2,
        );
      }
      g.globalAlpha = 1;
    },
    spots: { cat: [76, 8, 23] },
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
      q3(6, 5, 3, 3, 1, 7, '#30334a', '#30334a', '#232639');
      for (const [a, b, w, d] of [
        [0, 6, 15, 2],
        [6, 0, 2, 13],
      ])
        q3(a, b, w, d, 0, 1, '#4a4e64', '#30334a', '#232639');
      q3(0, 0, 14, 13, 7, 3, '#ff6ab0', '#b83a7c', '#8a2a5e');
      flat(2, 2, 12, 11, 10, '#3a2f4e');
      flat(6, 2, 8, 11, 10, '#ff6ab0');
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
      paintRack(2);
      // 小花的软垫，机柜顶上最暖和
      q3(2, 4, 14, 13, 71, 2, '#ffb0d0', '#d87aa4', '#b05a84');
      flat(4, 6, 14, 15, 73, '#ffd0e4');
    },
    live: (g, i, ox, oy) => rackLights(g, i, ox, oy, 2),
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
      for (const [x, y] of [
        [1, 2],
        [22, 2],
        [1, 50],
        [22, 50],
        [22, 26],
      ])
        q3(x, y, 2, 2, 0, 7, '#8a93ae', '#5f6880', '#474f66');
      q3(0, 0, 26, 54, 7, 2, '#7a8a5c', '#5d6b45', '#475235');
      // 睡袋、枕头
      q3(2, 14, 22, 38, 9, 4, '#e8804a', '#b85c30', '#944524');
      for (let y = 20; y < 52; y += 6) flat(2, y, 24, y + 1, 13, '#c96a38');
      flat(12, 14, 14, 52, 13, '#ffd0a0');
      q3(4, 2, 18, 10, 9, 4, '#dfe6f0', '#b4bfd0', '#94a0b4');
      flat(6, 4, 14, 9, 13, '#f4f8ff');
      q3(17, 5, 6, 7, 13, 1, '#3a3f58', '#2a2e42', '#1e2132');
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
      q3(0, 0, 20, 22, 0, 50, '#f4f8ff', '#c03a52', '#d8455f');
      const b = { x0: 0, x1: 20, y0: 0, y1: 22 };
      face(b, 'r', 1, 18, 20, 30, '#f0fbff');
      face(b, 'r', 2, 43, 18, 4, '#d8455f');
      for (const [u, v, w, h] of [
        [4, 44, 5, 1],
        [4, 46, 5, 1],
        [4, 45, 1, 1],
        [8, 45, 1, 1],
        [11, 44, 2, 3],
        [14, 44, 4, 1],
        [14, 46, 3, 1],
      ])
        face(b, 'r', u, v, w, h, '#fff');
      const C = ['#e8405a', '#3f8ae0', '#3fc060', '#ffb03f', '#a46bff', '#6a4a3a', '#ff7ab0', '#3fd0d0'];
      for (let r = 0; r < 3; r++) {
        face(b, 'r', 2, 19 + r * 8, 18, 1, '#9ab0bc');
        for (let k = 0; k < 6; k++) {
          face(b, 'r', 3 + k * 3, 20 + r * 8, 2, 5, C[(k + r * 3) % 8]);
          face(b, 'r', 3 + k * 3, 23 + r * 8, 2, 1, '#fff');
        }
      }
      face(b, 'r', 2, 3, 12, 7, '#4a1a28');
      face(b, 'r', 3, 4, 10, 3, '#1a0c14');
      face(b, 'r', 16, 8, 3, 8, '#2a2e40');
      face(b, 'r', 17, 13, 1, 2, '#4dffb8');
      face(b, 'r', 2, 13, 12, 2, '#fff');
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
      for (const [x, y] of [
        [1, 1],
        [36, 1],
        [1, 16],
        [36, 16],
      ])
        steel(x, y, 3, 3, 0, 16);
      steel(2, 3, 36, 14, 4, 1);
      q3(6, 5, 10, 9, 5, 6, '#c9a06a', '#a07a48', '#84623a');
      q3(20, 5, 12, 9, 5, 4, '#5a6480', '#424a62', '#33394e');
      q3(0, 0, 40, 20, 16, 2, '#7a5a48', '#94705a', '#5a4234');
      // 机身：木盒、转子、灯板、圆键
      q3(8, 3, 25, 14, 18, 6, '#33303f', '#8a5636', '#6e4229');
      q3(8, 3, 25, 5, 24, 5, '#4a4656', '#3a3646', '#2a2734');
      for (let k = 0; k < 4; k++) {
        q3(11 + k * 5, 4, 3, 3, 29, 3, '#e8d8a8', '#c0a868', '#94804a');
        sideL(11 + k * 5, 7, 0, 30, 3, 1, '#5a4a2a');
      }
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 8; k++)
          flat(10 + k * 3 - (r & 1), 9 + r * 2.5, 12 + k * 3 - (r & 1), 10.5 + r * 2.5, 24, '#e8e0cc');
      // 纸带和密码本
      for (const q of gadgetsOn('cipher')) q.paint?.();
      flat(34, 6, 39, 14, 18, '#3f7a6a');
      flat(35, 8, 38, 9, 18, '#ffe07a');
      sideL(3, 20, 0, 9, 4, 7, '#f4ead8');
      sideL(3, 20, 0, 5, 3, 4, '#f4ead8');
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
    tap: (i, then) =>
      then(() =>
        note(
          pick([
            '转子咔咔转了一格，纸带吐出一串乱码',
            '机器还缺一把钥匙，下次再修好它',
            '密码本第一页写着：小花的生日',
          ]),
        ),
      ),
  },
  arcade: {
    n: '街机',
    w: 18,
    d: 20,
    h: 50,
    x: 166,
    y: 66,
    draw() {
      const b = { x0: 0, x1: 18, y0: 0, y1: 20 };
      q3(0, 0, 18, 20, 0, 20, '#3a2f5e', '#5a3f9a', '#3f2c72');
      q3(0, 0, 18, 12, 20, 30, '#4a3a7a', '#5a3f9a', '#3f2c72');
      sideL(1, 12, 0, 43, 16, 6, '#ff5fa8');
      glyphs('HANA', 1, (u, v, w, h) => sideL(2 + u, 12, 0, 48 - v - 1, w, h, '#fff'));
      sideL(2, 12, 0, 27, 14, 14, '#14121f');
      // 摇杆和按钮
      q3(0, 11, 18, 9, 20, 2, '#2a2440', '#ff5fa8', '#b03f78');
      q3(4, 14, 2, 2, 22, 4, '#ff4a5a', '#ff4a5a', '#c0303f');
      for (const [x, c] of [
        [9, '#ffd23f'],
        [12, '#4dffb8'],
        [15, '#3fe0ff'],
      ])
        flat(x, 14, x + 2, 16, 22, c);
      sideL(3, 20, 0, 12, 4, 5, '#1c1430');
      sideL(10, 20, 0, 12, 4, 5, '#1c1430');
      sideL(4, 20, 0, 14, 1, 2, '#ffd23f');
      sideL(11, 20, 0, 14, 1, 2, '#ffd23f');
      for (let i = 0; i < 8; i++) face(b, 'r', 3 + i, 4 + i * 2, 3, 2, i & 1 ? '#ff5fa8' : '#3fe0ff');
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
      cyl(12, 12, 0, 2, 12, ['#d8a86a', '#b98448', '#8f6232'], '#d8a86a');
      cyl(12, 12, 2, 7, 7.5, ['#4a4e64', '#30334a', '#232639'], null);
      cyl(12, 12, 9, 2, 12, ['#d8a86a', '#b98448', '#8f6232'], '#e0b478');
      const [s, y] = at(12, 12, 11);
      P.g.fillStyle = '#c08e50';
      for (const r of [6, 11])
        for (let a = 0; a < 40; a++) {
          const k = (a / 40) * Math.PI * 2;
          P.g.fillRect(Math.round(s + Math.cos(k) * r * 1.3), Math.round(y + Math.sin(k) * r * 0.65), 1, 1);
        }
      // 披萨盒、贴满贴纸的笔记本、台灯
      q3(3, 9, 11, 11, 11, 1, '#e8dcc4', '#c4b498', '#a89a80');
      for (let j = 0; j < 4; j++) flat(5 + j, 11 + j, 12, 12 + j, 12, j ? '#ffc24a' : '#c9803f');
      flat(9, 13, 10, 14, 12, '#d9402f');
      // MacBook：银色，薄薄一片
      q3(10, 3, 13, 9, 11, 1, '#e4e7ee', '#b8bcc8', '#9a9eac');
      for (let y = 5; y < 8; y++)
        for (let x = 11; x < 22; x += 2) flat(x + (y & 1), y, x + 1 + (y & 1), y + 1, 12, '#3a3f4e');
      flat(14, 9, 19, 11, 12, '#c8ccd6');
      q3(10, 2, 13, 1, 12, 10, '#f4f6fa', '#c8ccd6', '#a8acba');
      sideL(11, 3, 0, 13, 11, 8, '#1a2040');
      sideL(12, 3, 0, 14, 9, 6, '#4a6ae0');
      sideL(12, 3, 0, 17, 5, 3, '#c070e0');
      sideL(15, 3, 0, 14, 6, 2, '#ff9a7a');
      sideL(13, 3, 0, 18, 4, 1, '#fff');
      cyl(18, 15, 11, 6, 1.7, ['#ff8a9a', '#d9405a', '#a02c44'], '#dfe6ea');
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
      cyl(11, 10, 0, 5, 10.5, ['#5fe0d0', '#38b0a8', '#247f80'], '#4fccc0');
      cyl(10, 9, 5, 3, 8.5, ['#7ff0e0', '#46c4ba', '#2c9090'], '#66e0d2');
      const [s, y] = at(8, 7, 9);
      P.g.fillStyle = '#8ffaea';
      P.g.fillRect(s - 6, y - 1, 9, 2);
      P.g.fillStyle = '#2f9a96';
      P.g.fillRect(s - 3, y + 4, 11, 1);
      P.g.fillRect(s, y + 5, 7, 1);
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
      const crate = (x, y, w, d, z, h) => {
        q3(x, y, w, d, z, h, '#c09a64', '#a07a48', '#7f5e36');
        const b = { x0: x, x1: x + w, y0: y, y1: y + d };
        for (const [sd, n, c] of [
          ['l', w, '#7f5e36'],
          ['r', d, '#634826'],
        ]) {
          face(b, sd, 0, z, n, 2, c);
          face(b, sd, 0, z + h - 2, n, 2, c);
          face(b, sd, 0, z, 2, h, c);
          face(b, sd, n - 2, z, 2, h, c);
        }
      };
      crate(0, 0, 23, 21, 0, 17);
      wallText({ x0: 0, x1: 23, y0: 0, y1: 21 }, 'l', 5, 4, 'B7', 2, '#4a3420');
      crate(2, 1, 15, 14, 17, 12);
      flat(5, 4, 14, 12, 29, '#8a6a40');
      // 露出来的旧电路板和天线
      q3(18, 13, 4, 7, 17, 5, '#3f9a6a', '#2f7a52', '#22603f');
      sideL(18, 20, 0, 19, 3, 1, '#ffd23f');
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
      for (const [x, y] of [
        [1, 1],
        [14, 1],
        [1, 10],
        [14, 10],
      ])
        q3(x, y, 2, 2, 0, 2, '#1c1e2e', '#1c1e2e', '#141624');
      q3(0, 0, 18, 13, 2, 17, '#e8505a', '#b8323f', '#94242f');
      for (const z of [4, 9, 14]) {
        sideL(1, 13, 0, z, 16, 4, '#d8404c');
        sideL(5, 13, 0, z + 2, 8, 1, '#f0e0d0');
      }
      flat(1, 1, 17, 12, 19, '#94242f');
      // 烙铁、螺丝刀、万用表
      q3(2, 3, 5, 7, 19, 3, '#ffd23f', '#d8a820', '#b08818');
      flat(3, 4, 6, 6, 22, '#9fd8b0');
      flat(9, 3, 16, 4, 19, '#8a93ae');
      flat(12, 6, 16, 7, 19, '#3fe0ff');
      flat(9, 9, 13, 10, 19, '#c8ced8');
      flat(13, 9, 16, 10, 19, '#ff9a3f');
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
      q3(0, 0, 14, 11, 0, 20, '#3a3a48', '#24242e', '#1a1a22');
      sideL(1, 11, 0, 2, 12, 11, '#4a4a58');
      for (let z = 2; z < 13; z += 2)
        for (let x = 1; x < 13; x += 2) sideL(x + ((z >> 1) & 1), 11, 0, z, 1, 1, '#33333f');
      sideL(1, 11, 0, 14, 12, 4, '#d8b860');
      for (let i = 0; i < 4; i++) sideL(2 + i * 2, 11, 0, 15, 1, 2, '#24242e');
      sideL(1, 11, 0, 13, 12, 1, '#e8e8f0');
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

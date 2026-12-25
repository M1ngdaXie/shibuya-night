// 桌上的小电子产品：对讲机、迷你主机、黑色笔记本。它们跟着家具走，但可以单独点
const GADGETS = [
  {
    id: 'mini',
    on: 'console',
    x: 27,
    y: 11,
    z: 24,
    r: 7,
    paint() {
      // 巴掌大的深灰方盒子，圆角，顶上一个小标志
      const G = TONE.gun;
      crate(21, 5, 23, 12, 11, 4, G, {
        l: (u, v) => (v === 1 && (u === 2 || u === 4 || u === 7) ? G[0] : G[3]),
        t: (x, y) => (Math.hypot(x - 6, y - 5.5) < 1.6 ? G[5] : G[3]),
      });
    },
    live(g, i, ox, oy) {
      led(g, i, ox, oy, 31, 16, 24, base.t % 3 < 2.6 ? '#ffffff' : '#9aa0ac');
    },
    tap: () =>
      goTo(74, 36, () => {
        me.dir = 3;
        const n = Math.max(1, Math.round(performance.now() / 60000));
        note(
          pick([
            `Mac mini 一声不吭，已经连续运行 ${n} 分钟`,
            '巴掌大的小盒子，整面屏幕墙都是它在带',
            '摸了摸 Mac mini，温的。难怪小花老想坐上去',
          ]),
        );
      }),
  },
  {
    id: 'book',
    on: 'reel',
    x: 16,
    y: 5,
    z: 14,
    r: 8,
    tap: () =>
      goTo(74, 112, () => {
        me.dir = 3;
        note('掀开那台黑色的 MacBook');
        setTimeout(() => room.at === 'base' && !os.open && openOS(), 350);
      }),
  },
  {
    id: 'radio',
    on: 'cipher',
    x: 4,
    y: 10,
    z: 26,
    r: 7,
    paint() {
      // 黑色对讲机竖在座充上，长天线、橙色按键
      const { black: K, orange: O } = TONE;
      crate(1, 6, 18, 6, 7, 2, K);
      crate(2, 8, 20, 4, 3, 10, K, {
        l: (u, v) => (v > 5 && v < 9 && u < 3 ? (v === 8 ? '#c8ffd8' : '#7fe0a0') : v < 5 && v % 2 ? K[4] : u === 3 && v > 3 ? O[2] : K[2]),
      });
      crate(2, 8, 30, 1, 1, 9, K);
      crate(5, 8, 30, 1, 1, 2, O);
    },
    live(g, i, ox, oy) {
      const talk = base.talk > base.t;
      led(
        g,
        i,
        ox,
        oy,
        35,
        11,
        30,
        talk ? (base.t % 0.3 < 0.15 ? '#ff3b4e' : '#7a2030') : base.t % 2 < 0.15 ? '#4dff8a' : '#2a4a34',
      );
    },
    tap: () => goTo(124, 80, useRadio),
  },
];
// 按住说话：小花在楼上时，能把它叫下来
function useRadio() {
  me.dir = 3;
  base.talk = base.t + 2.2;
  rumble(0.09, 2200, 0.35, 0.004, 'bandpass');
  rumble(1.3, 1700, 0.1, 0.02, 'bandpass', 0.12);
  rumble(0.12, 2600, 0.3, 0.004, 'bandpass', 1.5);
  emote('dots', me);
  if (cat.at === 'home') {
    base.catIn = Math.min(base.catIn, 3.5);
    note('“小花小花，这里是 B7，收到请回答。”……“喵。”');
    setTimeout(() => sound.mew(0.5), 900);
  } else
    note(
      pick([
        '“沙沙……这里是楼上拉面店，你的面好了，完毕。”',
        '“沙沙……末班车已过涩谷，完毕。”',
        '“沙沙……呼叫 B7，雨还要下一整夜。”',
        '“喂喂，听得到吗？”小花抬头看了看你',
      ]),
    );
}
const gadgetsOn = (id) => GADGETS.filter((q) => q.on === id);
// 屏幕位置点到了哪一件
function pickGadget(s, y) {
  return GADGETS.find((q) => {
    const i = item(q.on),
      X = i.x + q.x,
      Y = i.y + q.y;
    return Math.abs(s - (X - Y)) <= q.r && Math.abs(y - ((X + Y) / 2 - q.z)) <= q.r + 1;
  });
}

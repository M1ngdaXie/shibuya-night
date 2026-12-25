// 桌上的小电子产品：对讲机、迷你主机、银色笔记本。它们跟着家具走，但可以单独点
const GADGETS = [
  {
    id: 'mini',
    on: 'console',
    x: 27,
    y: 11,
    z: 24,
    r: 7,
    paint() {
      // 巴掌大的银色方盒子，圆角，顶上一个小标志
      q3(21.5, 5, 12, 11, 23, 4, '#eef0f4', '#c4c8d0', '#a4a8b4');
      flat(23, 6, 32, 15, 27, '#f8f9fc');
      flat(27, 10, 29, 12, 27, '#8a8f9c');
      sideL(22, 16, 0, 26, 1, 1, '#eef0f4');
      sideL(24, 16, 0, 24, 1, 1, '#5a5f6c');
      sideL(26, 16, 0, 24, 1, 1, '#5a5f6c');
      sideL(28, 16, 0, 24, 1, 1, '#3a3f4c');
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
        note('翻开 MacBook');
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
      q3(1, 6, 6, 7, 18, 2, '#3a3a46', '#26262e', '#1a1a20');
      q3(2, 8, 4, 3, 20, 10, '#4a4c58', '#2c2e38', '#1e2028');
      sideL(2, 11, 0, 26, 3, 3, '#7fe0a0');
      sideL(2, 11, 0, 21, 3, 1, '#5a5d6c');
      sideL(2, 11, 0, 23, 3, 1, '#5a5d6c');
      sideL(5, 11, 0, 24, 1, 3, '#ff8a3f');
      q3(2, 8, 1, 1, 30, 9, '#5a5d6c', '#1a1a20', '#1a1a20');
      q3(5, 8, 1, 1, 30, 2, '#ff8a3f', '#d86a20', '#b05010');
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

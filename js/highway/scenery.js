// 沿途建筑素材

const HB = [];

function buildHighway() {
  if (HB.length) return;
  const g0 = glows.length,
    b0 = beacons.length,
    f0 = flickers.length;
  const mk = (h, low) => {
    const w = 72 + ((sr() * 14) | 0),
      d = 72 + ((sr() * 14) | 0),
      b = {
        l: 'hw',
        x0: -w,
        y0: -d,
        x1: 0,
        y1: 0,
        h,
        p: spick(PAL),
        seed: 1 + ((sr() * 1e6) | 0),
        win: spick(['grid', 'strip', 'tall']),
        lit: 0.35 + sr() * 0.35,
        signs: low
          ? []
          : [
              ['board', 'l', 8, h - 34, spick(['HOTEL', 'MUSIC', 'CLUB', 'RADIO']), 2, spick(NEON)],
              ['blade', 'r', 20, h - 60, spick(['カラオケ', 'ホテル', 'ラーメン']), spick(NEON)],
            ],
      };
    const g = canvas(w + d + 24, h + (w + d) / 2 + 40),
      ox = d + 4,
      oy = h + (w + d) / 2 + 24;
    use(g, ox, oy);
    drawBuilding(b);
    HB.push({ c: g.canvas, ox, oy, w, d, low });
  };
  seed = 4242;
  for (const h of [120, 150, 175, 200, 138, 230, 165, 190]) mk(h);
  for (const h of [30, 38, 34, 42]) mk(h, true);
  glows.length = g0;
  beacons.length = b0;
  flickers.length = f0;
}

const towerC = (() => {
  // 东京塔
  const g = canvas(110, 300);
  for (let y = 0; y < 285; y++) {
    const k = y / 285,
      w = k < 0.2 ? 1 : 1.5 + (k - 0.2) ** 2.1 * 66,
      yy = y + 8,
      c = Math.floor(y / 26) % 3 === 1 ? '#fff0dc' : '#ff6a2a';
    g.fillStyle = c;
    g.fillRect((55 - w - 1) | 0, yy, k > 0.5 ? 4 : 2, 1);
    g.fillStyle = '#c23f1c';
    g.fillRect((55 + w - 2) | 0, yy, k > 0.5 ? 4 : 2, 1);
    if (w > 4) {
      const p = (y % ((w * 1.4) | 0)) / ((w * 1.4) | 0);
      g.fillStyle = '#ff9a4a';
      g.fillRect((55 - w + p * w * 2) | 0, yy, 2, 1);
      g.fillStyle = '#e0561f';
      g.fillRect((55 + w - p * w * 2) | 0, yy, 2, 1);
      if (y % 13 === 0) {
        g.fillStyle = '#ffc07a';
        g.fillRect((55 - w) | 0, yy, w * 2, 1);
      }
    }
  }
  g.fillStyle = '#fff4d8';
  g.fillRect(48, 88, 14, 6);
  g.fillRect(38, 168, 34, 9);
  g.fillStyle = '#ff6a2a';
  g.fillRect(48, 94, 14, 2);
  g.fillRect(38, 177, 34, 2);
  g.fillStyle = '#5a7fc0';
  for (let i = 40; i < 71; i += 3) g.fillRect(i, 171, 2, 3);
  g.fillStyle = '#ff3b4e';
  g.fillRect(54, 5, 3, 3);
  return g.canvas;
})();

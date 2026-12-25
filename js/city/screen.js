// 转角大屏幕的动画

const CAT = ['#.......#', '##.....##', '#########', '#########', '##.###.##', '#########', '####.####', '.#######.'];

function drawScreen(t) {
  if (drawTakeover(t)) return;
  const g = screen,
    W = SCR.w * 2,
    H = SCR.h,
    n = Math.floor(t / 8) % 4,
    k = t % 8;
  if (n === 0) {
    // 合成波落日
    ['#2a1466', '#4b1a7d', '#7d2288', '#b8307f', '#ec4b70', '#ff8a5c'].forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, i * 6, W, 6);
    });
    g.fillStyle = '#ffe07a';
    for (let y = -16; y < 14; y++) {
      if (y > 0 && y % 4 < 1) continue;
      const w = Math.sqrt(256 - y * y) | 0;
      for (const x of [34, 102]) g.fillRect(x - w, 24 + y, w * 2, 1);
    }
    g.fillStyle = '#1b0f45';
    g.fillRect(0, 36, W, 18);
    g.fillStyle = '#ff5fb0';
    for (let i = 0; i < 5; i++) {
      const y = (36 + ((i + ((k * 0.8) % 1)) / 5) ** 2 * 18) | 0;
      g.fillRect(0, y, W, 1);
    }
    for (let i = -9; i < 10; i++) for (let y = 0; y < 18; y += 1) g.fillRect((68 + i * (5 + y)) | 0, 36 + y, 1, 1);
  } else if (n === 1) {
    // 探头的猫
    g.fillStyle = '#ff7eb6';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#ff9cc8';
    for (let i = -4; i < 12; i++) g.fillRect((i * 16 + ((t * 10) % 16)) | 0, 0, 8, H);
    const y = 54 - Math.min(1, k * 1.2) * 50 + Math.round(Math.sin(t * 2) * 1.5),
      blink = t % 2.6 < 0.15;
    CAT.forEach((r, j) =>
      [...r].forEach((c, i) => {
        const eye = j === 4 && (i === 2 || i === 6);
        g.fillStyle =
          c === '#' || (eye && blink)
            ? '#fff4e0'
            : j < 3
              ? 'transparent'
              : j === 6
                ? '#ff5f7e'
                : j === 7
                  ? 'transparent'
                  : '#2a1a3e';
        for (const x of [7, 75]) g.fillRect(x + i * 6, (y + j * 6) | 0, 6, 6);
      }),
    );
    g.fillStyle = '#c98f6a';
    for (const x of [2, 56, 70, 124]) for (const d of [0, 5]) g.fillRect(x, (y + 28 + d) | 0, 10, 1);
  } else if (n === 2) {
    // 滚动字幕
    g.fillStyle = '#071a3a';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 34; i++) {
      const h = (4 + Math.abs(Math.sin(t * 3 + i * 0.7) * Math.sin(t * 1.7 + i * 0.31)) * 18) | 0;
      g.fillStyle = i % 2 ? '#1fb6e8' : '#4dffb8';
      g.fillRect(i * 4, H - h, 3, h);
    }
    g.fillStyle = '#fff';
    const o = (W - ((k * 42) % 300)) | 0;
    glyphs('TOKYO NIGHT RADIO', 4, (x, y, w, h) => g.fillRect(o + x, 8 + y, w, h));
  } else {
    // 流动的色块
    for (let y = 0; y < H; y += 3)
      for (let x = 0; x < W; x += 4) {
        const v = Math.sin(x * 0.05 + t) + Math.sin(y * 0.11 - t * 1.3) + Math.sin((x + y) * 0.04 + t * 0.7);
        g.fillStyle = v > 1.2 ? '#fff2c4' : v > 0.5 ? '#ffb03f' : v > -0.2 ? '#ff4f7a' : v > -1 ? '#8a2fd0' : '#2c1f8f';
        g.fillRect(x, y, 4, 3);
      }
  }
  g.fillStyle = 'rgba(10,5,40,.16)';
  for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
}

function blitScreen(g, ox, oy, mirror) {
  for (let i = 0; i < SCR.w * 2; i++) {
    const s = i - SCR.w,
      x = s < 0 ? -B + s : -B,
      y = s < 0 ? -B : -B - s,
      q = Math.floor((x + y) / 2) + oy;
    if (mirror) {
      g.setTransform(1, 0, 0, -1, 0, 2 * q);
      g.drawImage(screen.canvas, i, 0, 1, SCR.h, s + ox, q - SCR.v - SCR.h, 1, SCR.h);
    } else g.drawImage(screen.canvas, i, 0, 1, SCR.h, s + ox, q - SCR.v - SCR.h, 1, SCR.h);
  }
  if (mirror) g.setTransform(1, 0, 0, 1, 0, 0);
}

// 雨丝与水花

// 雨丝与水花。位置用场景坐标，拖动画面时雨不会跟着镜头跑
const drops = Array.from({ length: 4200 }, () => ({
  x: rnd(WW),
  y: rnd(WH),
  v: rnd(300, 460),
  l: rnd(4, 9) | 0,
  k: Math.random(),
}));

const splash = [];

function stepRain(dt, rain, view) {
  const n = (rain * drops.length) | 0;
  for (let i = 0; i < n; i++) {
    const d = drops[i],
      v = d.v * (0.75 + rain * 0.45);
    d.y += v * dt;
    d.x -= v * dt * (0.08 + rain * 0.14);
    if (d.y > WH) {
      d.y -= WH;
      d.x = rnd(WW);
    }
    if (d.x < 0) d.x += WW;
  }
  if (xmas()) splash.length = 0;
  else
    for (let c = rain * rain * 1100 * dt + rain * 60 * dt + Math.random(); c >= 1; c--)
      splash.push({ x: view.x + rnd(view.w), y: view.y + rnd(view.h), t: 0 });
  for (const s of splash) s.t += dt * 4;
  while (splash.length && splash[0].t > 1) splash.shift();
}

// 落在地面的水花，画在行人和建筑下面
function drawSplash(g, view) {
  g.fillStyle = '#bfe4ff';
  for (const s of splash) {
    const x = (s.x - view.x) | 0,
      y = (s.y - view.y) | 0;
    g.globalAlpha = 0.6 * (1 - s.t);
    if (s.t < 0.3) g.fillRect(x, y - 1, 1, 2);
    else {
      const r = s.t < 0.6 ? 2 : 3;
      g.fillRect(x - r, y, 1, 1);
      g.fillRect(x + r, y, 1, 1);
      g.fillRect(x - r + 1, y + 1, r * 2 - 1, 1);
      g.fillRect(x - r + 1, y - 1, r * 2 - 1, 1);
    }
  }
  g.globalAlpha = 1;
}

function drawRain(g, rain, view) {
  if (xmas()) return drawSnow(g, rain, view);
  const n = (rain * drops.length) | 0;
  g.fillStyle = '#b4d4ff';
  for (let i = 0; i < n; i++) {
    const d = drops[i],
      x = game.map !== 'city' ? mod(d.x - view.x, WW) | 0 : (d.x - view.x) | 0;
    let y = game.map !== 'city' ? mod(d.y - view.y, WH) | 0 : (d.y - view.y) | 0;
    if (game.map !== 'city' && y + WH < view.h && i & 1) y += WH;
    if (x < 0 || y < -10 || x > view.w || y > view.h) continue;
    g.globalAlpha = 0.14 + d.k * (0.3 + rain * 0.2);
    const l = (d.l + rain * 4) | 0,
      h = l >> 1;
    g.fillRect(x + 1, y, 1, h);
    g.fillRect(x, y + h, 1, l - h);
  }
  g.globalAlpha = 1;
}

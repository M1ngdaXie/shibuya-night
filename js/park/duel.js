// 约战：在首都高上和车友跑两个检查点，先冲过终点的赢
function startDuel() {
  const r = hw.foe;
  hw.duel = { r, t: hw.t + 60, off: LANES[1], v: 90, lane: 1, end: hw.t + CP * 2, done: 0 };
  game.time = 34;
}
function stepDuel(dt, L) {
  const D = hw.duel,
    q = game;
  if (!D || q.state === 'ready') return;
  const gap = D.t - hw.t,
    // 车手越强越快；差得太远会互相等一等，才有得追
    top = 212 + D.r.lv * 9 + clamp(-gap / 14, -26, 34),
    room4 = (l) => {
      let near = 999;
      for (const c of hw.cars) if (Math.abs(c.off - LANES[l]) < 17 && c.t > D.t - 22) near = Math.min(near, c.t - D.t);
      return near;
    };
  const here4 = room4(D.lane);
  if (here4 < 150) {
    const best = [D.lane - 1, D.lane + 1].filter((l) => l >= 0 && l < 4).sort((a, b) => room4(b) - room4(a))[0];
    if (room4(best) > here4 + 30) D.lane = best;
  }
  const want = q.state === 'play' ? (here4 < 34 ? 120 : top) : 60;
  D.v += clamp(want - D.v, -190 * dt, 95 * dt);
  D.t += (D.v * dt) / L;
  const m = LANES[D.lane] - D.off;
  D.turn = clamp(m * 0.03, -0.3, 0.3);
  D.off += clamp(m, -62 * dt, 62 * dt);
  // 两台车贴上了：互相弹开一点
  const e = hw.off - D.off;
  if (q.state === 'play' && Math.abs(gap * L) < 28 && Math.abs(e) < 13.5) {
    hw.lat = (Math.sign(e) || 1) * 46;
    D.off -= Math.sign(e) * 20 * dt * 6;
    hw.v -= 40 * dt;
    if (Math.random() < dt * 40) spark(3, Math.sign(e) || 1);
  }
  if (q.state !== 'play') return;
  if (hw.t >= D.end || D.t >= D.end) endDuel(hw.t >= D.t);
}
function endDuel(win) {
  const D = hw.duel;
  if (D.done) return;
  D.done = 1;
  D.win = win;
  bank();
  game.score = Math.round(game.score);
  game.state = 'over';
  if (win) park.won[D.r.id] = 1;
  savePark();
  park.last = { r: D.r, win };
  sound.ding(win ? 5 : 0);
}
// 对手头上的箭头，和屏幕上方的距离
function drawDuel(g, ox, oy) {
  const D = hw.duel;
  if (!D) return;
  const [x, y] = pos(D.t, D.off),
    s = Math.round(x - y) + ox,
    q = Math.round((x + y) / 2) + oy,
    m = Math.round((D.t - hw.t) * 0.22);
  if (s > 0 && s < view.w && q > 0 && q < view.h) {
    g.fillStyle = '#ff7ac2';
    const b = Math.round(Math.sin(st.t * 6));
    for (let i = 0; i < 7; i++) g.fillRect(s - 6 + i, q - 32 + b + i, 13 - i * 2, 1);
    neonAt(g, '#ff7ac2', x, y, ox, oy, 0.25);
  }
  if (game.state === 'over') return;
  // 赛程条：谁在前面一目了然
  const W = Math.min(150, view.w - 40),
    X = (view.w - W) >> 1,
    Y = Math.round((92 * dpr) / cam.k),
    a = D.end - CP * 2,
    k = (t) => Math.round(clamp((t - a) / (CP * 2), 0, 1) * W);
  g.fillStyle = '#120c26';
  g.fillRect(X - 2, Y - 2, W + 4, 6);
  g.fillStyle = '#4a4680';
  g.fillRect(X, Y, W, 2);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) g.fillRect(X + W - 2 + (i & 1), Y - 2 + i, 1, 1);
  g.fillStyle = D.r.c.a;
  g.fillRect(X + k(D.t) - 2, Y - 2, 4, 6);
  g.fillStyle = '#4dffb8';
  g.fillRect(X + k(hw.t) - 2, Y - 2, 4, 6);
  text(g, m > 0 ? `${m}M BACK` : `${-m}M LEAD`, view.w >> 1, Y + 10, 1, m > 0 ? '#ff9ac8' : '#4dffb8');
}

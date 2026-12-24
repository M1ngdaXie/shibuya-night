// 寿司列车：贪吃蛇。小火车拉着一盘盘寿司，越拉越长
function openSnake(body, win) {
  const W = 17,
    H = 13,
    C = 12,
    g = canvas(W * C, H * C),
    c = g.canvas,
    top = el('div', 'row'),
    pts = el('span'),
    again = el('button', '', '重来'),
    pad = el('div', 'dpad'),
    msg = el('p', 'hint'),
    TOP = ['#ff8a5a', '#e8503f', '#ffd35c', '#8fd0a0', '#ffb0c0'];
  let train, dir, next, food, wait, state, score;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  function place() {
    do food = [(Math.random() * W) | 0, (Math.random() * H) | 0, (Math.random() * TOP.length) | 0];
    while (train.some((s) => same(s, food)));
  }
  function reset() {
    train = [
      [8, 6],
      [7, 6],
      [6, 6],
    ].map(([x, y], i) => [x, y, i % 5]);
    dir = [1, 0];
    next = [];
    wait = 0;
    score = 0;
    state = 'ready';
    msg.textContent = '方向键、WASD 或下面的按钮开车';
    place();
    draw();
  }
  function turn(x, y) {
    if (state === 'over') return;
    const d = next.at(-1) || dir;
    if ((d[0] === -x && d[1] === -y) || (d[0] === x && d[1] === y)) {
      if (state === 'ready' && d[0] === x && d[1] === y) state = 'play';
      return;
    }
    if (next.length < 2) next.push([x, y]);
    state = 'play';
  }
  function sushi(x, y, k) {
    g.fillStyle = '#7fb0d8';
    g.fillRect(x + 1, y + 8, 10, 3);
    g.fillStyle = '#fffaf0';
    g.fillRect(x + 2, y + 5, 8, 4);
    g.fillStyle = TOP[k];
    g.fillRect(x + 1, y + 2, 10, 4);
    g.fillStyle = 'rgba(255,255,255,.5)';
    g.fillRect(x + 3, y + 3, 1, 2);
    g.fillRect(x + 7, y + 3, 1, 2);
  }
  function draw() {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        g.fillStyle = (x + y) & 1 ? '#d9b07c' : '#e0ba88';
        g.fillRect(x * C, y * C, C, C);
      }
    const bob = Math.round(Math.sin(os.t * 5));
    sushi(food[0] * C, food[1] * C + bob, food[2]);
    for (let i = train.length - 1; i > 0; i--) sushi(train[i][0] * C, train[i][1] * C, train[i][2]);
    const [x, y] = [train[0][0] * C, train[0][1] * C],
      d = next[0] || dir;
    g.fillStyle = '#3a2a38';
    g.fillRect(x, y + 1, 12, 10);
    g.fillStyle = state === 'over' ? '#7a6a78' : '#3f8a5e';
    g.fillRect(x + 1, y + 2, 10, 8);
    g.fillStyle = '#8fe0e8';
    g.fillRect(x + 4 + d[0] * 3, y + 4 + d[1] * 2, 4, 3);
    g.fillStyle = '#ffd35c';
    g.fillRect(x + 5 + d[0] * 5, y + 5 + d[1] * 4, 2, 2);
    pts.textContent = `${score} 盘，最多 ${Math.max(score, store.get('snake', 0))} 盘`;
  }
  function step() {
    if (next.length) dir = next.shift();
    const h = [train[0][0] + dir[0], train[0][1] + dir[1], 0];
    if (h[0] < 0 || h[1] < 0 || h[0] >= W || h[1] >= H || train.slice(0, -1).some((s) => same(s, h))) {
      state = 'over';
      if (score > store.get('snake', 0)) store.set('snake', score);
      msg.textContent = `脱轨了。拉了 ${score} 盘寿司`;
      beep(160, 0.3, 0.12);
      return;
    }
    const kinds = train.slice(1).map((s) => s[2]);
    train.unshift(h);
    if (same(h, food)) {
      kinds.push(food[2]);
      score++;
      beep(980, 0.07, 0.07);
      place();
    } else train.pop();
    for (let i = 1; i < train.length; i++) train[i] = [train[i][0], train[i][1], kinds[i - 1] ?? 0];
  }
  win.step = (dt) => {
    if (state === 'play' && os.front === win && (wait -= dt) < 0) {
      wait = Math.max(0.085, 0.19 - score * 0.004);
      step();
    }
    draw();
  };
  const KEY = {
    ArrowUp: [0, -1],
    KeyW: [0, -1],
    ArrowDown: [0, 1],
    KeyS: [0, 1],
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
  };
  const onKey = (e) => {
    if (os.front !== win || !KEY[e.code] || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    e.preventDefault();
    turn(...KEY[e.code]);
  };
  addEventListener('keydown', onKey);
  win.close = () => removeEventListener('keydown', onKey);
  // 手指在画面上滑动也能转向
  let from = null;
  c.onpointerdown = (e) => (from = [e.clientX, e.clientY]);
  c.onpointermove = (e) => {
    if (!from) return;
    const dx = e.clientX - from[0],
      dy = e.clientY - from[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0);
    else turn(0, Math.sign(dy));
    from = [e.clientX, e.clientY];
  };
  c.onpointerup = c.onpointercancel = () => (from = null);
  for (const [t, n, x, y] of [
    ['▲', '上', 0, -1],
    ['◀', '左', -1, 0],
    ['▼', '下', 0, 1],
    ['▶', '右', 1, 0],
  ]) {
    const b = el('button', '', t);
    b.setAttribute('aria-label', n);
    b.onpointerdown = (e) => {
      e.preventDefault();
      turn(x, y);
    };
    pad.append(b);
  }
  again.onclick = reset;
  c.className = 'game';
  top.append(pts, again);
  body.append(top, c, pad, msg);
  reset();
}

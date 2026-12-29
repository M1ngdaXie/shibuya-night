// 别踩猫尾巴：扫雷。格子下面藏着睡觉的猫
function openMines(body, win) {
  const N = 9,
    CATS = 10,
    top = el('div', 'row'),
    left = el('span'),
    mode = el('button'),
    again = el('button', '', '重来'),
    grid = el('div', 'mines'),
    msg = el('p', 'hint'),
    face = catSprite('loaf', false, false),
    COL = ['', '#3f5f9a', '#3f8a5e', '#d0483a', '#5a3a8a', '#8a3a3a', '#2f8a8a', '#3a2a38', '#777'];
  let cells, started, over, flagging, time;
  const near = (i) => {
    const x = i % N,
      y = (i / N) | 0,
      out = [];
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const a = x + dx,
          b = y + dy;
        if ((dx || dy) && a >= 0 && b >= 0 && a < N && b < N) out.push(b * N + a);
      }
    return out;
  };
  function plant(first) {
    const safe = new Set([first, ...near(first)]);
    let n = CATS;
    while (n) {
      const i = (Math.random() * N * N) | 0;
      if (safe.has(i) || cells[i].cat) continue;
      cells[i].cat = true;
      n--;
    }
    started = true;
  }
  function paint(i) {
    const c = cells[i],
      b = c.b;
    b.className = c.open ? 'open' : c.flag ? 'flag' : '';
    b.textContent = '';
    if (c.open && c.cat) {
      const k = canvas(13, 11);
      k.drawImage(face, ...face.face, 0, 0, 13, 11);
      b.append(k.canvas);
    } else if (c.open && c.n) {
      b.textContent = c.n;
      b.style.color = COL[c.n];
    } else if (c.flag) b.textContent = '⚑';
    b.setAttribute(
      'aria-label',
      `第 ${((i / N) | 0) + 1} 行第 ${(i % N) + 1} 列，${c.open ? (c.cat ? '猫' : c.n || '空') : c.flag ? '已插旗' : '未翻开'}`,
    );
  }
  function finish(won) {
    over = true;
    cells.forEach((c, i) => {
      if (c.cat) {
        c.open = !won;
        c.flag = won;
        paint(i);
      }
    });
    if (won) {
      const best = store.get('mines', 999),
        s = Math.ceil(time);
      if (s < best) store.set('mines', s);
      msg.textContent = s < best ? `全找到了，新纪录 ${s} 秒！` : `全找到了，用时 ${s} 秒，最快 ${best} 秒`;
      if (sound.on) sound.ding(3);
    } else {
      msg.textContent = '喵嗷！踩到尾巴了';
      sound.meow(1);
    }
  }
  function open(i) {
    if (over || cells[i].flag || cells[i].open) return;
    if (!started) plant(i);
    if (cells[i].cat) return finish(false);
    const list = [i];
    while (list.length) {
      const k = list.pop(),
        c = cells[k];
      if (c.open || c.flag) continue;
      c.open = true;
      c.n = near(k).filter((q) => cells[q].cat).length;
      if (!c.n) list.push(...near(k));
      paint(k);
    }
    beep(620, 0.03);
    if (cells.every((c) => c.open || c.cat)) finish(true);
  }
  function flag(i) {
    if (over || cells[i].open) return;
    cells[i].flag = !cells[i].flag;
    paint(i);
    show();
  }
  const show = () => {
    left.textContent = `还有 ${CATS - cells.filter((c) => c.flag).length} 只猫`;
    mode.textContent = flagging ? '插旗中' : '翻开中';
    mode.classList.toggle('on', flagging);
  };
  function reset() {
    grid.textContent = '';
    started = over = false;
    flagging = false;
    time = 0;
    msg.textContent = '数字是周围猫的数量。右键或切换到插旗，标出猫的位置';
    cells = Array.from({ length: N * N }, (_, i) => {
      const b = el('button');
      b.onclick = () => (flagging ? flag(i) : open(i));
      b.oncontextmenu = (e) => {
        e.preventDefault();
        flag(i);
      };
      grid.append(b);
      return { b };
    });
    cells.forEach((_, i) => paint(i));
    show();
  }
  mode.onclick = () => {
    flagging = !flagging;
    show();
  };
  again.onclick = reset;
  win.step = (dt) => started && !over && (time += dt);
  top.append(left, mode, again);
  body.append(top, grid, msg);
  reset();
}

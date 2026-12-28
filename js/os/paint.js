// 画图：32×24 的小画布，画完可以挂到房间墙上
const PAINT = [
  '#fffaf0',
  '#3a2a38',
  '#8a7a88',
  '#e8604f',
  '#ff9a4a',
  '#ffd35c',
  '#7fc08a',
  '#3f8a5e',
  '#8fe0e8',
  '#6fa8e0',
  '#3f5f9a',
  '#a884d8',
  '#ff9ac0',
  '#b97a48',
  '#6e4229',
  '#ffdcbc',
];
const PW = 32,
  PH = 24;
function paintPixels(g, s) {
  for (let i = 0; i < PW * PH; i++) {
    g.fillStyle = PAINT[parseInt(s[i], 16)] || PAINT[0];
    g.fillRect(i % PW, (i / PW) | 0, 1, 1);
  }
}
// 画里的小花，用画图软件的几种颜色涂的
const PAINT_CAT = [
  '..k......k.....',
  '.kbk....kok....',
  '.kbpkkkkpok....',
  'kbbbbwwoooook..',
  'kbbbwwwwooook..',
  'kbbewwwwewook..',
  'kwbewwwwewwwk..',
  'kwpwwppwwwpwk..',
  '.kwwwwwwwwwk...',
  '..kWwwwwwwk....',
  '..koowwwwwwk...',
  '.koooowwwwwk...',
  '.kooobwwwwwwk..',
  'koobbbwwwwwwkkk',
  'kobbbwwkwwwwkbk',
  'kkwwwwkwwwwkbk.',
  '.kkkkkkkkkkkk..',
];
// 默认挂着的画：夕阳下的小花
const DEFAULT_ART = (() => {
  const a = Array(PW * PH).fill('5'),
    put = (x, y, c) => (a[y * PW + x] = c);
  for (let y = 0; y < PH; y++)
    for (let x = 0; x < PW; x++) put(x, y, y < 5 ? 'c' : y < 10 ? '4' : y < 16 ? '5' : y < 18 ? '7' : '6');
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y < 27) put(23 + x, 10 + y, '3');
  PAINT_CAT.forEach((r, y) =>
    [...r].forEach(
      (c, x) =>
        c !== '.' && put(5 + x, 6 + y, { k: '1', w: '0', W: '0', o: '4', O: '4', b: '2', p: 'c', e: '7' }[c] || '0'),
    ),
  );
  return a.join('');
})();

function openPaint(body, win) {
  const g = canvas(PW, PH),
    c = g.canvas,
    tools = el('div', 'row'),
    pal = el('div', 'pal'),
    msg = el('p', 'hint', '画完点“挂到墙上”，回房间就能看见');
  let px = [...store.get('paint', '0'.repeat(PW * PH))],
    col = 3,
    tool = 'pen',
    last = null;
  const undo = [];
  const show = () => paintPixels(g, px),
    save = () => store.set('paint', px.join('')),
    hex = (n) => n.toString(16);
  const at2 = (e) => {
    const r = c.getBoundingClientRect();
    return [Math.floor(((e.clientX - r.left) / r.width) * PW), Math.floor(((e.clientY - r.top) / r.height) * PH)];
  };
  const dot = (x, y) => x >= 0 && y >= 0 && x < PW && y < PH && (px[y * PW + x] = hex(tool === 'erase' ? 0 : col));
  function line([x0, y0], [x1, y1]) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) dot(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n));
  }
  function fill([x, y]) {
    const from = px[y * PW + x],
      to = hex(col),
      list = [[x, y]];
    if (from === to) return;
    while (list.length) {
      const [a, b] = list.pop();
      if (a < 0 || b < 0 || a >= PW || b >= PH || px[b * PW + a] !== from) continue;
      px[b * PW + a] = to;
      list.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
    }
  }
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    undo.push(px.join(''));
    if (undo.length > 40) undo.shift();
    last = at2(e);
    if (tool === 'fill') {
      if (last[0] >= 0 && last[0] < PW && last[1] >= 0 && last[1] < PH) fill(last);
      last = null;
    } else dot(...last);
    show();
  };
  c.onpointermove = (e) => {
    if (!last) return;
    const p = at2(e);
    line(last, p);
    last = p;
    show();
  };
  c.onpointerup = c.onpointercancel = () => {
    last = null;
    save();
  };
  const btn = (n, fn, id) => {
    const b = el('button', '', n);
    b.onclick = fn;
    if (id) b.dataset.t = id;
    tools.append(b);
  };
  const mark = () => {
    for (const b of tools.children) b.classList.toggle('on', b.dataset.t === tool);
    [...pal.children].forEach((b, i) => b.classList.toggle('on', i === col));
  };
  for (const [n, k] of [
    ['画笔', 'pen'],
    ['填充', 'fill'],
    ['橡皮', 'erase'],
  ])
    btn(
      n,
      () => {
        tool = k;
        mark();
      },
      k,
    );
  btn('撤销', () => {
    if (undo.length) px = [...undo.pop()];
    show();
    save();
  });
  btn('清空', () => {
    undo.push(px.join(''));
    px.fill('0');
    show();
    save();
  });
  PAINT.forEach((h, i) => {
    const b = el('button');
    b.style.background = h;
    b.setAttribute('aria-label', '颜色 ' + (i + 1));
    b.onclick = () => {
      col = i;
      if (tool === 'erase') tool = 'pen';
      mark();
    };
    pal.append(b);
  });
  const hang = el('button', 'go', '挂到墙上');
  hang.onclick = () => {
    try {
      localStorage.setItem(ART_KEY, px.join(''));
    } catch {}
    paintPixels(artC, px.join(''));
    msg.textContent = '挂好了。关机抬头看看墙上';
    beep(1040, 0.2);
  };
  c.className = 'game cross';
  body.append(tools, c, pal, hang, msg);
  win.close = save;
  show();
  mark();
}

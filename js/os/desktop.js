// 电脑里的像素桌面：图标、窗口、任务栏，还有会挡屏幕的猫
const os = { open: false, wins: [], z: 1, t: 0, tick: 0 };
const APPS = {}; // 每个程序：{ n 名字, icon 图标, w 宽, open(窗口内容, 窗口) } 或 { n, icon, run() }

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem('tokyo-os-' + k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('tokyo-os-' + k, JSON.stringify(v));
    } catch {}
  },
};
function beep(f = 880, len = 0.06, vol = 0.05) {
  if (sound.on) sound.tone(f, sound.ctx.currentTime, len, vol);
}

// ---------- 图标 ----------
const ICON_PAL = {
  k: '#3a2a38',
  w: '#fffaf0',
  g: '#c9bba8',
  r: '#e8604f',
  o: '#ff9a4a',
  y: '#ffd35c',
  l: '#7fc08a',
  d: '#3f8a5e',
  b: '#6fa8e0',
  n: '#3f5f9a',
  p: '#ff9ac0',
  v: '#a884d8',
  c: '#8fe0e8',
  t: '#b97a48',
};
const ICONS = {
  race: [
    '................',
    '....nnnnnnnn....',
    '..nnnnnnnnnnnn..',
    '..nvvnnwwnnvvn..',
    '..nvvnnnnnnvvn..',
    '................',
    '....kkkkkkkk....',
    '...kccckkccck...',
    '..kkkkkkkkkkkk..',
    '.koooooooooooook',
    '.kywoookkooowyk.',
    '.koookkkkkkoook.',
    '.kooooooooooook.',
    '..kkkkkkkkkkkk..',
    '...kk......kk...',
    '................',
  ],
  drift: [
    '................',
    '.gg.............',
    'gwwg..kkkkk.....',
    'gwwwgkrrrrrk....',
    '.gwwkrcckccrk...',
    '..gkrrrrrrrrrk..',
    '.gwkryrrrrrryk..',
    'gwwgkkkkkkkkk...',
    'gwwwgkk...kk....',
    '.ggg............',
    '....kkkkkkkk....',
    '...krrrrrrrrk...',
    '...kwrwrwrwrk...',
    '....krrrrrrk....',
    '.....kkkkkk.....',
    '................',
  ],
  street: [
    '................',
    '..kkkkkkkkkkkk..',
    '.knnnnnnnnnnnnk.',
    '.knnvvnnnnppnnk.',
    '.knvyvnnnppppnk.',
    '.knvvvnyynpyppk.',
    '.knvyvnnnnppppk.',
    '.kvvvvvvvvvvvvk.',
    '.kwkwkwkwkwkwkk.',
    '.kkkkkkkkkkkkkk.',
    '..kkkkkkkkkkkk..',
    '......kggk......',
    '....kkkkkkkk....',
    '....kwwwwwwk....',
    '....kkkkkkkk....',
    '................',
  ],
  mines: [
    '................',
    '...k......k.....',
    '..kwk....kok....',
    '..kwpkkkkpok....',
    '..kwwwwwoook....',
    '.kwwwwwwwook....',
    '.kwkwwwwkwwk....',
    '.kwwwppwwwwk....',
    '..kwwwwwwwk..rr.',
    '...kkkkkkk...rrr',
    '.kggkggkggk..krr',
    '.kggkggkggk..k..',
    '.kkkkkkkkkk..k..',
    '.kggkggkggk..k..',
    '.kkkkkkkkkkkkkk.',
    '................',
  ],
  snake: [
    '................',
    '................',
    '...ooooooooo....',
    '..oowoowoowoo...',
    '.oowoowkkoowoo..',
    '.wwwwwwkkwwwww..',
    '.wwwwwwkkwwwww..',
    '..wwwwwkkwwww...',
    '.bbbbbbbbbbbbbb.',
    '..nnnnnnnnnnnn..',
    '................',
    '.rrr.rrr.rrr....',
    '.www.www.www.kk.',
    '.bbb.bbb.bbb.kk.',
    '................',
    '................',
  ],
  paint: [
    '................',
    '...........kk...',
    '..........kttk..',
    '.........kttk...',
    '........kttk....',
    '...kkkkkgtk.....',
    '..kwwwwkggk.....',
    '.kwrrwwwkkwk....',
    '.kwrrwwwwwwwk...',
    '.kwwwwyywwwwk...',
    '.kwbbwyywllwk...',
    '.kwbbwwwwllwk...',
    '..kwwwwkkwwk....',
    '...kkkkkkkk.....',
    '................',
    '................',
  ],
  note: [
    '................',
    '..kkkkkkkkkkk...',
    '..kwwwwwwwwwk...',
    '.kkwwwwwwwwwk...',
    '..kwkkkkkkwwk...',
    '.kkwwwwwwwwwk...',
    '..kwkkkkwwwwk...',
    '.kkwwwwwwwwwk...',
    '..kwkkkkkwwwk...',
    '.kkwwwwwwwwwk...',
    '..kwpwpwwwwwk...',
    '.kkwpppwwwwwk...',
    '..kwwpwwwwwwk...',
    '..kwwwwwwwwwk...',
    '..kkkkkkkkkkk...',
    '................',
  ],
  rain: [
    '................',
    '.....kkkkk......',
    '....kwwwwwk.....',
    '..kkwwwwwwwkk...',
    '.kwwwwwwwwwwwk..',
    '.kwwwwwwwwwwwk..',
    '.kgggggggggggk..',
    '..kkkkkkkkkkk...',
    '....b..y...b....',
    '...b..yy..b.....',
    '.....yyyy.......',
    '..b....yy...b...',
    '.b....yy...b....',
    '......y.........',
    '...b.....b......',
    '................',
  ],
  trash: [
    '................',
    '......kkkk......',
    '...kkkggggkkk...',
    '..kggggggggggk..',
    '..kkkkkkkkkkkk..',
    '...kwgwgwgwgk...',
    '...kwgwgwgwgk...',
    '...kwgwgwgwgk...',
    '...kwgwgwgwgk...',
    '...kwgwgwgwgk...',
    '...kwgwgwgwgk...',
    '...kwgwgwgwgk...',
    '...kwgwgwgwgk...',
    '....kkkkkkkk....',
    '................',
    '................',
  ],
};
ICONS.term = [
  '................',
  '.kkkkkkkkkkkkkk.',
  '.kggggggggggggk.',
  '.kkkkkkkkkkkkkk.',
  '.kkkkkkkkkkkkkk.',
  '.kklkkkkkkkkkkk.',
  '.kkklkkkkkkkkkk.',
  '.kkkklkkkkkkkkk.',
  '.kkklkkkkkkkkkk.',
  '.kklkklllkkkkkk.',
  '.kkkkkkkkkkkkkk.',
  '.kkllllkklllkkk.',
  '.kkkkkkkkkkkkkk.',
  '.kkkkkkkkkkkkkk.',
  '................',
  '................',
];
const iconOf = (k) => sprite(ICONS[k], ICON_PAL);

// ---------- 窗口 ----------
function focusWin(w) {
  w.e.style.zIndex = ++os.z;
  for (const o of os.wins) {
    o.e.classList.toggle('front', o === w);
    o.tab.classList.toggle('front', o === w);
  }
  os.front = w;
}
// 有输入框的窗口（终端）：用鼠标时，点窗口哪里都能接着打字。触屏不抢，免得键盘自己弹出来
const typeIn = (w) => {
  if (w?.input && matchMedia('(pointer: fine)').matches && !getSelection().toString()) w.input.focus();
};
function closeWin(w) {
  w.close?.();
  w.e.remove();
  w.tab.remove();
  os.wins = os.wins.filter((o) => o !== w);
  os.front = os.wins.at(-1);
  if (os.front) focusWin(os.front);
  beep(520);
}
function openApp(id) {
  const app = APPS[id];
  beep(760);
  if (app.run) return app.run();
  const old = os.wins.find((w) => w.id === id);
  if (old) {
    focusWin(old);
    return typeIn(old);
  }
  const w = { id, e: el('section', 'win'), body: el('div', 'body') },
    bar = el('header'),
    x = el('button', 'x', '×');
  x.setAttribute('aria-label', '关闭');
  w.e.setAttribute('aria-label', app.n);
  const ic = iconOf(app.icon);
  bar.append(ic, el('b', '', app.n), x);
  w.e.append(bar, w.body);
  w.e.style.width = `min(${app.w}px, calc(100vw - 16px))`;
  w.tab = el('button', 'tab', app.n);
  w.tab.onclick = () => {
    focusWin(w);
    typeIn(w);
  };
  $('tasks').append(w.tab);
  $('wins').append(w.e);
  os.wins.push(w);
  app.open(w.body, w);
  // 错开摆放，保证整个窗口在屏幕里
  const n = os.wins.length - 1,
    r = w.e.getBoundingClientRect(),
    W = innerWidth,
    H = innerHeight - 52;
  w.x = clamp((W - r.width) / 2 + n * 26, 8, Math.max(8, W - r.width - 8));
  w.y = clamp((H - r.height) / 2.4 + n * 22, 8, Math.max(8, H - r.height - 8));
  const put = () => (w.e.style.transform = `translate(${Math.round(w.x)}px,${Math.round(w.y)}px)`);
  put();
  x.onclick = () => closeWin(w);
  w.e.addEventListener('pointerdown', () => focusWin(w), true);
  w.e.addEventListener('click', () => typeIn(w));
  bar.addEventListener('pointerdown', (e) => {
    if (e.target === x) return;
    const sx = e.clientX - w.x,
      sy = e.clientY - w.y;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = (m) => {
      w.x = clamp(m.clientX - sx, 60 - r.width, innerWidth - 60);
      w.y = clamp(m.clientY - sy, 0, innerHeight - 90);
      put();
    };
    bar.onpointerup = bar.onpointercancel = () => (bar.onpointermove = null);
  });
  focusWin(w);
}

// ---------- 开机、关机 ----------
function buildIcons() {
  if ($('icons').children.length) return;
  for (const [id, a] of Object.entries(APPS)) {
    const b = el('button', 'icon');
    b.append(iconOf(a.icon), el('span', '', a.n));
    b.onclick = () => openApp(id);
    $('icons').append(b);
  }
}
function openOS() {
  buildIcons();
  os.open = true;
  $('os').hidden = false;
  document.body.classList.add('os');
  keys.clear();
  drawWallpaper();
  stepOS(0);
  if (sound.on) [523, 659, 784, 1047].forEach((f, i) => sound.tone(f, sound.ctx.currentTime + i * 0.1, 0.35, 0.05));
}
// 坐下后镜头推向显示器，再进桌面
function bootOS() {
  if (os.open) return;
  note('打开电脑');
  setTimeout(() => {
    if (me.act !== 'pc' || !room.on || room.at !== 'home') return;
    $('os').classList.add('boot');
    openOS();
    setTimeout(() => $('os').classList.remove('boot'), 500);
  }, 550);
}
function closeOS() {
  for (const w of [...os.wins]) w.close?.();
  os.wins = [];
  $('wins').textContent = $('tasks').textContent = '';
  os.open = false;
  $('os').hidden = true;
  document.body.classList.remove('os');
}
// 从赛车回来：人还坐在电脑前
function backToDesk() {
  enterRoom();
  sit(item('chair'), 'pc', 3);
  room.state.pc = true;
  openOS();
}
function launchGame(map) {
  fade(() => {
    const from = room.at === 'base' ? 'base' : true;
    base.withCat = cat.at === 'base';
    closeOS();
    exitRoom();
    enterGame(map);
    room.toGame = from;
  });
}

// ---------- 桌面上会动的东西 ----------
const wallG = $('wall').getContext('2d');
wallG.imageSmoothingEnabled = false;
function drawWallpaper() {
  const g = wallG,
    W = 192,
    H = 120,
    t = os.t;
  ['#25406a', '#2f5a80', '#3f7a92', '#5a9a9c', '#86b8a4'].forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, i * 18, W, 18);
  });
  g.fillStyle = '#ffeec0';
  for (let y = -11; y <= 11; y++) {
    const k = Math.sqrt(121 - y * y) | 0;
    g.fillRect(146 - k, 26 + y, k * 2, 1);
  }
  // 远处的楼
  for (let i = 0, x = 0; x < W; i++) {
    const w = 8 + hash(i, 201) * 12,
      h = 14 + hash(i, 202) * 30;
    g.fillStyle = i & 1 ? '#2b4a6e' : '#35587c';
    g.fillRect(x | 0, 92 - h, w + 1, h);
    g.fillStyle = '#ffd98a';
    for (let y = 94 - h; y < 90; y += 4)
      for (let q = x + 2; q < x + w - 2; q += 3) if (hash(q | 0, y | 0) > 0.6) g.fillRect(q | 0, y | 0, 1, 2);
    x += w;
  }
  // 屋顶和小花的背影
  g.fillStyle = '#4a3350';
  g.fillRect(0, 92, W, 28);
  for (let y = 92; y < H; y += 6) {
    g.fillStyle = '#5c4262';
    for (let x = (y / 6) & 1 ? 0 : 5; x < W; x += 10) g.fillRect(x, y, 8, 4);
  }
  const im = catSprite('sit', false, t % 4 < 0.2);
  g.drawImage(im, 127 - im.width, 98 - im.height * 2, im.width * 2, im.height * 2);
  // 雨
  if (st.rain > 0.03) {
    g.fillStyle = 'rgba(220,238,255,.5)';
    for (let i = 0; i < st.rain * 90; i++)
      g.fillRect(
        ((((hash(i, 211) * W - t * 14) % W) + W) % W) | 0,
        ((hash(i, 212) * H + t * (110 + (i % 7) * 12)) % H) | 0,
        1,
        4,
      );
  }
  if (storm.light > 0.02) {
    g.fillStyle = `rgba(225,232,255,${storm.light * 0.5})`;
    g.fillRect(0, 0, W, H);
  }
}
let osCatG = null;
function drawOsCat() {
  const on = cat.on?.id === 'desk',
    c = $('oscat');
  if (c.hidden === on) {
    c.hidden = !on;
    if (on) {
      beep(300);
      os.front?.type?.('fjjjjjk;;;;');
    }
  }
  if (!on) return;
  osCatG ||= c.getContext('2d');
  osCatG.imageSmoothingEnabled = false;
  osCatG.clearRect(0, 0, 116, 76);
  const im = catSprite(/sleep|walk/.test(cat.pose) ? 'loaf' : cat.pose, true, cat.shut > 0 ? 2 : os.t % 3.4 < 0.15);
  osCatG.drawImage(
    im,
    0,
    0,
    im.width,
    im.height,
    58 - im.width * 2,
    76 - im.height * 4 + (Math.sin(os.t * 2) > 0 ? 1 : 0),
    im.width * 4,
    im.height * 4,
  );
}
function stepOS(dt) {
  os.t += dt;
  os.tick -= dt;
  for (const w of os.wins) w.step?.(dt);
  if (os.tick > 0) return;
  os.tick = 0.08;
  drawWallpaper();
  drawOsCat();
  const d = new Date();
  $('clock').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function initOS() {
  // 焦点跑到别处时，直接敲键盘也会打进最前面的终端
  addEventListener('keydown', (e) => {
    const t = e.target.tagName;
    if (!os.open || !os.front?.input || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(t)) return;
    if (t === 'BUTTON' && e.key === ' ') return; // 空格留给按钮
    if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Process') os.front.input.focus();
  });
  $('osoff').onclick = () => {
    beep(392, 0.25);
    closeOS();
    standUp();
  };
  $('oscat').onclick = () => {
    petCat();
    catGo(pick(['zabu', 'box', 'tower']));
    drawOsCat();
  };
}

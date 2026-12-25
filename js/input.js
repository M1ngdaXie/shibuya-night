// 鼠标、触屏、键盘与按钮

const ptr = new Map(),
  keys = new Set();

let pinch = 0,
  moved = 0,
  lastMove = 0;

cv.addEventListener('pointerdown', (e) => {
  cv.setPointerCapture(e.pointerId);
  ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (room.on && ptr.size === 1) roomDown(e);
  if (ptr.size === 1) moved = 0;
  pinch = 0;
  cam.vx = cam.vy = 0;
  cv.classList.add('drag');
});

cv.addEventListener('pointermove', (e) => {
  const p = ptr.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p[0],
    dy = e.clientY - p[1],
    k = dpr / cam.k;
  p[0] = e.clientX;
  p[1] = e.clientY;
  moved += Math.abs(dx) + Math.abs(dy);
  if (game.on) return;
  if (room.drag) return roomDrag(e);
  if (moved > 8) room.follow = false;
  if (ptr.size === 1) {
    cam.x -= dx * k;
    cam.y -= dy * k;
    const dt = Math.max(8, e.timeStamp - lastMove) / 1000;
    lastMove = e.timeStamp;
    cam.vx = cam.vx * 0.6 - ((dx * k) / dt) * 0.4;
    cam.vy = cam.vy * 0.6 - ((dy * k) / dt) * 0.4;
  } else {
    const [a, b] = [...ptr.values()],
      d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    moved = 99;
    if (!pinch) pinch = d;
    if (d > pinch * 1.25) {
      zoom(1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      pinch = d;
    } else if (d < pinch / 1.25) {
      zoom(-1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      pinch = d;
    }
  }
});

const up = (e) => {
  if (!ptr.delete(e.pointerId)) return;
  if (e.timeStamp - lastMove > 80) cam.vx = cam.vy = 0;
  if (!ptr.size) cv.classList.remove('drag');
  if (room.drag) return roomDrop();
  if (room.on) {
    if (e.type === 'pointerup' && moved < 8 && !ptr.size) roomTap(e);
    return;
  }
  if (e.type === 'pointerup' && moved < 6 && !ptr.size && !game.on) {
    // 点便利店进店，点路口放行
    const s = (e.clientX * dpr) / cam.k + view.x - CX,
      q = ((e.clientY * dpr) / cam.k + view.y - CY) * 2;
    if (tapMart(s, q / 2)) return fade(enterShop);
    if (Math.abs(q + s) / 2 < R + 24 && Math.abs(q - s) / 2 < R + 24) requestWalk();
  }
};

cv.addEventListener('pointerup', up);

cv.addEventListener('pointercancel', up);

let wheel = 0;

cv.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    wheel += e.deltaY;
    if (Math.abs(wheel) > 60) {
      zoom(wheel < 0 ? 1 : -1, e.clientX, e.clientY);
      wheel = 0;
    }
  },
  { passive: false },
);

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || os.open) return;
  if (
    (e.code.startsWith('Arrow') && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) ||
    (game.on && /^(Key[WASD]|Space|ShiftLeft)$/.test(e.code) && !(e.code === 'Space' && e.target.tagName === 'BUTTON'))
  ) {
    keys.add(e.code);
    e.preventDefault();
  }
});

addEventListener('keyup', (e) => keys.delete(e.code));

addEventListener('blur', () => keys.clear());

addEventListener('resize', () => resize());

const setRain = () => {
  const v = $('rain').value / 100;
  st.target = v;
  $('name').textContent =
    v < 0.03
      ? '晴'
      : (v < 0.35 ? '小雨' : v < 0.72 ? '中雨' : '暴雨').replace(xmas() ? /暴?雨/ : /^$/, (k) =>
          k === '暴雨' ? '大雪' : '雪',
        );
};

$('rain').addEventListener('input', setRain);

$('go').onclick = requestWalk;

$('dr').onclick = requestDrift;

$('mob').onclick = startRush;

// ---------- 声音开关 ----------
const SOUND_KEY = 'tokyo-sound-2';
const soundLive = () => sound.on && sound.ctx?.state === 'running';
let liveAt = 0; // 声音刚响起来的时刻
let muted = false; // 只有自己按过静音才算
try {
  muted = localStorage.getItem(SOUND_KEY) === 'off';
} catch {}

function setSound(v) {
  muted = !v;
  if (sound.on !== v) sound.toggle();
  try {
    localStorage.setItem(SOUND_KEY, v ? 'on' : 'off');
  } catch {}
  showSound();
}
// 按钮只显示真实状态：浏览器还没放行时，不会假装已经打开
function showSound() {
  const live = soundLive(),
    label = live ? '静音' : '打开声音';
  if ($('snd').textContent !== label) $('snd').textContent = label;
  $('snd').setAttribute('aria-pressed', live);
  if (!live) liveAt = 0;
  else liveAt ||= performance.now();
}
// 浏览器只允许在操作之后出声，各家认可的操作不一样，所以每种都试，直到真的响起来
function wakeSound(e) {
  if (muted || soundLive() || e.target?.id === 'snd') return;
  if (!sound.on) setSound(true);
  else sound.ctx.resume().then(showSound, () => {});
}
for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, wakeSound, true);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && sound.on) sound.ctx.resume().then(showSound, () => {});
});

// 按钮旁的小音量格：跟着实际输出跳动。它在跳却听不见，就是设备音量或静音的问题
function showLevel() {
  const v = Math.round(sound.level() * 5),
    e = $('lv');
  if (+e.dataset.v !== v) e.dataset.v = v;
}

$('snd').onclick = () => {
  // 声音刚自动打开时按下来，多半是想打开它，不是想关
  if (soundLive()) {
    if (liveAt && performance.now() - liveAt > 1200) setSound(false);
    return;
  }
  if (!sound.on) setSound(true);
  sound.ctx.resume().then(showSound, () => {});
};

$('zi').onclick = () => zoom(1);

$('zo').onclick = () => zoom(-1);

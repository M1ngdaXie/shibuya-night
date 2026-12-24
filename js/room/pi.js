// 树莓派：装在小黑盒里，正面三颗灯。终端里的 led、morse、temp 都是在控制它
const pi = { mode: 'breath', col: '#4dffb8', name: '呼吸灯', seq: [], i: 0, wait: 0, lit: false, boot: 0, msg: '' };
const PI_COLORS = {
  red: '#ff4a4a',
  green: '#4dff8a',
  blue: '#5a9aff',
  yellow: '#ffd83f',
  pink: '#ff6ab0',
  cyan: '#3fe0ff',
  purple: '#a46bff',
  white: '#fff4e0',
  orange: '#ff8a3f',
};
const MORSE = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  0: '-----',
  1: '.----',
  2: '..---',
  3: '...--',
  4: '....-',
  5: '.....',
  6: '-....',
  7: '--...',
  8: '---..',
  9: '----.',
};
const piTemp = () =>
  41 + Math.sin(room.t * 0.05) * 1.6 + (pi.mode === 'rainbow' ? 4 : 0) + (cat.on?.id === 'desk' ? 6 : 0);

// 发报：把文字变成一串 [亮不亮, 多久]
function piMorse(text) {
  const words = text.toUpperCase().split(/\s+/),
    code = words.map((w) => [...w].filter((c) => MORSE[c]).map((c) => MORSE[c])).filter((w) => w.length),
    U = 0.13;
  if (!code.length) return '';
  pi.seq = [];
  for (const w of code) {
    for (const c of w) {
      for (const s of c) pi.seq.push([1, s === '.' ? U : U * 3], [0, U]);
      pi.seq.at(-1)[1] = U * 3;
    }
    pi.seq.at(-1)[1] = U * 7;
  }
  Object.assign(pi, { back: pi.mode === 'morse' ? pi.back : pi.mode, mode: 'morse', i: 0, wait: 0, lit: false });
  return code.map((w) => w.join(' ')).join(' / ');
}
function stepPi(dt) {
  if (pi.mode !== 'morse' || (pi.wait -= dt) > 0) return;
  if (pi.i >= pi.seq.length) {
    pi.mode = pi.back || 'breath';
    pi.lit = false;
    return;
  }
  const [on, len] = pi.seq[pi.i++];
  pi.lit = !!on;
  pi.wait += len;
  if (on && sound.on) sound.tone(720, sound.ctx.currentTime, len, 0.07);
}
// 三颗灯现在各是什么颜色，null 表示灭
function piLeds() {
  const t = room.t,
    all = (c) => [c, c, c];
  if (pi.mode === 'off') return all(null);
  if (pi.mode === 'morse') return all(pi.lit ? '#ffd83f' : null);
  if (pi.mode === 'blink') return all(t % 0.8 < 0.4 ? pi.col : null);
  if (pi.mode === 'rainbow') return [0, 1, 2].map((i) => NEON[(i + Math.floor(t * 5)) % NEON.length]);
  if (pi.mode === 'breath') return [0, 1, 2].map((i) => ((((t * 1.4) % 4) | 0) === i ? pi.col : null));
  return all(pi.col);
}
// 小黑盒子，放在电脑桌上显示器旁边，跟着桌子走
const PI_AT = { x: 43, y: 11, w: 12, d: 9, h: 5 };
function paintPi(x, y, z) {
  const { w, d, h } = PI_AT,
    b = { x0: x, x1: x + w, y0: y, y1: y + d };
  box(b, z, h, '#3a3a46', '#26262f', '#1b1b23');
  flat(x + 1, y + 1, x + w - 1, y + 2, z + h, '#4a4a58');
  // 顶上的覆盆子标志
  flat(x + 5, y + 4, x + 8, y + 7, z + h, '#e0406a');
  flat(x + 5, y + 3, x + 8, y + 4, z + h, '#7fd070');
  // 侧面的网口和两个 USB
  face(b, 'r', 1, z + 1, 2, 3, '#c8ced8');
  face(b, 'r', 4, z + 1, 2, 3, '#5a9ae0');
  face(b, 'r', 7, z + 1, 1, 3, '#c8ced8');
}
// 可以单独点它
const PI = {
  id: 'pi',
  get x() {
    return item('desk').x + PI_AT.x;
  },
  get y() {
    return item('desk').y + PI_AT.y;
  },
  def: { n: '树莓派', w: PI_AT.w, d: PI_AT.d, stand: [4, 21, 3] },
};
// s、y 是相对房间原点的屏幕位置
function onPi(s, y) {
  const { w, d, h } = PI_AT,
    left = PI.x - PI.y - d,
    mid = (PI.x + PI.y + (w + d) / 2) / 2 - 24;
  return s >= left - 1 && s <= left + w + d + 1 && y >= mid - h - 6 && y <= mid + 7;
}
// 正面一排三颗灯，灯光洒在桌面上
function drawPiLive(g, ox, oy) {
  const y = PI.y + PI_AT.d;
  piLeds().forEach((c, n) => {
    const x = PI.x + 2 + n * 3;
    g.fillStyle = c || '#4a4a56';
    g.fillRect(x - y + ox, ((x + y) >> 1) + oy - 28, 2, 2);
  });
}
function lightPi(L, P3) {
  const dark = room.state.lamp ? 0.4 : 0.85;
  piLeds().forEach((c, n) => c && light(L, ...P3(PI.x + 2 + n * 3, PI.y + PI_AT.d + 3, 25), 30, c, dark));
}

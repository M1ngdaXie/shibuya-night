// 树莓派：三颗 LED、一块小屏幕。终端里的 led、morse、temp 都是在控制它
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
  41 + Math.sin(room.t * 0.05) * 1.6 + (pi.mode === 'rainbow' ? 4 : 0) + (cat.on?.id === 'pi' ? 6 : 0);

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
const oledC = canvas(17, 9);
function drawOled() {
  const g = oledC;
  g.fillStyle = '#0c1420';
  g.fillRect(0, 0, 17, 9);
  g.fillStyle = '#9fe8ff';
  const put = (x, y, w, h) => g.fillRect(3 + x, 2 + y, w, h);
  if (pi.mode === 'morse') g.fillRect(pi.lit ? 2 : 7, 4, pi.lit ? 13 : 3, 2);
  else if (room.t % 9 < 5) glyphs(Math.round(piTemp()) + 'C', 1, put);
  else {
    // 小屏上的猫脸
    for (const [x, y, w, h] of [
      [4, 1, 2, 2],
      [11, 1, 2, 2],
      [4, 3, 9, 4],
    ])
      g.fillRect(x, y, w, h);
    g.fillStyle = '#0c1420';
    const shut = room.t % 3 < 0.2;
    g.fillRect(6, shut ? 5 : 4, 1, shut ? 1 : 2);
    g.fillRect(10, shut ? 5 : 4, 1, shut ? 1 : 2);
  }
}
// 画在家具贴图之上：亮着的灯和屏幕
function drawPiLive(g, i, ox, oy) {
  drawOled();
  blitFace(g, oledC.canvas, 'l', i.x + 1, i.y + 2, 15, ox, oy);
  piLeds().forEach((c, n) => {
    const x = i.x + 21,
      y = i.y + 6 + n * 4,
      s = x - y + ox,
      q = ((x + y) >> 1) + oy - 14;
    g.fillStyle = c || '#6a5a60';
    g.fillRect(s - 1, q - 1, 2, 3);
    if (!c) return;
    g.fillStyle = '#fff';
    g.fillRect(s - 1, q - 1, 1, 1);
  });
  if (hash(Math.floor(room.t * 12), 3) > 0.45) {
    g.fillStyle = '#8aff8a';
    g.fillRect(i.x + 3 - i.y - 8 + ox, ((i.x + 3 + i.y + 8) >> 1) + oy - 12, 1, 1);
  }
}
function lightPi(L, P3) {
  const i = item('pi'),
    dark = room.state.lamp ? 0.45 : 0.9;
  piLeds().forEach((c, n) => c && light(L, ...P3(i.x + 21, i.y + 6 + n * 4, 14), 34, c, dark));
}

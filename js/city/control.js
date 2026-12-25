// 城市总控：分区供电、招牌、大屏幕字幕、信号灯。地下的控制台改这里，街上就真的变
const ZONES = { n: '大屏幕', w: '西街', e: '东街', lamps: '路灯' };
const power = Object.fromEntries(Object.keys(ZONES).map((k) => [k, { on: true, flick: 0 }]));
const cityText = { sign: '', msg: '' };
const CITY_KEY = 'tokyo-city';
try {
  const d = JSON.parse(localStorage.getItem(CITY_KEY)) || {};
  cityText.sign = String(d.sign || '').slice(0, 7);
  cityText.msg = String(d.msg || '').slice(0, 40);
} catch {}
function saveCity() {
  try {
    localStorage.setItem(CITY_KEY, JSON.stringify(cityText));
  } catch {}
}
// 切换的瞬间会闪几下
const lit = (k) => {
  const p = power[k];
  return p.flick > 0 ? hash(Math.floor(st.t * 22), k.charCodeAt(0)) > 0.5 : p.on;
};
const allLit = () => Object.keys(power).every((k) => power[k].on && power[k].flick <= 0);
const allDark = () => Object.keys(power).every((k) => !power[k].on);
let darkFor = 0; // 停电多久了；太久会有人来抢修

function setPower(k, on) {
  const p = power[k];
  if (p.on === on) return;
  p.on = on;
  p.flick = calm ? 0 : rnd(0.35, 0.7);
  darkFor = 0;
}
function stepCity(dt) {
  for (const k in power) power[k].flick = Math.max(0, power[k].flick - dt);
  if (Object.values(power).every((p) => p.on)) return;
  if ((darkFor += dt) < 240) return;
  for (const k in power) setPower(k, true);
  if (room.at === 'base' || game.map === 'city') toast('东京电力抢修完成，涩谷来电了', 'note');
}

// ---------- 断电版的图层，第一次停电时才做 ----------
let off = null;
const zoneOf = (x, y) => (x < 0 && y < 0 ? 'n' : x > y ? 'e' : 'w');
function buildOff() {
  if (off) return;
  off = { glow: {}, refl: {} };
  for (const l of ['n', 'ew']) {
    const g = canvas(WW, WH),
      im = layer[l].getImageData(0, 0, WW, WH),
      d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const v = d[i] * 0.3 + d[i + 1] * 0.5 + d[i + 2] * 0.2,
        m = Math.max(d[i], d[i + 1], d[i + 2]);
      // 亮的是灯，熄掉只剩轮廓；暗的是墙，压暗一点
      if (m > 105) ((d[i] = 20 + v * 0.09), (d[i + 1] = 20 + v * 0.09), (d[i + 2] = 44 + v * 0.13));
      else ((d[i] *= 0.62), (d[i + 1] *= 0.62), (d[i + 2] *= 0.7));
    }
    g.putImageData(im, 0, 0);
    off[l] = g;
  }
  for (const k in power) {
    const g = (off.glow[k] = canvas(WW, WH));
    g.globalCompositeOperation = 'lighter';
  }
  off.glow.rest = canvas(WW, WH);
  off.glow.rest.globalCompositeOperation = 'lighter';
  for (const o of glows)
    glowAt(off.glow[o.zone || zoneOf(o.x, o.y)], o.x - o.y + CX, (o.x + o.y) / 2 - o.z + CY, o.r, o.c, o.a * 0.6);
  for (const k of ['n', 'e', 'w']) {
    off.refl[k] = canvas(WW, WH);
    paintReflection(off.refl[k], k);
  }
}
// 只画某几列：东西两街在同一张图层上，以路口为界
function blitHalf(g, c, side) {
  const cut = clamp(CX - view.x, 0, view.w),
    [a, w] = side === 'w' ? [0, cut] : [cut, view.w - cut];
  if (w > 0) g.drawImage(c.canvas, view.x + a, view.y, w, view.h, a, 0, w, view.h);
}
function blitLayer(g, l) {
  if (allLit() || l === 's') return cityBlit(g, layer[l]);
  buildOff();
  if (l === 'n') return cityBlit(g, lit('n') ? layer.n : off.n);
  for (const k of ['w', 'e']) blitHalf(g, lit(k) ? layer.ew : off.ew, k);
}
function blitGlow(g) {
  if (allLit()) return cityBlit(g, layer.glow);
  buildOff();
  cityBlit(g, off.glow.rest);
  for (const k in power) if (lit(k)) cityBlit(g, off.glow[k]);
}
function blitRefl(g) {
  if (allLit()) return cityBlit(g, layer.refl);
  buildOff();
  g.globalCompositeOperation = 'lighter';
  for (const k of ['n', 'e', 'w']) if (lit(k)) cityBlit(g, off.refl[k]);
  g.globalCompositeOperation = 'source-over';
}

// ---------- 招牌和字幕 ----------
// 主楼的字：换成你写的
function drawSign(g, ox, oy) {
  if (!cityText.sign) return;
  use(g, ox, oy);
  const on = lit('n') && !(st.t % 11 < 0.25 && Math.sin(st.t * 60) > 0),
    s = cityText.sign,
    k = s.length > 5 ? 2 : 3,
    w = s.length * 4 * k - k;
  for (const [side, c] of [
    ['l', '#ffffff'],
    ['r', '#ff4f9a'],
  ]) {
    face(HERO, side, 6, 110, 72, 20, on ? '#151334' : '#10102a');
    faceText(HERO, side, 6 + ((72 - w) >> 1), 110 + ((20 - 5 * k) >> 1), s, k, on ? c : '#34345c');
  }
}
let msgC = null,
  msgOf = '';
// 任何文字都能上大屏幕：先正常写出来，再收成硬边的像素
function msgStrip() {
  if (msgOf === cityText.msg) return msgC;
  msgOf = cityText.msg;
  const m = canvas(4, 4),
    font = 'bold 30px "Hiragino Sans", "PingFang SC", "Noto Sans CJK SC", sans-serif';
  m.font = font;
  const w = Math.ceil(m.measureText(msgOf).width) + 4;
  msgC = canvas(w, 40);
  msgC.font = font;
  msgC.textBaseline = 'middle';
  msgC.fillStyle = '#fff';
  msgC.fillText(msgOf, 2, 21);
  const im = msgC.getImageData(0, 0, w, 40);
  for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 120 ? 255 : 0;
  msgC.putImageData(im, 0, 0);
  return msgC;
}
// 返回 true 表示大屏幕这一帧由总控接管
function drawTakeover(t) {
  const g = screen,
    W = SCR.w * 2,
    H = SCR.h;
  if (!lit('n')) {
    g.fillStyle = '#08070f';
    g.fillRect(0, 0, W, H);
    g.fillStyle = t % 2 < 1 ? '#ff3b4e' : '#3a1420';
    g.fillRect(W - 5, H - 5, 2, 2);
    return true;
  }
  if (!cityText.msg) return false;
  g.fillStyle = '#12061f';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#2a0f3f';
  for (let x = -20; x < W + 20; x += 10) g.fillRect((x + ((t * 12) % 10)) | 0, 0, 4, H);
  g.fillStyle = '#ff4f9a';
  g.fillRect(0, 3, W, 2);
  g.fillStyle = '#3fe0ff';
  g.fillRect(0, H - 5, W, 2);
  const m = msgStrip(),
    w = m.canvas.width,
    x = Math.round(W - mod(t * 34, w + W));
  g.globalAlpha = 0.6;
  g.fillStyle = '#000';
  g.globalAlpha = 1;
  g.drawImage(m.canvas, x, 7);
  g.fillStyle = 'rgba(10,5,40,.16)';
  for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
  return true;
}
// 灯灭了，街面也跟着暗下来
function drawBlackout(g) {
  if (allLit()) return;
  const n = Object.keys(power).filter((k) => !lit(k)).length;
  g.fillStyle = `rgba(3,3,18,${n * 0.09})`;
  g.fillRect(0, 0, view.w, view.h);
}

// ---------- 信号灯 ----------
const SIGNALS = { auto: '自动', walk: '全放行人', x: '放东西向', y: '放南北向', stop: '全部红灯' };
let forced = 'auto';
function forceSignal(k) {
  forced = k;
}
// 有人工指令时由它决定下一步；返回 true 表示已经处理
function stepForced() {
  if (forced === 'auto' || sig.phase === 'drift') return false;
  if (sig.phase === forced) {
    if (forced === 'walk') sig.t = Math.min(sig.t, 4); // 绿灯一直亮着
    return true;
  }
  if (sig.phase !== 'clear') setPhase('clear');
  sig.next = forced;
  return forced === 'stop';
}

// 驾驶模式的公用状态、计分与输入

const game = {
  on: false,
  state: 'off',
  x: 0,
  y: 0,
  a: 0,
  vx: 0,
  vy: 0,
  score: 0,
  best: 0,
  time: 0,
  n: 0,
  combo: 0,
  hold: 0,
  calm: 0,
  steer: 0,
  shake: 0,
  target: null,
  pops: [],
  car: 0,
  map: 'city',
};

const bests = { city: 0, hw: 0 };

try {
  bests.city = +localStorage.getItem('shibuya-best') || 0;
  bests.hw = +localStorage.getItem('shibuya-best-hw') || 0;
} catch {}

const touch = { l: 0, r: 0, b: 0 };

const multi = () => Math.min(9, 1 + Math.floor(game.hold / 1.6));

function pop(s, c = '#fff') {
  game.pops.push({ s, c, x: game.x, y: game.y, t: 0 });
}

function bank() {
  if (game.combo >= 1) {
    const v = Math.round(game.combo) * multi();
    game.score += v;
    pop('+' + v, '#4dffb8');
  }
  game.combo = 0;
  game.hold = 0;
}

function input() {
  const k = (...a) => a.some((c) => keys.has(c)),
    t = touch.l || touch.r || touch.b;
  if (t) touch.used = true;
  return {
    s: (k('ArrowRight', 'KeyD') || touch.r ? 1 : 0) - (k('ArrowLeft', 'KeyA') || touch.l ? 1 : 0),
    g: k('ArrowUp', 'KeyW') || touch.used,
    r: k('ArrowDown', 'KeyS'),
    h: k('Space', 'ShiftLeft') || touch.b,
  };
}

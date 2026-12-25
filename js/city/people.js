// 行人

const SKIN = ['#ffd9b8', '#f2c09a', '#e0a680'],
  HAIR = ['#2a1c33', '#3d2a3a', '#6b4030', '#d8a860', '#c65a8a'];

const COAT = [
  '#e8e4f7',
  '#ff7a9c',
  '#5fb8e8',
  '#ffcf5c',
  '#8f7be0',
  '#4e5a94',
  '#d65a4a',
  '#5fc9a0',
  '#3a3560',
  '#c9b8a0',
];

// 透明伞在日本最常见，其次是黑、藏青这些深色；鲜艳的只是点缀
const UMB = [
  ['#dcecf8', '#a9cfe8', 1],
  ['#dcecf8', '#a9cfe8', 1],
  ['#dcecf8', '#a9cfe8', 1],
  ['#dcecf8', '#a9cfe8', 1],
  ['#3c3a5c', '#24223f'],
  ['#3c3a5c', '#24223f'],
  ['#4a5a8c', '#303c68'],
  ['#d8c4a4', '#a88c70'],
  ['#d05a68', '#94384e'],
  ['#e0a848', '#a87430'],
  ['#4a9aa8', '#306a80'],
  ['#8a74c0', '#5c4a90'],
];

const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

const people = [];

function spot(c) {
  // 路口边等灯的位置
  const [a, b] = CORNERS[c],
    n = R + 3 + rnd(17),
    f = R + 3 + Math.random() ** 1.6 * (c === 2 ? 58 : 52);
  if (c === 2) return Math.random() < 0.5 ? [a * (R + 3 + rnd(42)), b * f] : [a * f, b * (R + 3 + rnd(42))];
  return Math.random() < 0.5 ? [a * n, b * f] : [a * f, b * n];
}

function arm(c) {
  const [a, b] = CORNERS[c],
    n = R + 4 + rnd(15);
  return Math.random() < 0.5 ? [a * 560, b * n] : [a * n, b * 560];
}

function cornerOf(c, q) {
  const [a, b] = CORNERS[c];
  return Math.abs(q[0]) > Math.abs(q[1]) ? [a * (R + 6 + rnd(10)), q[1]] : [q[0], b * (R + 6 + rnd(10))];
}

function reset(p, c = rnd(4) | 0) {
  p.c = c;
  const q = arm(c);
  p.x = q[0];
  p.y = q[1];
  p.st = 'in';
  p.path = [cornerOf(c, q), spot(c)];
}

function newPerson() {
  const p = {
    v: rnd(17, 27),
    skin: pick(SKIN),
    hair: pick(HAIR),
    coat: pick(COAT),
    leg: pick(['#2a2748', '#3d3a66', '#1c1a34', '#5a4a6e']),
    um: pick(UMB),
    open: 0,
    at: rnd(0.06, 0.3),
    none: Math.random() < 0.08,
    kid: Math.random() < 0.07,
    ph: rnd(9),
    wait: 0,
    path: [],
  };
  reset(p);
  return p;
}

for (let i = 0; i < 470; i++) {
  const p = newPerson(),
    r = Math.random();
  if (r < 0.72) {
    [p.x, p.y] = spot(p.c);
    p.st = 'wait';
    p.path = [];
    p.wait = rnd(0.1, 2.6);
  } else {
    const k = rnd(0.85);
    p.x += (p.path[0][0] - p.x) * k;
    p.y += (p.path[0][1] - p.y) * k;
  }
  people.push(p);
}

function startCross(p) {
  const r = Math.random(),
    to = r < 0.42 ? (p.c + 2) % 4 : r < 0.71 ? (p.c + 1) % 4 : (p.c + 3) % 4;
  const [a, b] = CORNERS[p.c],
    [c, d] = CORNERS[to];
  if (a !== c && b !== d) {
    const o = rnd(-15, 15),
      n = o * -a * b;
    p.path = [
      [a * R + o / 2, b * R + n / 2],
      [c * R + o / 2, d * R + n / 2],
    ];
  } else if (a !== c) {
    const y = b * (R + 3 + rnd(18));
    p.path = [
      [a * R, y],
      [c * R, y],
    ];
  } else {
    const x = a * (R + 3 + rnd(18));
    p.path = [
      [x, b * R],
      [x, d * R],
    ];
  }
  p.c = to;
  p.path.push(spot(to));
  p.st = 'cross';
  p.legs = 2;
}

function stepPeople(dt, rain) {
  const go = sig.phase === 'walk' && sig.t > 0 && sig.t < 8.5,
    late = sig.phase === 'clear' || (sig.phase === 'walk' && sig.t > 9);
  for (const p of people) {
    const want = rain > p.at && !p.none ? 1 : 0;
    if (p.lost) p.open = 0;
    else if (p.st === 'panic' && p.shock <= 0 && !p.keep) p.open = Math.max(0, p.open - dt * 5);
    else p.open = clamp(p.open + (want ? dt * 3.5 : -dt * 2.5), 0, 1);
    if (p.st === 'panic') {
      const x = p.x,
        y = p.y;
      stepPanic(p, dt);
      if (Math.abs(p.x - x) + Math.abs(p.y - y) > 0.2) ((p.hx = p.x - x), (p.hy = p.y - y));
      continue;
    }
    if (p.st === 'wait') {
      p.hx = p.hy = undefined; // 站着的人看着路口
      if (go) {
        p.wait -= dt;
        if (p.wait < 0) startCross(p);
      }
      continue;
    }
    const q = p.path[0];
    if (!q) {
      if (p.st === 'out') {
        if (p.extra) p.gone = 1;
        p.lost = 0;
        reset(p);
      } else if (Math.random() < 0.38) {
        p.st = 'out';
        const e = arm(p.c);
        p.path = [cornerOf(p.c, e), e];
      } else {
        p.st = 'wait';
        p.wait = rnd(0.1, 3);
      }
      continue;
    }
    const dx = q[0] - p.x,
      dy = q[1] - p.y,
      d = Math.hypot(dx, dy);
    if (d > 0.5) ((p.hx = dx), (p.hy = dy));
    const v = p.v * (p.st === 'cross' && late ? 1.7 : 1) * (p.none && rain > 0.2 ? 1.6 : 1 + rain * 0.15);
    if (d <= v * dt) {
      p.x = q[0];
      p.y = q[1];
      p.path.shift();
      if (p.st === 'cross' && --p.legs === 0) p.st = 'in';
    } else {
      p.x += (dx / d) * v * dt;
      p.y += (dy / d) * v * dt;
    }
    p.ph += v * dt * 0.32;
  }
  if (people.some((p) => p.gone)) people.splice(0, people.length, ...people.filter((p) => !p.gone));
}

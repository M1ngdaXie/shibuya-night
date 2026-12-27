// 进入、重开、结束一局

let homeCam = null;

function enterGame(map) {
  if (rush.on) endRush();
  // 在黑场里重新布置街面
  if (!homeCam) homeCam = { x: cam.x, y: cam.y, k: cam.k };
  game.map = map;
  game.best = bests[map];
  if (map === 'hw') {
    buildHighway();
    drift.want = false;
    game.on = true;
    resize(true);
    resetHw();
    return;
  }
  drift.on = false;
  drift.want = false;
  puffs.length = 0;
  skid.clearRect(0, 0, WW, WH);
  for (const l of lanes) l.cars = l.cars.filter((c) => c.s < -ARENA - 17);
  for (const p of people)
    if (p.st === 'cross') {
      p.st = 'wait';
      p.path = [];
      [p.x, p.y] = spot(p.c);
      p.wait = rnd(2);
    }
  game.on = true;
  resize(true);
  sig.phase = 'drive';
  sig.t = 0;
  resetRound();
}

function resetRound() {
  if (park.run) return startRun();
  if (game.map === 'hw') return resetHw();
  Object.assign(game, {
    state: 'ready',
    x: 0,
    y: 40,
    a: -Math.PI / 2,
    vx: 0,
    vy: 0,
    score: 0,
    time: START_TIME,
    n: 0,
    combo: 0,
    hold: 0,
    calm: 0,
    steer: 0,
    shake: 0,
    pops: [],
  });
  Object.assign(drift, { on: true, x: 0, y: 40, a: game.a, v: 0, slip: 0, trail: [], w: null });
  setCar(game.car);
  newTarget();
}

function setCar(i) {
  game.car = i % COUPES.length;
  drift.c = COUPES[game.car];
  warming.length = 0;
  warmCar(drift.c);
}

function endRound() {
  const q = game;
  q.score = Math.round(q.score);
  q.state = 'over';
  q.record = q.score > q.best;
  if (q.record) {
    q.best = bests[q.map] = q.score;
    try {
      localStorage.setItem(q.map === 'hw' ? 'shibuya-best-hw' : 'shibuya-best', q.best);
    } catch {}
  }
}

function leaveGame() {
  const wasHw = game.map === 'hw';
  hw.foe = hw.duel = null;
  game.map = 'city';
  game.on = false;
  puffs.length = 0;
  Object.assign(cam, homeCam, { vx: 0, vy: 0 });
  homeCam = null;
  resize();
  if (wasHw) {
    game.state = 'off';
    drift.on = false;
    drift.slip = 0;
    drift.trail = [];
    if (sig.phase !== 'drive') return;
  }
  game.on = false;
  game.state = 'off';
  drift.on = false;
  drift.slip = 0;
  drift.trail = [];
  sig.next = 'walk';
  setPhase('clear');
}

function timeUp() {
  game.time = 0;
  if (hw.duel) return ((hw.duel.late = 1), endDuel(false));
  bank();
  endRound();
}

// 两种玩法每一步的共同开头：更新飘字和震动，读取输入，首次操作时开始计时
function beginStep(dt) {
  const q = game;
  for (const p of q.pops) p.t += dt;
  q.pops = q.pops.filter((p) => p.t < 1.1);
  q.shake = Math.max(0, q.shake - dt * 3);
  const i = input();
  if (q.state === 'ready' && (i.s || i.g || i.r || i.h)) q.state = 'play';
  return q.state === 'play' ? i : { s: 0, g: 0, r: 0, h: 0 };
}

function stepGame(dt, wet) {
  if (!game.on) return;
  if (game.map === 'hw') stepHw(dt, wet);
  else stepDelivery(dt, wet);
}

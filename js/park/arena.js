// 地下的漂移场：一圈跑道，外面是水泥墩，里面是轮胎墙。平时有两台车不停地横着跑，也可以自己下场
const ARENA2 = { x: 262, y: 216, s: 56, out: 101, mid: 63, in: 26 }; // 中心、直道半长、外圈、行车线、内圈
// 离中间那条线段多远：跑道就是 in 到 out 之间的一圈
const ringD = (x, y) => Math.hypot(Math.max(Math.abs(x - ARENA2.x) - ARENA2.s, 0), y - ARENA2.y);
// 沿半径 r 的一圈走 q：返回位置和切线方向（顺时针）
function ringAt(q, r) {
  const { x, y, s } = ARENA2,
    c = Math.PI * r,
    L = 4 * s + 2 * c;
  q = mod(q, L);
  if (q < 2 * s) return [x - s + q, y - r, 0];
  if ((q -= 2 * s) < c) {
    const a = -Math.PI / 2 + q / r;
    return [x + s + Math.cos(a) * r, y + Math.sin(a) * r, a + Math.PI / 2];
  }
  if ((q -= c) < 2 * s) return [x + s - q, y + r, Math.PI];
  const a = Math.PI / 2 + (q - 2 * s) / r;
  return [x - s + Math.cos(a) * r, y + Math.sin(a) * r, a + Math.PI / 2];
}
const ringLen = (r) => 4 * ARENA2.s + 2 * Math.PI * r;

// ---------- 路障：切成小段，才能和车、人分出前后 ----------
const walls = [];
function buildWalls() {
  if (walls.length) return;
  const seg = (r, q0, len, H, paint, thick) => {
    const pts = [];
    for (let q = q0; q < q0 + len; q += 0.5)
      for (let e = 0; e < thick; e++) {
        const [x, y, a] = ringAt((q / r) * r, r + e);
        pts.push([x, y, q, e, a]);
      }
    pts.sort((p, k) => p[0] + p[1] - k[0] - k[1]);
    const mx = pts[(pts.length / 2) | 0],
      S = 26,
      U = 30,
      g = canvas(S * 2, U + 16),
      s0 = Math.round(mx[0] - mx[1]),
      q0s = Math.round((mx[0] + mx[1]) / 2);
    for (const [x, y, q, e, a] of pts) {
      const s = Math.round(x - y) - s0 + S,
        w = Math.round((x + y) / 2) - q0s + U,
        // 朝左下的面亮一点，朝右下的暗一点
        nx = Math.sin(a),
        ny = -Math.cos(a),
        lit = Math.abs(ny) > Math.abs(nx);
      paint(g, s, w, q, e, lit, H);
    }
    tintLine(g, 0.25);
    walls.push({ c: g.canvas, s: s0 - S, q: q0s - U, d: mx[0] + mx[1], x: mx[0], y: mx[1] });
  };
  const px = (g, c, s, q, h = 1) => ((g.fillStyle = c), g.fillRect(s, q, 1, h));
  // 水泥墩：下宽上窄，一段红一段白，隔几段有一盏黄灯
  const concrete = (g, s, w, q, e, lit, H) => {
    const red = mod(q, 28) < 14,
      j = mod(q, 14) < 0.8,
      c = j ? ['#4a4666', '#3a3654'] : red ? ['#e8505a', '#b03448'] : ['#f0f0fa', '#b4b4d0'];
    px(g, c[lit ? 0 : 1], s, w - H, H);
    px(g, red ? '#ff9a98' : '#ffffff', s, w - H);
    px(g, '#2a2844', s, w - 1);
    px(g, lit ? '#8a88a8' : '#6a6888', s, w - 3, 2);
  };
  // 轮胎墙：两层轮胎，刷了白漆的隔一个来一个
  const tyres = (g, s, w, q, e, lit, H) => {
    const k = Math.floor(q / 6),
      p = mod(q, 6),
      white = k % 3 === 0;
    for (let v = 0; v < H; v++) {
      const y = v % 5,
        c = y === 4 ? '#0c0a16' : p < 0.8 ? '#12101e' : white ? (y === 3 ? '#ffffff' : lit ? '#d8d4e8' : '#a8a4c4') : y === 3 ? '#54526e' : lit ? '#2e2c42' : '#201e32';
      px(g, c, s, w - 1 - v);
    }
  };
  const R1 = ARENA2.out + 1,
    L1 = ringLen(R1),
    n1 = Math.round(L1 / 14);
  for (let i = 0; i < n1; i++) seg(R1, (i * L1) / n1, L1 / n1 + 0.5, 9, concrete, 4);
  const R2 = ARENA2.in - 4,
    L2 = ringLen(R2),
    n2 = Math.round(L2 / 14);
  for (let i = 0; i < n2; i++) seg(R2, (i * L2) / n2, L2 / n2 + 0.5, 10, tyres, 5);
}
// 跑道不能走进去
function parkGrid(g) {
  if (park.lv !== 'b2') return;
  for (let cy = 0; cy < GD; cy++)
    for (let cx = 0; cx < GW; cx++) if (ringD((cx + 0.5) * CELL, (cy + 0.5) * CELL) < ARENA2.out + 8) g[cy * GW + cx] = 1;
}

// ---------- 胎印 ----------
let tracksC = null;
function markTrack(a, b, k = 0.34) {
  const g = tracksC;
  g.fillStyle = `rgba(10,8,24,${k})`;
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
  for (let i = 0; i < n; i++) {
    const x = a[0] + ((b[0] - a[0]) * i) / n,
      y = a[1] + ((b[1] - a[1]) * i) / n;
    g.fillRect(Math.round(x - y) + B2.ox, Math.round((x + y) / 2) + B2.oy, 2, 1);
  }
}

// ---------- 一直在跑的两台 ----------
const DRIFTERS = [
  { c: { ...COUPES[6], a: '#ff6a3a', b: '#1c1a34', n: '#ff8a3a', r: '#ffe0a0' }, q: 0, r: 58, w: 0 },
  { c: { ...COUPES[2], a: '#e8eaf8', b: '#d8405a', n: '#5fe8ff', r: '#ff5a7a' }, q: 280, r: 66, w: 2 },
];
function stepDrifters(dt) {
  for (const d of DRIFTERS) {
    d.t = (d.t || 0) + dt;
    const [x0, , h0] = ringAt(d.q, d.r),
      bend = h0 !== 0 && h0 !== Math.PI;
    d.v = (d.v || 100) + clamp((bend ? 104 : 132) - (d.v || 100), -90 * dt, 60 * dt);
    d.q += (d.v * dt * ringLen(d.r)) / ringLen(d.r);
    // 弯里大角度横着，直道上左右甩一下
    const want = bend ? 0.86 : 0.35 + 0.6 * Math.sin(d.t * 3.1 + d.w);
    d.slip = (d.slip || 0) + (want - (d.slip || 0)) * Math.min(1, dt * 4);
    const wob = Math.sin(d.t * 0.7 + d.w) * 7,
      [x, y, h] = ringAt(d.q, d.r + wob);
    d.x = x;
    d.y = y;
    d.a = h + d.slip;
    tyreWork(d, dt, Math.abs(d.slip));
    // 冲过人群时快门声和闪光
    for (const f of park.fans) if (Math.hypot(f.x - x, f.y - y) < 62) f.up = Math.max(f.up, 0.5);
    if (x0 < 0) d.q = 0;
  }
}
// 轮胎烟和胎印
function tyreWork(d, dt, slip) {
  const C = Math.cos(d.a),
    S = Math.sin(d.a);
  if (slip < 0.25) return void (d.pw = null);
  for (const m of [-1, 1]) {
    const p = [d.x - C * 9 - S * 6 * m, d.y - S * 9 + C * 6 * m];
    if (d.pw?.[m]) markTrack(d.pw[m], p, 0.1);
    (d.pw ||= {})[m] = p;
    if (Math.random() < dt * 34 * slip)
      puff(p[0] + rnd(-2, 2), p[1] + rnd(-2, 2), 1, { vx: -C * 16 + rnd(-10, 10), vy: -S * 16 + rnd(-10, 10), g: rnd(6, 10), life: rnd(0.9, 1.8), a: 0.34, c: Math.random() < 0.3 ? d.c.n : '#d8d4f0' });
  }
}

// ---------- 围着看的人 ----------
const FAN_LOOKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'k6', 'k7', 'k8', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'g1', 'g3'];
function buildFans() {
  const L = [],
    R0 = ARENA2.out + 13,
    len = ringLen(R0);
  for (let i = 0; i < 74; i++) {
    const row = hash(i, 8) > 0.66 ? 9 : 0,
      [x, y] = ringAt((i / 74) * len + hash(i, 7) * 6, R0 + row);
    if (x < 14 || y < 92 || x > B2.w - 7 || y > B2.d - 6) continue;
    if (Math.hypot(x - DISC.x, y - DISC.y - 10) < 34 || (Math.abs(x - 262) < 0 && y < 110)) continue;
    if (hash(i, 9) < 0.12) continue;
    // 0 朝右下 1 朝左下 2 朝左上 3 朝右上：都看着跑道
    const dx = ARENA2.x - x,
      dy = ARENA2.y - y;
    L.push({ o: FAN_LOOKS[(hash(i, 5) * FAN_LOOKS.length) | 0], x, y, dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3, up: 0, h: hash(i, 6), phone: hash(i, 4) > 0.6 });
  }
  return L;
}
function drawFan(g, p, ox, oy) {
  const s = Math.round(p.x - p.y) + ox,
    y = Math.round((p.x + p.y) / 2) + oy,
    im = humanSprite(p.o, 'stand', p.dir > 1, p.dir === 1 || p.dir === 2, (park.t + p.h * 9) % 4.1 < 0.13),
    hop = p.up > 0 ? Math.round(Math.abs(Math.sin(park.t * (9 + p.h * 4) + p.h * 9)) * 4) : park.beat > 0.55 && p.h > 0.5 ? 1 : 0;
  shadowAt(g, s, y, 7);
  g.drawImage(im, s - 8, y - im.height + 3 - hop);
  if (p.phone) {
    // 举着手机拍
    const d = p.dir === 1 || p.dir === 2 ? -1 : 1;
    g.fillStyle = '#16141f';
    g.fillRect(s + d * 7 - 1, y - 17 - hop, 3, 5);
    g.fillStyle = '#bfe8ff';
    if (p.dir > 1) g.fillRect(s + d * 7, y - 16 - hop, 1, 3);
    if (p.up > 0 && Math.sin(park.t * 23 + p.h * 60) > 0.93) {
      g.fillStyle = '#ffffff';
      g.fillRect(s + d * 7 - 3, y - 16 - hop, 7, 1);
      g.fillRect(s + d * 7, y - 19 - hop, 1, 7);
    }
  }
}

// ---------- 自己下场 ----------
const RUN_TIME = 40;
// 贴着外墙的五个得分点，按顺序亮
const CLIPS = [0.06, 0.27, 0.42, 0.62, 0.84].map((k) => {
  const r = ARENA2.out - 17,
    [x, y] = ringAt(k * ringLen(r), r);
  return { x, y };
});
function openArena() {
  openCard({
    title: '漂移场',
    line: pick(['一局四十秒。贴着墙漂过亮起来的圈，加时间', '“新来的？先绕两圈找找感觉。”', '“别怕墙。墙是朋友，就是有点硬。”']),
    h: 120,
    draw(g, t) {
      paintStage(g, ['coupe', COUPES[game.car]], t * 2.2);
      const c = pixText(`最高 ${bests.park}`, 20, '#ffe9a8');
      g.drawImage(c, 8, 104, c.width / 2, c.height / 2);
    },
    buttons: [
      ['下场', () => (closeCard(), fade(startRun)), 1],
      ['换一台', () => openPicker(true)],
      ['我就看看', closeCard],
    ],
  });
}
function startRun() {
  // 从靠镜头这边的直道起步，不会被中间的屏挡住
  const [x, y, a] = ringAt(ringLen(ARENA2.mid) * 0.48, ARENA2.mid);
  park.run = { z: 3, hits: 0, car: { c: COUPES[game.car] } };
  setCar(game.car);
  me.path = [];
  me.then = null;
  $('toast').classList.remove('on');
  game.on = true;
  Object.assign(game, { state: 'ready', x, y, a, vx: 0, vy: 0, score: 0, time: RUN_TIME, n: 0, combo: 0, hold: 0, calm: 0, steer: 0, shake: 0, pops: [], best: bests.park });
  Object.assign(drift, { on: true, x, y, a: game.a, v: 0, slip: 0, trail: [], w: null });
  hudKey = '';
  resize(true);
  cam.x = x - y;
  cam.y = (x + y) / 2;
}
function endRun() {
  park.run = null;
  game.on = false;
  game.state = 'off';
  drift.on = false;
  drift.slip = 0;
  drift.trail = [];
  hudKey = '';
  Object.assign(me, { x: 88, y: 128, dir: 0 });
  resize(true);
  room.follow = true;
  Object.assign(cam, roomCamTarget(), { vx: 0, vy: 0 });
  if (inPark()) note(game.score > 9000 ? '走出来的时候，全场都在拍手' : pick(['腿有点软。有人拍了拍你的肩膀', '轮胎冒着烟，手心全是汗']));
}
function stepDriftRun(dt) {
  const q = game,
    R = park.run,
    i = beginStep(dt);
  if (q.state === 'over') i.h = true;
  const { slip, sp, good } = driveCar(i, dt, 0);
  // 四个角碰到墙就弹回来
  const C = Math.cos(q.a),
    S = Math.sin(q.a);
  for (const u of [-14, 14])
    for (const v of [-6, 6]) {
      const x = q.x + C * u - S * v,
        y = q.y + S * u + C * v,
        d = ringD(x, y),
        cx = ARENA2.x + clamp(x - ARENA2.x, -ARENA2.s, ARENA2.s),
        nx = (x - cx) / (d || 1),
        ny = (y - ARENA2.y) / (d || 1);
      if (d > ARENA2.out) hit(-nx, -ny, d - ARENA2.out);
      else if (d < ARENA2.in) hit(nx, ny, ARENA2.in - d);
    }
  if (q.state === 'play') {
    q.time -= dt;
    if (good) {
      q.calm = 0;
      q.hold += dt;
      // 离外墙越近分越高
      const near = clamp((ringD(q.x, q.y) - 60) / 30, 0, 1);
      q.combo += sp * Math.min(1, slip) * dt * (0.9 + near * 0.7);
    } else if (q.combo && (q.calm += dt) > 0.9) bank();
    const z = CLIPS[R.z];
    if (good && Math.hypot(z.x - q.x, z.y - q.y) < 27) {
      const v = 250 * multi(),
        add = Math.max(0.4, 3 - q.n * 0.12);
      q.score += v;
      q.time = Math.min(60, q.time + add);
      q.n++;
      R.z = (R.z + 1) % CLIPS.length;
      pop('+' + v, '#ffd23f');
      sound.ding(multi());
      for (let k = 0; k < 18; k++) puff(z.x, z.y, 6, { r: 0.6, g: 0, life: rnd(0.4, 0.9), vx: rnd(-60, 60), vy: rnd(-60, 60), vz: rnd(30, 70), fall: 120, c: pick(NEON), a: 1 });
      for (const f of park.fans) if (Math.hypot(f.x - z.x, f.y - z.y) < 90) f.up = 2;
    }
    if (q.time <= 0) {
      q.time = 0;
      bank();
      q.score = Math.round(q.score);
      q.state = 'over';
      q.record = q.score > bests.park;
      if (q.record) {
        q.best = bests.park = q.score;
        savePark();
      }
      for (const f of park.fans) f.up = 3;
    }
  }
  Object.assign(drift, { x: q.x, y: q.y, a: q.a, v: sp, slip: good ? Math.min(1, slip * 1.4) : 0, brake: !!(i.h || i.r) });
  Object.assign(R.car, { x: q.x, y: q.y, a: q.a });
  tyreWork(R.car, dt, good ? Math.min(1, slip * 1.4) : 0);
  // 镜头
  const f = 1 - Math.exp(-dt * 4);
  cam.x += (q.x - q.y + (q.vx - q.vy) * 0.2 - cam.x) * f + rnd(-4, 4) * q.shake;
  cam.y += ((q.x + q.y) / 2 + (q.vx + q.vy) * 0.1 - 10 - cam.y) * f + rnd(-4, 4) * q.shake;
}
function drawZone(g, ox, oy) {
  if (!park.run || game.state === 'over') return;
  CLIPS.forEach((z, n) => {
    const on = n === park.run.z,
      s = Math.round(z.x - z.y) + ox,
      q = Math.round((z.x + z.y) / 2) + oy;
    g.fillStyle = on ? '#ffd23f' : '#7a78b8';
    for (const k of on ? [0, 0.5] : [0.4]) {
      const e = on ? (park.t * 0.8 + k) % 1 : k,
        r = 10 + e * 20;
      g.globalAlpha = on ? 0.95 * (1 - e) : 0.4;
      for (let i = 0; i < 80; i++) g.fillRect(Math.round(s + Math.cos(i / 12.73) * r), Math.round(q + (Math.sin(i / 12.73) * r) / 2), 2, 1);
    }
  });
  g.globalAlpha = 1;
}

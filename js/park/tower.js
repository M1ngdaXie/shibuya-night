// 立体车塔：十四个托盘挂在一圈链条上，像竖起来的传送带。要哪台，就把哪台转到门口，滑上转盘
const TOWER = { x: 176, y: 1, w: 54, d: 36, h: 204 };
const DISC = { x: TOWER.x + 27, y: 70, r: 23 }; // 门前的转盘
const TRAYS = 14,
  BELT = { x: TOWER.x + 27, y: 19, z: 5, r: 12, s: 150 }; // 链条：中线、最低点、转弯半径、直段长
const BELT_LEN = 2 * BELT.s + 2 * Math.PI * BELT.r,
  STEP_LEN = BELT_LEN / TRAYS;
// 全部赢过一遍才会掀开罩子的那台
const GOLD = { name: 'R34 金', m: 'gtr', a: '#e8b030', b: '#8a5a20', n: '#ffd23f', r: '#fff0c0' };
const COVERED = { name: '盖着车衣', m: 'gtr', a: '#7c80a0', b: '#7c80a1', r: '#4a4c68' };

const tw = {
  s: 0, // 链条转过的长度
  v: 0,
  phase: 'idle', // idle 停着 spin 找车 open 开门 roll 滑出来 show 展示 align 转正 back 收回去 shut 关门
  t: 0,
  want: -1,
  out: -1, // 转盘上是哪一台
  door: 0,
  a: Math.PI / 2, // 转盘上的车朝向
  y: BELT.y,
};
// 链条上长度 q 处的位置：最低点出发，往右上，翻过顶，从左边下来
function beltAt(q) {
  const { x, z, r, s } = BELT,
    k = (Math.PI * r) / 2;
  q = mod(q, BELT_LEN);
  if (q < k) return [x + Math.sin(q / r) * r, z + r - Math.cos(q / r) * r];
  if ((q -= k) < s) return [x + r, z + r + q];
  if ((q -= s) < k * 2) return [x + Math.cos(q / r) * r, z + r + s + Math.sin(q / r) * r];
  if ((q -= k * 2) < s) return [x - r, z + r + s - q];
  q -= s;
  return [x - Math.cos(q / r) * r, z + r - Math.sin(q / r) * r];
}
const trayCar = (i) => (i < 12 ? ['coupe', COUPES[i]] : i === 12 ? ['taxi', TAXIS[0]] : ['coupe', COUPES[12] || COVERED]);
const mineTray = (i) => i < 12 || (i === 13 && !!COUPES[12]);
const carOfTray = (i) => (i === 13 ? 12 : i);
const trayOfCar = (n) => (n === 12 ? 13 : n);
// 离门口还有多远：正负取近的那边
const beltGap = (i) => {
  const d = mod(-(i * STEP_LEN + tw.s), BELT_LEN);
  return d > BELT_LEN / 2 ? d - BELT_LEN : d;
};
function drawCarZ(g, [t, c], brake, x, y, z, a, ox, oy) {
  const p = carSprite(t, c, brake, a);
  g.drawImage(p.c, Math.round(x - y) + ox - p.x, Math.round((x + y) / 2) - z + oy - p.y);
}

// 叫一台车。已经在外面的先收回去
function callCar(i) {
  if (!mineTray(i)) return note(i === 12 ? '出租车是司机大叔存的，他去吃拉面了' : '这台盖着车衣，编号被人用胶带遮住了');
  if (tw.out === i && tw.phase === 'show') return;
  if (tw.phase === 'leave') return;
  tw.want = i;
  if (tw.phase === 'idle') towerGo('spin');
  else if (tw.phase === 'show') towerGo('align');
}
function towerGo(p) {
  tw.phase = p;
  tw.t = 0;
  if (p === 'spin') {
    rumble(0.5, 180, 1.1, 0.05);
    clack(0, 0.7);
  } else if (p === 'open' || p === 'shut') {
    rumble(0.7, 900, 0.32, 0.08, 'bandpass');
    clack(0.62, 0.7);
  } else if (p === 'roll' || p === 'back') rumble(1.2, 260, 0.7, 0.2);
}
const ease = (k) => k * k * (3 - 2 * k);
function stepTower(dt) {
  const w = tw;
  w.t += dt;
  if (w.phase === 'spin') {
    const d = beltGap(w.want),
      top = 140,
      go = clamp(d * 2.4, -top, top);
    w.v += clamp(go - w.v, -230 * dt, 230 * dt);
    const before = Math.floor(w.s / STEP_LEN);
    w.s += w.v * dt;
    if (Math.floor(w.s / STEP_LEN) !== before) clack(0, 0.45); // 每过一格咔嗒一声
    if (Math.abs(d) < 0.8 && Math.abs(w.v) < 14) {
      w.s += beltGap(w.want);
      w.v = 0;
      if (sound.on) for (const [k, f] of [[0, 880], [0.16, 1319]]) sound.tone(f, sound.ctx.currentTime + k, 0.3, 0.08);
      towerGo('open');
    }
  } else if (w.phase === 'open' || w.phase === 'open2') {
    w.door = Math.min(1, w.t / 0.7);
    if (w.door === 1) towerGo(w.phase === 'open' ? 'roll' : 'back');
  } else if (w.phase === 'roll') {
    const k = ease(Math.min(1, w.t / 1.3));
    w.out = w.want;
    w.a = Math.PI / 2;
    w.y = BELT.y + (DISC.y - BELT.y) * k;
    if (k === 1) {
      towerGo('shut');
      if (sound.on) blipHorn();
      park.onShow?.();
    }
  } else if (w.phase === 'shut') {
    w.door = Math.max(0, 1 - w.t / 0.7);
    if (w.door === 0) {
      w.phase = w.out >= 0 ? 'show' : 'idle';
      w.t = 0;
      if (w.want !== w.out) w.phase === 'show' ? towerGo('align') : towerGo('spin');
    }
  } else if (w.phase === 'align') {
    // 转回正面才能倒进去
    const d = mod(Math.PI / 2 - w.a, Math.PI * 2);
    w.a += Math.min(d, dt * 4);
    if (d < 0.02) {
      towerGo('open2');
      rumble(0.7, 900, 0.32, 0.08, 'bandpass');
    }
  } else if (w.phase === 'back') {
    const k = ease(Math.min(1, w.t / 1.2));
    w.y = DISC.y + (BELT.y - DISC.y) * k;
    if (k === 1) {
      w.out = -1;
      towerGo('shut');
    }
  }
  if (w.phase === 'show' || (w.phase === 'shut' && w.out >= 0)) w.a = mod(w.a + dt * 0.42, Math.PI * 2);
}

// ---------- 画 ----------
let towerBack = null;
const TW_PAD = 30;
// 塔里面：后墙、导轨、链条，一层一条灯
function paintTowerBack() {
  const { x, y, w, d, h } = TOWER;
  towerBack = canvas(w + d + TW_PAD * 2, h + (w + d) / 2 + TW_PAD * 2);
  const ox = TW_PAD - (x - y - d),
    oy = TW_PAD + h - Math.floor((x + y) / 2);
  Object.assign(towerBack, { ox, oy });
  use(towerBack, ox, oy);
  const G = TONE.gun;
  inkL(x, y + d, 0, w, h, (u, v) => (v % 2 && u % 9 === 4 ? '#17152c' : '#110f22'));
  // 后墙的钢板和每层的灯管
  inkL(x + 14, y + d - 14, 14, w - 14, h - 22, (u, v) => {
    const k = v % 27;
    return k === 0 ? '#5fe8ff' : k === 1 || k === 26 ? '#1f5a7c' : k > 20 ? '#1c2f50' : u % 8 === 0 ? '#16142c' : '#1d1b38';
  });
  for (const u of [11, 23, 31, 43]) inkL(x + u, y + d - 6, 2, 2, h - 8, (a, v) => (a ? G[1] : v % 6 < 2 ? G[4] : G[2]));
}
// 塔身正面的钢架、右侧的招牌面、顶上的机房。玻璃的地方只留一点反光
function paintTower() {
  const { w, d, h } = TOWER,
    { gun: G, black: K, steel: S } = TONE,
    glass = (u, v) => {
      const p = mod(u - v * 0.5, 46);
      return p < 3 ? 'rgba(190,230,255,.17)' : p > 5 && p < 7 ? 'rgba(190,230,255,.1)' : 'rgba(110,170,230,.05)';
    };
  inkR(w, d, 0, d, h, (u, v) => {
    if (u < 2) return G[4];
    if (u > d - 3) return K[1];
    if (v > 40 && v < 180 && u > 7 && u < 29) return u === 8 || u === 28 || v === 41 || v === 179 ? K[4] : K[0];
    if (v < 9) return (u + v) % 10 < 5 ? '#d8a02a' : K[1];
    return v % 27 === 0 ? K[0] : v % 27 === 1 ? K[3] : (u === 4 || u === 32) && v % 9 === 4 ? S[2] : K[2];
  });
  inkL(0, d, 0, w, h, (u, v) => {
    const frame = u < 3 || u > w - 4,
      beam = v > 30 && (v - 14) % 27 < 2,
      door = u > 13 && u < 40 && v < 31;
    if (door) return u < 16 || u > 37 || v > 27 ? ((u + v) % 6 < 3 ? '#ffc83a' : K[0]) : 0;
    if (v > h - 6) return G[v === h - 1 ? 5 : 3];
    if (v < 31) return u < 3 ? G[4] : v % 8 === 0 ? K[0] : v % 8 === 7 ? G[3] : G[2];
    if (frame) return u === 0 || u === w - 1 ? G[5] : u === 1 || u === w - 2 ? G[3] : G[1];
    if (beam) return (v - 14) % 27 ? G[4] : G[1];
    return glass(u, v);
  });
  // 门楣上的显示屏
  inkL(14, d, 32, 26, 9, (u, v) => (!u || !v || u === 25 || v === 8 ? G[4] : '#0a0812'));
  // 顶上：机房、卷扬轮、红色航空灯
  inkT(0, 0, w, d, h, (a, b) => (a > w - 2 || b > d - 2 ? G[5] : a < 2 || b < 2 ? G[2] : (a | 0) % 9 === 0 || (b | 0) % 9 === 0 ? G[1] : G[2]));
  crate(8, 6, h, 26, 20, 11, G, { l: (u, v) => (v % 3 === 1 && u > 2 && u < 23 ? K[1] : G[3]) });
  keg(43, 17, h, 7, 6, S, S[1]);
  crate(18, 13, h + 11, 3, 3, 9, K);
}
// lo：从多高的地方开始露出来。地面上只看得见塔顶那一截
function drawTowerInside(g, ox, oy, lo = 0) {
  const { x, y, w, d, h } = TOWER,
    p = (a, z) => [a - y - d + ox, (a + y + d) / 2 - z + oy];
  g.save();
  g.beginPath();
  for (const q of [p(x, h), p(x + w, h), p(x + w, lo), p(x, lo)]) g.lineTo(...q);
  g.closePath();
  g.clip();
  g.drawImage(towerBack.canvas, ox - towerBack.ox, oy - towerBack.oy);
  const list = [];
  for (let i = 0; i < TRAYS; i++) {
    const [cx, z] = beltAt(i * STEP_LEN + tw.s);
    list.push([z, cx, i]);
  }
  use(g, ox, oy);
  for (const [z, cx, i] of list.sort((a, b) => a[0] - b[0])) {
    const Z = Math.round(z),
      X = Math.round(cx);
    // 托盘：一块钢板，前沿有编号灯
    flat(X - 9, BELT.y - 16, X + 9, BELT.y + 17, Z - 1, '#3a3d5a');
    face({ x0: X - 9, x1: X + 9, y0: 0, y1: BELT.y + 17 }, 'l', 0, Z - 3, 18, 2, '#8a90b4');
    if (i === tw.out) continue;
    drawCarZ(g, trayCar(i), false, X, BELT.y, Z, Math.PI / 2, ox, oy);
    if (i === tw.want && tw.phase === 'spin' && st.t % 0.3 < 0.16)
      face({ x0: X - 9, x1: X + 9, y0: 0, y1: BELT.y + 17 }, 'l', 0, Z - 3, 18, 2, '#ffe060');
  }
  g.restore();
}
// 门前会动的：卷帘门、编号屏
function drawTowerFront(g, ox, oy) {
  use(g, ox, oy);
  const b = { x0: TOWER.x, x1: TOWER.x + TOWER.w, y0: TOWER.y, y1: TOWER.y + TOWER.d },
    up = Math.round(tw.door * 27);
  for (let v = up; v < 28; v++) face(b, 'l', 16, v, 22, 1, (v - up) % 4 === 0 ? '#4a4e6c' : (v - up) % 4 === 3 ? '#a8b0cc' : '#7a82a4');
  if (up < 27) face(b, 'l', 16, up, 22, 1, '#ffc83a');
}
function drawTowerLeds(g, ox, oy, lo = 0) {
  use(g, ox, oy);
  const b = { x0: TOWER.x, x1: TOWER.x + TOWER.w, y0: TOWER.y, y1: TOWER.y + TOWER.d },
    t = park.t,
    busy = tw.phase !== 'idle' && tw.phase !== 'show';
  // 两边立柱上的灯带：平时慢慢流，找车时往上窜
  for (let v = Math.max(32, lo); v < TOWER.h - 6; v += 1) {
    const k = mod(v / 60 - t * (busy ? 1.6 : 0.3), 1),
      c = k > 0.86 ? '#ffffff' : rainbow(v / 420 + t * 0.03);
    face(b, 'l', 1, v, 1, 1, c);
    face(b, 'l', TOWER.w - 2, v, 1, 1, c);
  }
  if (!lo) {
  // 门楣：正在转的编号
  const near = [...Array(TRAYS).keys()].sort((p, q) => Math.abs(beltGap(p)) - Math.abs(beltGap(q)))[0],
    n = tw.phase === 'spin' ? near : tw.out >= 0 ? tw.out : near,
    s = String(n + 1).padStart(2, '0');
  upABC([b.x0 + 17, b.y1, 1], 34, s, 1, tw.phase === 'spin' ? '#ffd23f' : '#4dffb8');
  if (busy) for (let i = 0; i < 3; i++) if (Math.floor(t * 6) % 3 >= i) face(b, 'l', 27 + i * 4, 35, 2, 3, '#ff6a3a');
  if (!busy) upABC([b.x0 + 28, b.y1, 1], 34, tw.out >= 0 ? 'GO' : 'OK', 1, '#7fe8ff');
  }
  // 右侧竖着的霓虹字
  const on = !(t % 13 < 0.4 && Math.sin(t * 70) > 0);
  [...(lo ? '大黑Ｐ' : '大黑立体车库')].forEach((c, i) => {
    const im = pixText(c, 15, on ? (i < 2 ? '#7ffcf2' : '#ff7ac2') : '#5a3a5c'),
      s0 = TOWER.x + TOWER.w - (TOWER.y + 18) + ox,
      q = Math.floor((TOWER.x + TOWER.w + TOWER.y + 18) / 2) + oy - 176 + i * 22;
    g.drawImage(im, s0 - (im.width >> 1), q);
  });
  // 顶上的红灯
  if (t % 1.6 < 0.8) bar(TOWER.x + 19 - TOWER.y - 14 + ox, Math.floor((TOWER.x + TOWER.y + 33) / 2) + oy - TOWER.h - 22, 3, 3, '#ff4a4a');
}
// 转盘：钢板、刻度跟着车转，外圈一圈灯
function drawDisc(g, ox, oy, glow) {
  const { x, y, r } = DISC,
    s = x - y + ox,
    q = (x + y) / 2 + oy,
    spin = tw.out >= 0 ? tw.a : 0;
  if (!glow) {
    for (let j = -r; j <= r; j++) {
      const k = Math.sqrt(1 - (j / (r + 0.5)) ** 2) * r * 0.7071 * 2;
      g.fillStyle = '#23223a';
      g.fillRect(Math.round(s - k - 2), Math.round(q + j * 0.7071), Math.round(k * 2 + 4), 1);
    }
    for (let j = -r + 2; j <= r - 2; j++) {
      const k = Math.sqrt(1 - (j / (r - 1.5)) ** 2) * (r - 2) * 1.4142;
      g.fillStyle = j & 1 ? '#5a5f80' : '#646a8c';
      g.fillRect(Math.round(s - k), Math.round(q + j * 0.7071), Math.round(k * 2), 1);
    }
    for (let i = 0; i < 12; i++)
      for (let e = 9; e < r - 3; e++) {
        const a = spin + (i / 12) * Math.PI * 2,
          X = Math.cos(a) * e,
          Y = Math.sin(a) * e;
        g.fillStyle = i % 3 ? '#4a4e6e' : '#ffc83a';
        if (i % 3 || e > r - 9) g.fillRect(Math.round(s + X - Y), Math.round(q + (X + Y) / 2), 1, 1);
      }
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2,
      X = Math.cos(a) * (r + 1),
      Y = Math.sin(a) * (r + 1),
      k = mod(i / 24 - park.t * (tw.out >= 0 ? 0.5 : 0.15), 1);
    g.fillStyle = k > 0.8 ? '#ffffff' : tw.phase === 'spin' ? '#ffb03a' : rainbow(i / 72 + park.t * 0.05);
    g.fillRect(Math.round(s + X - Y), Math.round(q + (X + Y) / 2), 2, 1);
  }
}

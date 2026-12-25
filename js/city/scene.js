// 涩谷画面

const HACHI = [
  '...o.......',
  '..ooo..oo..',
  '..olloooo..',
  '.ollloood..',
  '.oeoloeod..',
  '.wwwwoood..',
  '.wewwoodd..',
  '..wwwoodd..',
  '..rrrrrrd..',
  '..wwlooddd.',
  '..wwlooood.',
  '..wwloooodo',
  '..wloooodoo',
  '..wloodoodo',
  '..ww.wwoodd',
];
// 树：几团叶子，亮的在左上
function paintTree(t) {
  const L = TONE.leaf,
    [s, q] = [P.ox + t.x - t.y, P.oy + Math.floor((t.x + t.y) / 2)];
  crate(t.x - 5, t.y - 5, 0, 10, 10, 3, TONE.walnut, { t: () => TONE.wood[0] });
  bar(s - 2, q - 15, 4, 13, '#6b4048');
  bar(s - 2, q - 15, 1, 13, '#96604e');
  bar(s + 1, q - 15, 1, 13, '#43243a');
  for (const [cx, cy, r] of [
    [4, -16, 8],
    [-6, -17, 8],
    [5, -24, 8],
    [-4, -26, 9],
    [0, -20, 9],
    [0, -31, 6],
  ])
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y * 1.15) / r + (hash(x + cx * 7 + t.x, y + cy * 5) - 0.5) * 0.22;
        if (d > 1) continue;
        const k = (-x * 0.6 - y) / r + (hash(x + cx, y * 3 + cy) - 0.5) * 0.7;
        dot1(s + cx + x, q + cy + y, L[d > 0.86 && k < 0.2 ? 0 : k > 0.95 ? 3 : k > 0.3 ? 2 : k > -0.4 ? 1 : 0]);
      }
}

function drawProps(g, ox, oy) {
  // 路灯、信号灯、树、忠犬像
  const list = [];
  const at = (x, y) => [x - y + ox, ((x + y) / 2 + oy) | 0];
  for (const l of LAMPS)
    list.push({
      d: l.x + l.y,
      x: l.x,
      y: l.y,
      f() {
        const on = lit('lamps');
        prop(g, 'lamp' + on, l.x, l.y, ox, oy, () => {
          const [s, q] = [P.ox + l.x - l.y, P.oy + Math.floor((l.x + l.y) / 2)];
          bar(s, q - 30, 1, 30, '#8a84b4');
          bar(s + 1, q - 30, 1, 30, '#4e4878');
          bar(s - 1, q - 5, 4, 5, '#5e588c');
          bar(s - 1, q - 5, 1, 5, '#8a84b4');
          bar(s - 3, q - 33, 8, 2, '#5e588c');
          bar(s - 2, q - 34, 6, 1, '#8a84b4');
          bar(s - 2, q - 31, 6, 2, on ? '#fff3cf' : '#5a5478');
          bar(s - 1, q - 29, 4, 1, on ? '#ffd890' : '#3a3458');
        });
      },
    });
  const walk = sig.phase === 'walk' && sig.t > 0,
    blink = walk && sig.t > 9 && sig.t % 0.5 < 0.25;
  for (const [a, b] of CORNERS) {
    const x = a * (R + 4),
      y = b * (R + 4);
    list.push({
      d: x + y,
      x,
      y,
      f() {
        const [s, q] = at(x, y);
        prop(g, 'signal', x, y, ox, oy, () => {
          const [s, q] = [P.ox + x - y, P.oy + Math.floor((x + y) / 2)];
          bar(s, q - 24, 1, 24, '#a49cc8');
          bar(s + 1, q - 22, 1, 22, '#5e588c');
          bar(s - 1, q - 3, 4, 3, '#5e588c');
          bar(s - 3, q - 32, 7, 12, '#2c2650');
          bar(s - 3, q - 32, 1, 12, '#5a5488');
          bar(s - 3, q - 32, 7, 1, '#7a74a8');
        });
        g.fillStyle = walk ? '#4a1c30' : '#ff3b4e';
        g.fillRect(s - 1, q - 29, 3, 3);
        g.fillStyle = walk && !blink ? '#3dffb0' : '#154a40';
        g.fillRect(s - 1, q - 25, 3, 3);
      },
    });
  }
  for (const t of TREES)
    list.push({
      d: t.x + t.y,
      x: t.x,
      y: t.y,
      f() {
        const [s, q] = at(t.x, t.y);
        prop(g, 'tree' + t.x, t.x, t.y, ox, oy, () => paintTree(t));
        for (let i = 0; i < 9; i++) {
          g.fillStyle = Math.sin(st.t * 2 + i * 2 + t.o * 9) > -0.3 ? (xmas() ? FAIRY[i % 5] : '#ffe3a0') : '#a8763f';
          g.fillRect(s - 9 + ((i * 37) % 19), q - 31 + ((i * 23) % 19), 1, 1);
        }
        if (xmas()) {
          // 树顶的星星
          g.fillStyle = '#ffe45f';
          g.fillRect(s - 2, q - 38, 5, 1);
          g.fillRect(s, q - 40, 1, 5);
          g.fillRect(s - 1, q - 39, 3, 3);
        }
      },
    });
  for (const t of STALLS)
    list.push({
      d: (t.x0 + t.x1 + t.y0 + t.y1) / 2,
      x: t.x0,
      y: t.y0,
      f() {
        drawStall(t);
      },
    });
  for (const [x, y] of VENDING)
    list.push({
      d: x + y,
      x,
      y,
      f() {
        drawVending(x, y);
      },
    });
  list.push({
    d: 318,
    x: 159,
    y: 159,
    f() {
      prop(g, 'dog', 159, 159, ox, oy, () => {
        const S = TONE.steel;
        crate(151, 152, 0, 16, 14, 3, S);
        crate(153, 154, 3, 12, 10, 7, S, { l: (u, v) => (u > 2 && u < 9 && v > 1 && v < 5 ? (v === 3 ? '#fff0c0' : '#c98a34') : S[3]) });
        // 忠犬八公：蹲着，一只耳朵垂下来
        stamp(159, 159, 8, HACHI, { k: '#7a4a38', o: '#e0a060', l: '#ffd498', d: '#b87844', w: '#fff4e0', e: '#2a1830', r: '#d8405a' });
      });
    },
  });
  return list;
}

const cityBlit = (g, c) => g.drawImage(c.canvas, view.x, view.y, view.w, view.h, 0, 0, view.w, view.h);

// 湿地面：压暗路面，再叠上建筑、大屏幕和车灯的倒影
function drawWetGround(g, ox, oy) {
  const { w, h, y: vy } = view,
    { rain, wet, t } = st;
  g.fillStyle = `rgba(8,6,30,${wet * 0.34})`;
  g.fillRect(0, 0, w, h);
  const q = wetC;
  q.globalCompositeOperation = 'source-over';
  q.clearRect(0, 0, w, h);
  // 静态倒影和大屏幕倒影先合在一起，再逐行错位成水波
  const r = mirC;
  r.globalCompositeOperation = 'source-over';
  r.globalAlpha = 1;
  r.clearRect(0, 0, w, h);
  blitRefl(r);
  r.globalAlpha = 0.75;
  blitScreen(r, ox, oy, true);
  const amp = 0.6 + rain * 1.6;
  for (let y = 0; y < h; y += 2)
    q.drawImage(
      mirC.canvas,
      0,
      y,
      w,
      2,
      Math.round(Math.sin((y + vy) * 0.55 + t * 4) * amp * Math.sin((y + vy) * 0.13 - t * 1.7)),
      y,
      w,
      2,
    );
  q.globalCompositeOperation = 'lighter';
  use(q, ox, oy, true);
  for (const l of lanes) for (const c of l.cars) carReflect(l, c);
  q.globalCompositeOperation = 'destination-in';
  cityBlit(q, layer.mask);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = wet * 0.85;
  g.drawImage(q.canvas, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

function drawDriftGlow(g, ox, oy) {
  const d = drift,
    C = Math.cos(d.a),
    S = Math.sin(d.a),
    bx = d.x + C * 28,
    by = d.y + S * 28;
  neonAt(g, d.c.n, d.x, d.y, ox, oy, 1);
  neonAt(g, d.c.n, d.x, d.y, ox, oy, 0.4 + st.wet * 0.5);
  g.drawImage(beam, (bx - by + ox - 26) | 0, ((bx + by) / 2 + oy - 14) | 0);
  drawTrail(g, ox, oy);
  for (const c of rush.extra) {
    neonAt(g, c.c.n, c.x, c.y, ox, oy, 1);
    const u = c.x + Math.cos(c.a) * 28,
      v = c.y + Math.sin(c.a) * 28;
    g.drawImage(beam, (u - v + ox - 26) | 0, ((u + v) / 2 + oy - 14) | 0);
    drawTrail(g, ox, oy, c.trail);
  }
}

// 收集所有会动或会挡住人的东西，分成远侧街道和路口两组
function collectActors(g, ox, oy) {
  const { w, h } = view,
    far = [],
    near = [];
  const put = (o) => ((o.x < -B && o.y < B) || (o.y < -B && o.x < B) ? far : near).push(o);
  for (const p of people) {
    const s = p.x - p.y + ox,
      q = (p.x + p.y) / 2 + oy;
    if (s > -6 && s < w + 6 && q > -4 && q < h + 16) put({ x: p.x, y: p.y, d: p.x + p.y, p });
  }
  for (const l of lanes)
    for (const c of l.cars) {
      const m = l.dir * (c.s - c.len / 2),
        x = l.ax === 'x' ? m : l.off,
        y = l.ax === 'x' ? l.off : m;
      put({ x, y, d: x + y, l, c });
    }
  if (drift.on)
    put({
      x: drift.x,
      y: drift.y,
      d: drift.x + drift.y,
      f() {
        drawCarAt(g, 'coupe', drift.c, drift.brake, drift.x, drift.y, drift.a, ox, oy);
      },
    });
  for (const c of rush.extra)
    put({
      x: c.x,
      y: c.y,
      d: c.x + c.y,
      f() {
        drawCarAt(g, 'coupe', c.c, true, c.x, c.y, c.a, ox, oy);
      },
    });
  for (const u of rush.umb)
    put({
      x: u.x,
      y: u.y,
      d: u.x + u.y,
      f() {
        drawUmbrella(g, u, ox, oy);
      },
    });
  for (const p of puffs)
    put({
      x: p.x,
      y: p.y,
      d: p.x + p.y + 6,
      f() {
        drawPuff(g, p, ox, oy);
      },
    });
  drawProps(g, ox, oy).forEach(put);
  if (game.on) barriers().forEach(put);
  return { far, near };
}

function paintActors(g, list, ox, oy) {
  list.sort((a, b) => a.d - b.d);
  for (const o of list) o.p ? drawPerson(g, o.p, ox, oy) : o.c ? drawCar(o.l, o.c, ox, oy) : o.f();
}

// 闪烁的招牌和楼顶的航空灯
function drawBlinkers(g, l, ox, oy) {
  const { t } = st;
  flickers.forEach((f, i) => {
    if (f.l === l && lit(f.z) && Math.sin(t * 1.3 + i * 4) > 0.82 && Math.sin(t * 31 + i) > 0) f.p(false);
  });
  for (const b of beacons)
    if (b.l === l && (t + b.o) % 2 < 1) {
      g.fillStyle = '#ff3b4e';
      g.fillRect(b.s + ox - 1, b.q + oy, 3, 2);
    }
}

// 雨雾和雨丝，两张地图共用
function drawWeather(g, rain) {
  if (rain <= 0.01) return;
  g.fillStyle = `rgba(70,84,150,${rain * rain * 0.2})`;
  g.fillRect(0, 0, view.w, view.h);
  drawRain(g, rain, view);
}

function renderCity() {
  const g = G,
    ox = CX - view.x,
    oy = CY - view.y;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  drawScreen(st.t);

  // 地面与地面上的光
  cityBlit(g, layer.ground);
  cityBlit(g, skid);
  if (st.wet > 0.01) drawWetGround(g, ox, oy);
  g.globalCompositeOperation = 'lighter';
  drawTarget(g, ox, oy);
  for (const l of lanes) for (const c of l.cars) carGlow(g, l, c, ox, oy);
  if (drift.on) drawDriftGlow(g, ox, oy);
  g.globalCompositeOperation = 'source-over';
  drawSplash(g, view);

  // 分三层遮挡：后方建筑 → 远侧街道 → 东西建筑 → 路口 → 南侧屋顶
  use(g, ox, oy);
  const { far, near } = collectActors(g, ox, oy);
  blitLayer(g, 'n');
  drawSign(g, ox, oy);
  blitScreen(g, ox, oy, false);
  drawBlinkers(g, 'n', ox, oy);
  paintActors(g, far, ox, oy);
  blitLayer(g, 'ew');
  drawBlinkers(g, 'ew', ox, oy);
  paintActors(g, near, ox, oy);
  cityBlit(g, layer.s);
  drawBlinkers(g, 's', ox, oy);

  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.75 + st.rain * 0.25;
  blitGlow(g);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  drawGloom(g, ox, oy);
  drawWeather(g, st.rain);
  drawOver(g, ox, oy);
}

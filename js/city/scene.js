// 涩谷画面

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
        const [s, q] = at(l.x, l.y);
        g.fillStyle = '#77709f';
        g.fillRect(s, q - 30, 1, 30);
        g.fillStyle = lit('lamps') ? '#fff3cf' : '#5a5478';
        g.fillRect(s - 1, q - 32, 3, 2);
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
        g.fillStyle = '#8f88b8';
        g.fillRect(s, q - 24, 1, 24);
        g.fillStyle = '#15112b';
        g.fillRect(s - 2, q - 30, 5, 9);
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
        g.fillStyle = '#4a3350';
        g.fillRect(s - 1, q - 10, 3, 10);
        for (const [c, r, dx, dy] of [
          ['#1d4a4a', 11, 0, 0],
          ['#2c6b58', 9, -1, -2],
          ['#469268', 5, -3, -5],
        ]) {
          g.fillStyle = c;
          for (let y = -r; y <= r; y++) {
            const w = Math.sqrt(r * r - y * y) | 0;
            g.fillRect(s + dx - w, q - 20 + dy + ((y * 0.8) | 0), w * 2 + 1, 1);
          }
        }
        for (let i = 0; i < 9; i++) {
          g.fillStyle = Math.sin(st.t * 2 + i * 2 + t.o * 9) > -0.3 ? (xmas() ? FAIRY[i % 5] : '#ffe3a0') : '#a8763f';
          g.fillRect(s - 8 + ((i * 37) % 17), q - 27 + ((i * 23) % 15), 1, 1);
        }
        if (xmas()) {
          // 树顶的星星
          g.fillStyle = '#ffe45f';
          g.fillRect(s - 2, q - 32, 5, 1);
          g.fillRect(s, q - 34, 1, 5);
          g.fillRect(s - 1, q - 33, 3, 3);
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
      const b = { x0: 153, y0: 154, x1: 165, y1: 164 };
      box(b, 0, 7, '#8f88b0', '#6a638e', '#4e486f');
      const [s, q] = at(159, 159),
        y = q - 8;
      g.fillStyle = '#a8794f';
      g.fillRect(s - 3, y - 6, 5, 6);
      g.fillRect(s - 5, y - 11, 6, 5);
      g.fillRect(s - 5, y - 13, 1, 2);
      g.fillRect(s, y - 13, 1, 2);
      g.fillRect(s + 2, y - 3, 2, 2);
      g.fillStyle = '#d9a978';
      g.fillRect(s - 5, y - 9, 3, 2);
      g.fillRect(s - 3, y - 5, 2, 4);
      g.fillStyle = '#2a1c33';
      g.fillRect(s - 6, y - 9, 1, 1);
      g.fillRect(s - 3, y - 10, 1, 1);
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

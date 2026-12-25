// 房间外面的街区：楼下是拉面店和居酒屋，四周是下雨的街和屋顶
const TOWN = { w: 1240, h: 1080, ox: 620, oy: 490, drop: 66 }; // drop：房间在二楼，离街面的高度
let townBack = null,
  townFront = null;
const town = { walkers: [], cars: [] };
const HOUSE = { x0: -6, x1: ROOM.w, y0: -6, y1: ROOM.d };
const ST1 = { a: ROOM.d + 16, b: ROOM.d + 74 }, // 左前方的街，沿 x 方向，y 从 a 到 b
  ST2 = { a: ROOM.w + 16, b: ROOM.w + 74 }; // 右前方的街，沿 y 方向

// 房间的轮廓
function roomPath(g, ox, oy) {
  const p = (x, y, z) => [x - y + ox, (x + y) / 2 - z + oy],
    { w, d, h } = ROOM;
  g.beginPath();
  for (const q of [p(-6, d, h), p(-6, -6, h), p(w, -6, h), p(w, -6, -1), p(w, d, -10), p(-6, d, -7)]) g.lineTo(...q);
  g.closePath();
}

function paintStreet(g) {
  const { w, h, ox, oy, drop } = TOWN,
    im = g.createImageData(w, h);
  for (let py = 0, k = 0; py < h; py++)
    for (let px = 0; px < w; px++, k += 4) {
      const s = px - ox,
        q = (py - oy - drop) * 2,
        x = (q + s) / 2,
        y = (q - s) / 2,
        r1 = y > ST1.a && y < ST1.b,
        r2 = x > ST2.a && x < ST2.b,
        n = noise(px / 26, py / 12) * 10 + hash(px, py) * 5;
      let c;
      if (r1 || r2) {
        c = [30 + n, 28 + n, 54 + n];
        const along = r1 ? x : y,
          off = r1 ? y - ST1.a : x - ST2.a,
          cross = r1 && r2;
        if (!cross) {
          const near = r1 ? ST2.a - x : ST1.a - y,
            z = near > 4 && near < 24;
          if (z && mod(off, 10) < 5) c = [150 + n, 146 + n, 178 + n];
          else if (Math.abs(off - 29) < 0.7 && mod(along, 20) < 11 && !z) c = [180, 150, 84];
          else if (off < 2.2 || off > 55.8) c = [104, 98, 134];
        }
      } else {
        const t = (Math.floor(x / 7) + Math.floor(y / 7)) & 1;
        c = [50 + n + t * 5, 45 + n + t * 5, 74 + n + t * 5];
      }
      im.data[k] = c[0];
      im.data[k + 1] = c[1];
      im.data[k + 2] = c[2];
      im.data[k + 3] = 255;
    }
  g.putImageData(im, 0, 0);
}

// 自己家楼下：木墙、两家店、二楼地板下的横梁
function paintDownstairs(mirror) {
  const b = HOUSE,
    top = TOWN.drop - 9;
  seed = 512;
  face(b, 'l', 0, 0, lenOf(b, 'l'), top, '#6b4029');
  face(b, 'r', 0, 0, lenOf(b, 'r'), top, '#4e2e20');
  for (let u = 0; u < lenOf(b, 'l'); u += 12) face(b, 'l', u, 0, 1, top, '#523020');
  for (let u = 0; u < lenOf(b, 'r'); u += 12) face(b, 'r', u, 0, 1, top, '#3c2218');
  shopFront(b, 'l', 8, 58, 'ramen');
  shopFront(b, 'l', 124, 58, 'izakaya');
  shopFront(b, 'r', 12, 56, 'sushi');
  shopFront(b, 'r', 98, 58, 'konbini');
  // 上楼的门和信箱
  face(b, 'l', 82, 0, 24, 40, '#3a2218');
  face(b, 'l', 84, 0, 20, 36, '#c08552');
  for (let v = 12; v < 32; v += 7) for (let u = 86; u < 102; u += 5) face(b, 'l', u, v, 4, 6, '#ffe2a6');
  face(b, 'l', 110, 14, 8, 9, '#d9705f');
  if (!mirror) {
    face(b, 'l', 0, top - 3, lenOf(b, 'l'), 3, '#8a5636');
    face(b, 'r', 0, top - 3, lenOf(b, 'r'), 3, '#6b4029');
  }
}

function buildTown() {
  if (townBack) return;
  const { w, h, ox, oy, drop } = TOWN,
    keep = [glows.length, beacons.length, flickers.length, STEAM.length];
  townBack = canvas(w, h);
  townFront = canvas(w, h);
  paintStreet(townBack);

  const list = [];
  seed = 2024;
  const lot = (g, x0, y0, H, shop) => {
    const s = x0 - y0,
      q = (x0 + y0) / 2 + drop;
    if (Math.abs(s) > ox + 90 || q < -oy - 60 || q > h - oy + 160) return;
    list.push({
      g,
      x0,
      y0,
      x1: x0 + 84,
      y1: y0 + 84,
      h: H | 0,
      l: 'town',
      p: spick(PAL),
      seed: 1 + ((sr() * 1e6) | 0),
      win: spick(['grid', 'grid', 'strip', 'tall']),
      lit: 0.3 + sr() * 0.35,
      signs: [],
      shop,
    });
  };
  const N = 7;
  for (let i = 0; i < N; i++)
    for (let j = -N; j < N; j++) {
      const a = -100 - i * 92, // 房间背后，越远越高
        t = ROOM.d - 84 - (j + N) * 92 + 92 * 0;
      lot(townBack, a, t, 72 + i * 16 + sr() * 50);
      if (ROOM.w - 84 - (j + N) * 92 > -40) lot(townBack, ROOM.w - 84 - (j + N) * 92, a, 72 + i * 16 + sr() * 50);
    }
  // 街对面：矮一些，不挡住房间
  for (let i = 0; i < 5; i++)
    for (let j = -4; j < 8; j++) {
      const c = ST2.b + 14 + i * 92,
        d = ST1.b + 14 + i * 92;
      const y = ROOM.d - 84 - (j + 4) * 92;
      lot(townFront, c, y, 46 + sr() * 34 + i * 6);
      const x = ROOM.w - 84 - (j + 4) * 92;
      lot(townFront, x, d, 40 + sr() * 30);
      if (j >= 0) lot(townFront, c, ST1.b + 14 + j * 92, 38 + sr() * 26);
    }
  // 倒影：楼下的店映在湿漉漉的街上
  const m = canvas(w, h);
  use(m, ox, oy + drop, true);
  paintDownstairs(true);
  townBack.globalCompositeOperation = 'lighter';
  townBack.globalAlpha = 0.13;
  for (const dy of [0, 2, 5, 9]) townBack.drawImage(m.canvas, 0, dy);
  townBack.globalAlpha = 1;
  townBack.globalCompositeOperation = 'source-over';

  list.sort((p, q) => p.x0 + p.y0 - q.x0 - q.y0);
  for (const b of list) {
    use(b.g, ox, oy + drop);
    drawBuilding(b);
  }
  // 压暗一点，让房间是画面里最亮的地方
  for (const g of [townBack, townFront]) {
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(18,12,44,.42)';
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  }
  const dim = glows.length;
  use(townBack, ox, oy + drop);
  paintDownstairs(false);
  // 店里的光洒到街上
  townBack.globalCompositeOperation = 'lighter';
  for (const o of glows.slice(dim))
    glowAt(townBack, o.x - o.y + ox, (o.x + o.y) / 2 - o.z + oy + drop, o.r * 1.5, o.c, o.a * 0.8);
  townBack.globalCompositeOperation = 'source-over';
  [glows.length, beacons.length, flickers.length, STEAM.length] = keep;

  town.walkers = Array.from({ length: 13 }, (_, i) => {
    const p = newPerson();
    return Object.assign(p, {
      st: 'in',
      path: [],
      along: i % 2,
      side: i % 4 < 2 ? 0 : 1,
      u: rnd(-330, 420),
      way: pick([-1, 1]),
      off: rnd(3, 12),
    });
  });
  town.cars = [
    { along: 0, way: 1, u: -300, v: 74, off: 44 },
    { along: 0, way: -1, u: 500, v: 62, off: 14 },
    { along: 1, way: 1, u: -420, v: 68, off: 14 },
    { along: 1, way: -1, u: 420, v: 80, off: 44 },
  ].map((c) => ({ ...c, ...pickCar() }));
}

function stepTown(dt) {
  for (const p of town.walkers) {
    const v = p.v * (1 + st.rain * 0.3);
    p.u += p.way * v * dt;
    if (p.u > 430) p.u = -340;
    if (p.u < -340) p.u = 430;
    p.ph += v * dt * 0.32;
    p.open = clamp(p.open + (st.rain > p.at && !p.none ? dt * 3 : -dt * 2), 0, 1);
    // 人行道：靠自己家这边，或街对面
    const o = p.along ? (p.side ? ST2.b + p.off : ST2.a - p.off - 2) : p.side ? ST1.b + p.off : ST1.a - p.off - 2;
    [p.x, p.y] = p.along ? [o, p.u] : [p.u, o];
    [p.hx, p.hy] = p.along ? [0, p.way] : [p.way, 0];
  }
  for (const c of town.cars) {
    c.u += c.way * c.v * dt;
    if (Math.abs(c.u) > 640) {
      c.u = -c.way * (560 + rnd(300));
      Object.assign(c, pickCar());
    }
    [c.x, c.y] = c.along ? [ST2.a + c.off, c.u] : [c.u, ST1.a + c.off];
    c.a = c.along ? (c.way * Math.PI) / 2 : c.way > 0 ? 0 : Math.PI;
  }
}

// 街面上溅起的雨花
function drawStreetSplash(g, ox, gy, t) {
  if (xmas()) return;
  g.fillStyle = '#bfe0ff';
  for (let i = 0; i < st.rain * 240; i++) {
    const k = t * (1.8 + hash(i, 5)) + hash(i, 6) * 9,
      n = Math.floor(k),
      f = k - n,
      along = hash(i, n) * 820 - 400,
      across = hash(n, i) * 70 - 6,
      [x, y] = i & 1 ? [along, ST1.a + across] : [ST2.a + across, along];
    if ((i & 1 && x > ST2.b) || (!(i & 1) && y > ST1.b)) continue;
    const s = Math.round(x - y) + ox,
      q = Math.round((x + y) / 2) + gy;
    g.globalAlpha = 0.6 * (1 - f);
    if (f < 0.3) g.fillRect(s, q - 1, 1, 2);
    else {
      const r = f < 0.6 ? 2 : 3;
      g.fillRect(s - r, q, 1, 1);
      g.fillRect(s + r, q, 1, 1);
      g.fillRect(s - r + 1, q + 1, r * 2 - 1, 1);
    }
  }
  g.globalAlpha = 1;
}

function drawTown(g, ox, oy, t) {
  const { w, h } = view,
    sx = TOWN.ox - ox,
    sy = TOWN.oy - oy,
    gy = oy + TOWN.drop,
    blit = (c) => g.drawImage(c.canvas, sx, sy, w, h, 0, 0, w, h);
  blit(townBack);
  // 车灯照在路面
  g.globalCompositeOperation = 'lighter';
  for (const c of town.cars) {
    const e = c.len / 2 + 13,
      x = c.x + Math.cos(c.a) * e,
      y = c.y + Math.sin(c.a) * e;
    g.globalAlpha = 0.6;
    g.drawImage(beam, (x - y + ox - 26) | 0, ((x + y) / 2 + gy - 14) | 0);
    if (c.c.n) neonAt(g, c.c.n, c.x, c.y, ox, gy, 0.7);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  drawStreetSplash(g, ox, gy, t);
  const list = [...town.walkers.map((p) => ({ d: p.x + p.y, p })), ...town.cars.map((c) => ({ d: c.x + c.y, c }))];
  list.sort((a, b) => a.d - b.d);
  for (const { p, c } of list) {
    if (p) drawPerson(g, p, ox, gy);
    else drawCarAt(g, c.k, c.c, false, c.x, c.y, c.a, ox, gy);
  }
  blit(townFront);
  // 拉面店的热气
  g.fillStyle = '#ffe8d0';
  for (let i = 0; i < 12; i++) {
    const k = (t * 0.22 + i / 12) % 1,
      x = 26 + (i % 4) * 8 - (ROOM.d + 6);
    g.globalAlpha = 0.22 * (1 - k);
    const r = 1 + Math.round(k * 3);
    g.fillRect(
      Math.round(x + Math.sin(k * 6 + i) * 3) + ox - r,
      Math.round((26 + ROOM.d) / 2 + TOWN.drop - 14 - k * 30) + oy - r,
      r * 2,
      r * 2,
    );
  }
  g.globalAlpha = 1;
  drawWeather(g, st.rain);
  if (storm.light > 0.01) {
    g.fillStyle = `rgba(165,180,255,${storm.light * 0.38})`;
    g.fillRect(0, 0, w, h);
  }
}

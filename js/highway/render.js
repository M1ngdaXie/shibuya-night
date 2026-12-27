// 首都高画面

const lampG = mkGlow(120, 64, '#ffb765'),
  haloG = mkGlow(30, 30, '#ffe0a0'),
  blueG = mkGlow(150, 90, '#6fc8ff'),
  redG = mkGlow(180, 180, '#ff6a2a');

// 当前这一帧的绘制上下文。back 在路面之前画，mid 与车辆按远近排序，front 盖在最上面，lights 最后叠加
const scene = { g: null, w: 0, h: 0, ox: 0, oy: 0, t0: 0, t1: 0, back: [], mid: [], front: [], lights: [], vis: [] };

function beginScene() {
  const { x, y, w, h } = view;
  Object.assign(scene, { g: G, w, h, ox: -x, oy: -y, t0: hw.t - 620, t1: hw.t + 900 });
  for (const k of ['back', 'mid', 'front', 'lights', 'vis']) scene[k] = [];
  for (let iy = Math.floor(y / TILE); iy * TILE < y + h; iy++)
    for (let ix = Math.floor(x / TILE); ix * TILE < x + w; ix++)
      scene.vis.push([tileAt(ix, iy), ix * TILE - x, iy * TILE - y]);
  G.globalAlpha = 1;
  G.globalCompositeOperation = 'source-over';
  use(G, -x, -y);
}

// ---------- 小工具 ----------
const byDepth = (a, b) => a.d - b.d;
const paintAll = (list) => list.sort(byDepth).forEach((o) => o.f());
const kindAt = (t) => secAt(t).k;

// 道路坐标 → 屏幕坐标
function roadPoint(t, off, z = 0) {
  const [x, y] = pos(t, off);
  return [Math.round(x - y) + scene.ox, Math.round((x + y) / 2 - z) + scene.oy];
}

const inView = (s, y, m = 90) => s > -m && s < scene.w + m && y > -m && y < scene.h + m;

// 沿路每隔 step 执行一次
function eachAlong(step, fn, phase = 0) {
  for (let n = Math.ceil((scene.t0 - phase) / step); n * step + phase < scene.t1; n++) fn(n * step + phase, n);
}

// 斜跨路面的板子（指示牌、桥塔横梁、隧道口）
function roadSlab(t, a, b, z, H, col) {
  const { g } = scene;
  const [x0, y0] = roadPoint(t, a),
    [x1, y1] = roadPoint(t, b);
  const k = (y1 - y0) / Math.max(1, x1 - x0),
    e = Math.max(0, Math.ceil(Math.abs(k)) - 1);
  g.fillStyle = col;
  for (let s = x0; s < Math.max(x1, x0 + 1); s++) g.fillRect(s, Math.round(y0 + k * (s - x0)) - z - H, 1, H + e);
}

// 写在板子上的字
function roadSlabText(t, mid, z, str, k, col) {
  const { g } = scene;
  const [x0, y0] = roadPoint(t, -HW),
    [x1, y1] = roadPoint(t, HW),
    tw = str.length * 4 * k - k,
    cx = (x0 + ((x1 - x0) * (mid + HW)) / (2 * HW) - tw / 2) | 0;
  g.fillStyle = col;
  glyphs(str, k, (a, b, c, d) => {
    for (let i = 0; i < c; i++)
      g.fillRect(cx + a + i, Math.round(y0 + ((y1 - y0) * (cx + a + i - x0)) / (x1 - x0)) - z - 5 * k + b, 1, d);
  });
}

// 立柱
function roadPost(t, off, z, H, wd, a, b) {
  const { g } = scene;
  const [s, y] = roadPoint(t, off);
  g.fillStyle = a;
  g.fillRect(s, y - z - H, wd, H);
  g.fillStyle = b;
  g.fillRect(s + wd - Math.max(1, wd >> 1), y - z - H, Math.max(1, wd >> 1), H);
}

// ---------- 沿途景物 ----------
// C1 两侧的楼群
function addBuildings() {
  const { g, ox, oy, back } = scene;
  eachAlong(108, (t, n) => {
    if (kindAt(t) !== 'city' || kindAt(t + 90) !== 'city' || kindAt(t - 90) !== 'city') return;
    for (const [off, r] of [
      [-150, 0],
      [-262, 1],
      [-374, 2],
      [172, 3],
      [290, 4],
    ]) {
      const low = off > 0,
        i = low ? 8 + ((hash(n, r) * 4) | 0) : (hash(n, r + 9) * 8) | 0,
        B = HB[i],
        [x, y] = pos(t + (r % 2) * 50, off);
      const bx = x + B.w / 2,
        by = y + B.d / 2,
        s = Math.round(bx - by) + ox,
        q = Math.round((bx + by) / 2) + oy + DROP;
      if (inView(s, q, 330))
        back.push({
          d: x + y,
          f() {
            g.drawImage(B.c, s - B.ox, q - B.oy);
          },
        });
    }
  });
}

// 东京塔
function addTokyoTower(base) {
  const { g, back } = scene;
  const [s, y] = roadPoint(base + 1500, -205, -DROP);
  if (inView(s, y - 140, 330))
    back.push({
      d: -1e9,
      f() {
        g.drawImage(towerC, s - 55, y - 290);
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.5;
        g.drawImage(redG, s - 90, y - 230);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      },
    });
}

// 隧道口
function addTunnelGates(base) {
  const { mid, t0, t1 } = scene;
  for (const e of [SECS[1].a, SECS[2].a]) {
    const t = base + e;
    if (t > t0 && t < t1) {
      const [x, y] = pos(t, 0);
      mid.push({
        d: x + y + 6,
        f() {
          roadSlab(t, -HW - 26, HW + 6, 46, 24, '#6a6390');
          roadSlab(t, -HW - 26, HW + 6, 68, 3, '#b0a8d8');
          roadSlab(t, -HW - 26, -HW, -8, 54, '#544d78');
          roadSlabText(t, 0, 52, e === SECS[1].a ? 'TUNNEL' : 'EXIT', 2, '#ffd23f');
        },
      });
    }
  }
}

// 彩虹大桥：桥塔、主缆、彩灯
function addRainbowBridge(base) {
  const { g, w, back, mid, front, lights, t0, t1 } = scene;
  const br = base + SECS[2].a,
    tw = [br + 560, br + 1740];
  for (const t of tw)
    if (t > t0 && t < t1) {
      const [x, y] = pos(t, 0);
      back.push({
        d: x + y,
        f() {
          roadPost(t, -HW - 14, -DROP, 240, 11, '#f4f6ff', '#a9b4dc');
        },
      });
      mid.push({
        d: x + y,
        f() {
          for (const z of [58, 168]) {
            roadSlab(t, -HW - 10, HW + 10, z, 9, '#dfe4fb');
            roadSlab(t, -HW - 10, HW + 10, z, 3, '#98a4d4');
          }
        },
      });
      front.push({
        d: x + y,
        f() {
          roadPost(t, HW + 6, -20, 204, 11, '#f4f6ff', '#a9b4dc');
          const [s, q] = roadPoint(t, HW + 11, 188);
          g.fillStyle = st.t % 1.6 < 0.8 ? '#ff3b4e' : '#7a1c30';
          g.fillRect(s - 1, q, 3, 3);
        },
      });
      for (const o of [-HW - 8, HW + 8])
        for (const z of [20, 90, 160]) lights.push([blueG, ...roadPoint(t, o, z), 0.35]);
    }
  const cz = (t) =>
    t < tw[0]
      ? 8 + 168 * Math.max(0, 1 - (tw[0] - t) / 500) ** 1.5
      : t > tw[1]
        ? 8 + 168 * Math.max(0, 1 - (t - tw[1]) / 500) ** 1.5
        : 18 + 158 * ((t - (tw[0] + tw[1]) / 2) / 590) ** 2;
  if (br + 2300 > t0 && br < t1)
    for (const [o, list] of [
      [-HW - 2, back],
      [HW + 2, front],
    ])
      list.push({
        d: 1e9,
        f() {
          for (let t = Math.max(t0, tw[0] - 500) | 0; t < Math.min(t1, tw[1] + 500); t++) {
            const z = cz(t),
              [s, y] = roadPoint(t, o);
            if (s < -2 || s > w + 2) continue;
            g.fillStyle = '#c9d4ff';
            g.fillRect(s, (y - z) | 0, 1, 2);
            if (t % 22 === 0) {
              g.globalAlpha = o > 0 ? 0.4 : 0.7;
              g.fillStyle = '#8f9cd0';
              g.fillRect(s, (y - z) | 0, 1, z - 6);
              g.globalAlpha = 1;
              g.fillStyle = ['#ff9ac8', '#9af0ff', '#c8ffb0', '#fff0a0'][((t / 22) | 0) % 4];
              g.fillRect(s - 1, (y - z - 1) | 0, 3, 3);
            }
          }
        },
      });
}

// 台场摩天轮
function addFerrisWheel(base) {
  const { g, back } = scene;
  const [s, y] = roadPoint(base + SECS[3].a + 900, -230, -DROP);
  if (inView(s, y - 90, 200))
    back.push({
      d: -1e9,
      f() {
        const r = 84,
          cy = y - 104;
        g.fillStyle = '#6a6fa8';
        for (let i = 0; i < 104; i++) {
          g.fillRect((s - i * 0.35) | 0, cy + i, 3, 1);
          g.fillRect((s + i * 0.35) | 0, cy + i, 3, 1);
        }
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2 + st.t * 0.12;
          for (let e = 6; e < r; e += 3) {
            g.fillStyle = `hsl(${(e * 2.4 + st.t * 90 + i * 15) % 360},90%,${62 - e * 0.1}%)`;
            g.fillRect((s + Math.cos(a) * e) | 0, (cy + Math.sin(a) * e) | 0, 2, 2);
          }
          g.fillStyle = NEON[i % 6];
          g.fillRect((s + Math.cos(a) * (r + 3) - 2) | 0, (cy + Math.sin(a) * (r + 3) - 2) | 0, 5, 5);
        }
        for (let i = 0; i < 260; i++) {
          const a = (i / 260) * Math.PI * 2;
          g.fillStyle = `hsl(${(i * 3 + st.t * 120) % 360},95%,70%)`;
          g.fillRect((s + Math.cos(a) * r) | 0, (cy + Math.sin(a) * r) | 0, 2, 1);
        }
      },
    });
}

// 港口的红白起重机
function addHarborCranes(base) {
  const { g, back } = scene;
  for (const [a, o] of [
    [300, -190],
    [1450, -200],
    [1720, -210],
    [2000, -190],
  ]) {
    const [s, y] = roadPoint(base + SECS[3].a + a, o, -DROP);
    if (inView(s, y - 60, 170))
      back.push({
        d: -1e8 + y,
        f() {
          const R1 = '#e8503f',
            W1 = '#f4eee8';
          for (let i = 0; i < 96; i++) {
            g.fillStyle = ((i / 16) | 0) & 1 ? W1 : R1;
            g.fillRect(s - 22, y - i, 4, 1);
            g.fillRect(s + 18, y - i + 8, 4, 1);
          }
          for (let i = -40; i < 92; i++) {
            g.fillStyle = Math.floor(i / 14) & 1 ? W1 : R1;
            g.fillRect(s + i, y - 92 - ((i * 0.32) | 0), 1, 4);
          }
          g.fillStyle = '#ffe3a0';
          g.fillRect(s - 6, y - 88, 8, 6);
          g.fillStyle = '#8f88b8';
          g.fillRect(s + 60, y - 108, 1, 60);
          g.fillStyle = '#3f8fd0';
          g.fillRect(s + 50, y - 48, 22, 10);
          g.fillStyle = (st.t + a) % 1.8 < 0.9 ? '#ff3b4e' : '#6a1c30';
          g.fillRect(s + 90, y - 124, 3, 3);
        },
      });
  }
}

function addLandmarks() {
  for (let l = Math.floor(scene.t0 / LOOP); l <= Math.floor(scene.t1 / LOOP); l++) {
    const base = l * LOOP;
    addTokyoTower(base);
    addTunnelGates(base);
    addRainbowBridge(base);
    addFerrisWheel(base);
    addHarborCranes(base);
  }
}

// 路灯：远侧的直接画，近侧的留到最后
function addStreetLamps() {
  const { g, front, lights } = scene;
  eachAlong(116, (t) => {
    if (kindAt(t) === 'tunnel') return;
    for (const o of [-HW - 4, HW + 4]) {
      const [s, y] = roadPoint(t, o);
      if (!inView(s, y)) continue;
      const dir = o < 0 ? 1 : -1;
      const f = () => {
        g.fillStyle = '#7f78a8';
        g.fillRect(s, y - 44, 1, 44);
        g.fillRect(dir > 0 ? s : s - 9, y - 44 + (dir > 0 ? 1 : 0), 10, 1);
        g.fillStyle = '#fff3cf';
        g.fillRect(s + dir * 9 - 1, y - 43, 4, 2);
      };
      if (o < 0) f();
      else front.push({ d: 0, f });
      lights.push([haloG, s + dir * 9, y - 42, 0.8], [lampG, ...roadPoint(t, o * 0.62), 0.42]);
    }
  });
}

// 湿路面上的路灯倒影
function drawLampReflections(wet) {
  const { g } = scene;
  eachAlong(116, (t) => {
    if (kindAt(t) === 'tunnel') return;
    for (const o of [-HW * 0.5, HW * 0.5]) {
      const [s, y] = roadPoint(t, o);
      for (let i = 0; i < 40; i += 2) {
        g.globalAlpha = wet * 0.3 * (1 - i / 40);
        g.fillStyle = '#ffce8a';
        g.fillRect(s - 3 + Math.round(Math.sin(i * 0.7 + st.t * 5) * 1.5), y + i - 12, 7, 2);
      }
    }
  });
}

// ---------- 车辆 ----------
// 把车流、玩家、警车统一成 {x, y, a 角度, k 车型, c 配色, b 刹车灯/警灯}
function listVehicles() {
  const cars = [
    ...hw.cars.map((c) => {
      const [x, y] = pos(c.t, c.off);
      return {
        x,
        y,
        a: headAt(c.t) + clamp((LANES[c.lane] - c.off) * 0.02, -0.16, 0.16),
        k: c.k,
        c: c.c,
        b: c.hit > 0,
        len: c.len,
        o: c,
      };
    }),
    { x: game.x, y: game.y, a: game.a, k: 'coupe', c: drift.c, b: drift.brake, len: 30, me: 1 },
  ];
  if (hw.duel) {
    const D = hw.duel,
      [x, y] = pos(D.t, D.off);
    cars.push({ x, y, a: headAt(D.t) + (D.turn || 0), k: 'coupe', c: D.r.c, b: false, len: 30 });
  }
  heat.cops.forEach((c, i) => {
    const [x, y] = pos(c.t, c.off);
    cars.push({ x, y, a: headAt(c.t) + c.a, k: 'police', c: COP, b: siren(st.t, i * 0.3), len: 30 });
  });
  return cars.filter((c) => inView(c.x - c.y + scene.ox, (c.x + c.y) / 2 + scene.oy, 60));
}

// 警灯照在路面上的红光
function drawSirens() {
  const { g, ox, oy } = scene;
  heat.cops.forEach((c, i) => {
    if (!c.dead) copGlow(g, ...pos(c.t, c.off), i * 0.3, ox, oy);
  });
  if (heat.block)
    LANES.forEach((l, i) => {
      if (!heat.block.gap.includes(i)) copGlow(g, ...pos(heat.block.t, l), i * 0.3, ox, oy);
    });
}

// 车头灯、底盘霓虹、尾灯倒影
function drawVehicleLights(cars, wet) {
  const { g, ox, oy } = scene;
  for (const c of cars) {
    const C = Math.cos(c.a),
      Z = Math.sin(c.a),
      e = c.len / 2 + 13,
      bx = c.x + C * e,
      by = c.y + Z * e;
    g.globalAlpha = c.me ? 0.9 : 0.5;
    g.drawImage(beam, (bx - by + ox - 26) | 0, ((bx + by) / 2 + oy - 14) | 0);
    if (c.c.n) {
      neonAt(g, c.c.n, c.x, c.y, ox, oy, c.me ? 1 : 0.6);
      if (c.me) neonAt(g, c.c.n, c.x, c.y, ox, oy, 0.5);
    }
    g.fillStyle = '#ff2f4a';
    for (const m of [-5, 5]) {
      const rx = c.x - C * (c.len / 2) - Z * m,
        ry = c.y - Z * (c.len / 2) + C * m;
      for (const [n, a] of [
        [10, 0.45],
        [22, 0.22],
      ]) {
        g.globalAlpha = a * (0.3 + wet * 0.7) * (c.b ? 1.6 : 1);
        g.fillRect(Math.round(rx - ry) + ox - 1, Math.round((rx + ry) / 2) + oy, 2, n);
      }
    }
  }
  g.globalAlpha = 1;
}

function addVehicles(cars) {
  const { g, ox, oy, mid } = scene;
  for (const c of cars) {
    mid.push({
      d: c.x + c.y,
      f() {
        drawCarAt(g, c.k, c.c, c.b, c.x, c.y, c.a, ox, oy);
        if (c.o?.turn && st.t % 0.5 < 0.28) {
          const C = Math.cos(c.a),
            Z = Math.sin(c.a),
            m = c.o.turn * 6,
            rx = c.x - (C * c.len) / 2 - Z * m,
            ry = c.y - (Z * c.len) / 2 + C * m;
          g.fillStyle = '#ffb03f';
          g.fillRect(Math.round(rx - ry) + ox - 1, Math.round((rx + ry) / 2) + oy - 6, 3, 2);
        }
      },
    });
  }
}

function addPuffs() {
  const { g, ox, oy, mid } = scene;
  for (const p of puffs) mid.push({ d: p.x + p.y + 6, f: () => drawPuff(g, p, ox, oy) });
}

// ---------- 路牌与检查点 ----------
const SIGN_NAMES = {
  city: ['SHIBUYA', 'GINZA', 'SHIBA'],
  bridge: ['ODAIBA', 'HARUMI'],
  bay: ['HANEDA', 'CHIBA', 'YOKOHAMA'],
};

// 绿色指示牌
function addRoadSigns() {
  const { mid, front } = scene;
  eachAlong(
    820,
    (t, n) => {
      const k = kindAt(t);
      if (!SIGN_NAMES[k] || Math.abs(mod(t - 200, CP)) < 160 || Math.abs(mod(t - 200, CP) - CP) < 160) return;
      const [x, y] = pos(t, 0),
        nm = SIGN_NAMES[k][mod(n, SIGN_NAMES[k].length)];
      mid.push({
        d: x + y,
        f() {
          roadPost(t, -HW - 3, 0, 66, 2, '#8f88b8', '#5f5890');
          roadSlab(t, -HW - 3, HW + 4, 62, 2, '#8f88b8');
          roadSlab(t, -44, 30, 46, 24, '#e8fff0');
          roadSlab(t, -43, 29, 47, 22, '#12704a');
          roadSlabText(t, -7, 55, nm, 1, '#fff');
          roadSlabText(t, -7, 48, 2 + mod(n * 3, 7) + 'KM', 1, '#ffe07a');
        },
      });
      front.push({
        d: 0,
        f() {
          roadPost(t, HW + 4, -8, 74, 2, '#8f88b8', '#5f5890');
        },
      });
    },
    420,
  );
}

// 检查点龙门架
function addCheckpoint() {
  const { g, mid, front, t1 } = scene;
  if (hw.cp >= t1) return;
  const t = hw.cp,
    [x, y] = pos(t, 0);
  mid.push({
    d: x + y,
    f() {
      roadPost(t, -HW - 5, 0, 72, 4, '#ff7ac0', '#d6377f');
      roadSlab(t, -HW - 5, HW + 6, 50, 22, '#ff4f9a');
      roadSlab(t, -HW - 4, HW + 5, 52, 18, '#1a1236');
      roadSlabText(t, 0, 56, hw.duel && hw.cp >= hw.duel.end - 1 ? 'GOAL' : 'CHECKPOINT', 2, st.t % 0.6 < 0.4 ? '#ffd23f' : '#fff');
    },
  });
  front.push({
    d: 0,
    f() {
      roadPost(t, HW + 5, -8, 80, 4, '#ff7ac0', '#d6377f');
    },
  });
  g.globalCompositeOperation = 'lighter';
  for (let o = -54; o < 54; o += 12)
    for (let k = 0; k < 2; k++)
      if ((o / 12 + k) & 1) {
        const [s, q] = roadPoint(t + k * 8, o + 6);
        g.globalAlpha = 0.4;
        g.fillStyle = '#fff';
        g.fillRect(s - 5, q - 2, 10, 4);
      }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// ---------- 天气与光 ----------
// 隧道顶梁和灯
function addTunnelCeiling() {
  const { g, lights } = scene;
  eachAlong(48, (t) => {
    if (kindAt(t) !== 'tunnel') return;
    const [s, y] = roadPoint(t, -HW, 36);
    lights.push([haloG, s, y, 0.7]);
    if (mod(t, 144) < 48) {
      g.globalAlpha = 0.75;
      roadSlab(t, -HW, HW, 42, 3, '#3a2a40');
      g.globalAlpha = 1;
    }
  });
}

function drawLights() {
  const { g, lights } = scene;
  g.globalCompositeOperation = 'lighter';
  for (const [im, s, y, a] of lights)
    if (inView(s, y)) {
      g.globalAlpha = a;
      g.drawImage(im, (s - im.width / 2) | 0, (y - im.height / 2) | 0);
    }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// 雨点打在路面上
function drawRoadSplashes(rain) {
  const { g } = scene;
  for (let i = 0; i < rain * 60; i++) {
    const [s, y] = roadPoint(hw.t + rnd(-350, 500), rnd(-55, 55));
    g.fillStyle = '#bfe4ff';
    g.globalAlpha = 0.45;
    g.fillRect(s - 1, y, 3, 1);
    g.fillRect(s, y - 1, 1, 1);
  }
  g.globalAlpha = 1;
}

// 高速时的速度线
function drawSpeedLines() {
  const { g, w, h } = scene;
  if (hw.v <= 285) return;
  g.fillStyle = '#dfe8ff';
  const k = (hw.v - 285) / 90,
    a = headAt(hw.t),
    dx = Math.cos(a) - Math.sin(a),
    dy = (Math.cos(a) + Math.sin(a)) / 2;
  for (let i = 0; i < 12 * k; i++) {
    const s = rnd(w),
      y = rnd(h),
      n = rnd(14, 40);
    g.globalAlpha = 0.25;
    for (let j = 0; j < n; j++) g.fillRect((s + dx * j) | 0, (y + dy * j) | 0, 1, 1);
  }
  g.globalAlpha = 1;
}

function renderHw() {
  beginScene();
  const { g, w, h, ox, oy, vis, back, mid, front } = scene,
    { wet } = st,
    rain = st.rain * (1 - hw.tun); // 隧道里没有雨

  // 高架下面的城市或海面，以及路后方的景物
  for (const [t, x, y] of vis) g.drawImage(t.low.canvas, x, y);
  addBuildings();
  addLandmarks();
  paintAll(back);
  addStreetLamps();

  // 路面，以及路面上的光
  for (const [t, x, y] of vis) g.drawImage(t.deck.canvas, x, y);
  const cars = listVehicles();
  g.globalCompositeOperation = 'lighter';
  if (wet > 0.05) drawLampReflections(wet);
  drawSirens();
  gapArrows(g);
  drawVehicleLights(cars, wet);
  drawTrail(g, ox, oy);
  g.globalCompositeOperation = 'source-over';
  if (rain > 0.01) drawRoadSplashes(rain);

  // 车、烟、路障、路牌按远近排序
  addVehicles(cars);
  addRoadblock();
  addPuffs();
  addRoadSigns();
  addCheckpoint();
  paintAll(mid);

  // 靠镜头一侧的护栏、桥塔、灯柱
  for (const [t, x, y] of vis) if (t.hasF) g.drawImage(t.front.canvas, x, y);
  paintAll(front);
  addTunnelCeiling();
  drawLights();

  if (hw.tun > 0.02) {
    g.fillStyle = `rgba(255,120,30,${hw.tun * 0.1})`;
    g.fillRect(0, 0, w, h);
  }
  drawWeather(g, rain);
  drawSpeedLines();
  copOver(g, ox, oy);
  drawDuel(g, ox, oy);
  drawOver(g, ox, oy);
}

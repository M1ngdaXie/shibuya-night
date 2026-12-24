// 把体素车投影成像素图并缓存

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const shadeCache = new Map();

function shade(col, k) {
  const id = col + ((k * 20) | 0);
  let r = shadeCache.get(id);
  if (!r) {
    r = rgb(col).map((v, i) => clamp(v * k + (k > 1 ? 14 : 0) + (i === 2 ? 5 : 0), 0, 255));
    shadeCache.set(id, r);
  }
  return r;
}

const ANG = 48,
  sprites = new Map();

function carSprite(t, c, brake, angle) {
  const n = ((Math.round((angle / (Math.PI * 2)) * ANG) % ANG) + ANG) % ANG,
    id = t + c.a + c.b + brake + n;
  let sp = sprites.get(id);
  if (sp) return sp;
  const L = CARLEN[t],
    top = CARTOP[t] + 1,
    hw = Math.ceil(L * 0.75 + 8),
    up = Math.ceil(L * 0.4 + top + 6),
    dn = Math.ceil(L * 0.4 + 7);
  const g = canvas(hw * 2, up + dn),
    im = g.createImageData(hw * 2, up + dn),
    a = (n / ANG) * Math.PI * 2,
    C = Math.cos(a),
    S = Math.sin(a);
  const V = (u, v, z) => voxel(t, c, brake, u, v, z);
  const NB = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
    .map(([du, dv]) => {
      const nx = du * C - dv * S,
        ny = du * S + dv * C;
      return { du, dv, nx, ny, f: nx + ny };
    })
    .filter((o) => o.f > 0.05)
    .sort((p, q) => q.f - p.f);
  for (let py = 0; py < up + dn; py++)
    for (let px = 0; px < hw * 2; px++) {
      const s = px - hw + 0.5,
        k = (py * hw * 2 + px) * 4;
      for (let z = top; z > 0; z -= 0.5) {
        const q = 2 * (py - up + z),
          x = (q + s) / 2,
          y = (q - s) / 2,
          u = x * C + y * S,
          v = -x * S + y * C,
          m = V(u, v, z);
        if (!m) continue;
        let r;
        if (m[0] === '!') r = shade(m.slice(1), 1);
        else {
          const o = NB.find((o) => !V(u + o.du * 1.2, v + o.dv * 1.2, z));
          const isTop = !V(u, v, z + 1);
          r = shade(m, isTop ? (o ? 1.22 : 1.02) : o ? 0.68 + o.ny * 0.14 - o.nx * 0.14 : 0.6);
        }
        im.data[k] = r[0];
        im.data[k + 1] = r[1];
        im.data[k + 2] = r[2];
        im.data[k + 3] = 255;
        break;
      }
      if (!im.data[k + 3]) {
        // 接触阴影
        const q = 2 * (py - up - 1),
          x = (q + s) / 2,
          y = (q - s) / 2;
        if (Math.abs(x * C + y * S) < L / 2 + 1 && Math.abs(-x * S + y * C) < 8.5) {
          im.data[k + 2] = 14;
          im.data[k + 3] = 130;
        }
      }
    }
  g.putImageData(im, 0, 0);
  sp = { c: g.canvas, x: hw, y: up };
  sprites.set(id, sp);
  return sp;
}

function drawCarAt(g, t, c, brake, x, y, a, ox, oy) {
  const p = carSprite(t, c, brake, a);
  g.drawImage(p.c, Math.round(x - y) + ox - p.x, Math.round((x + y) / 2) + oy - p.y);
}

// 底盘霓虹
const neonC = new Map();

function neonAt(g, col, x, y, ox, oy, k) {
  if (!neonC.has(col)) neonC.set(col, mkGlow(76, 42, col));
  g.globalAlpha = k;
  g.drawImage(neonC.get(col), Math.round(x - y) + ox - 38, Math.round((x + y) / 2) + oy - 20);
  g.globalAlpha = 1;
}

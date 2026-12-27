// 粒子：轮胎烟、水花、火星、热气

const puffs = [];

function puff(x, y, z, o) {
  if (puffs.length < (rush.on ? 900 : 420))
    puffs.push({ x, y, z, t: 0, life: 1, r: 1.5, g: 5, vx: 0, vy: 0, vz: 6, c: '#cfc6ee', a: 0.4, ...o });
}

function flame(dt) {
  if (Math.random() < dt * 30)
    puff(drift.x - Math.cos(drift.a) * 17, drift.y - Math.sin(drift.a) * 17, 3, {
      r: 1.5,
      g: 1,
      life: 0.14,
      vz: 0,
      c: pick(['#ffd23f', '#ff7a2f', '#7fd0ff']),
      a: 1,
    });
}

// 每种颜色、每个大小的烟团只画一次
const puffPics = new Map();
function puffPic(c, r) {
  const id = c + r;
  if (!puffPics.has(id)) {
    const g = canvas(r * 2 + 1, r * 2 + 1);
    g.fillStyle = c;
    for (let y = -r; y <= r; y++) {
      const w = Math.sqrt(r * r - y * y) | 0;
      g.fillRect(r - w, r + y, w * 2 + 1, 1);
    }
    puffPics.set(id, g.canvas);
  }
  return puffPics.get(id);
}
function drawPuff(g, p, ox, oy) {
  const s = Math.round(p.x - p.y) + ox,
    q = Math.round((p.x + p.y) / 2 - p.z) + oy,
    r = Math.min(11, p.r) | 0;
  g.globalAlpha = p.a * (1 - p.t / p.life);
  if (r < 1) {
    g.fillStyle = p.c;
    g.fillRect(s, q, 1, 1);
  } else g.drawImage(puffPic(p.c, r), s - r, q - r);
  g.globalAlpha = 1;
}

function stepPuffs(dt) {
  for (const p of puffs) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z = Math.max(0, p.z + p.vz * dt);
    if (p.fall) p.vz -= p.fall * dt;
    else {
      p.vx *= 1 - dt * 1.5;
      p.vy *= 1 - dt * 1.5;
    }
    p.r += p.g * dt;
  }
  for (let i = puffs.length; i--;) if (puffs[i].t > puffs[i].life) puffs.splice(i, 1);
}

// 拉面店和小吃摊的热气
function emitSteam(dt) {
  for (const s of STEAM)
    if (Math.random() < dt * 5)
      puff(s.x + rnd(-4, 4), s.y + rnd(-4, 4), s.z, {
        r: 1,
        g: 2.2,
        life: rnd(1, 1.9),
        vz: rnd(9, 14),
        vx: -3,
        a: 0.2,
        c: '#fff0e0',
      });
}

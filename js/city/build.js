// 启动时把静态城市、倒影、光晕画好

function glowAt(g, sx, sy, r, c, a) {
  const k = g.createRadialGradient(sx, sy, 0, sx, sy, r);
  k.addColorStop(0, c);
  k.addColorStop(0.35, c + '66');
  k.addColorStop(1, c + '00');
  g.globalAlpha = a;
  g.fillStyle = k;
  g.fillRect(sx - r, sy - r, r * 2, r * 2);
  g.globalAlpha = 1;
}

const LAMPS = [];

for (const [a, b] of [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
])
  for (const d of [150, 260, 370]) {
    LAMPS.push({ x: a * (R + 4), y: b * d }, { x: a * d, y: b * (R + 4) });
  }

const TREES = [
  [222, 176],
  [176, 222],
  [200, 200],
].map(([x, y]) => ({ x, y, o: hash(x, y) }));

// 倒影：把同样的建筑沿地面线翻转，再上下拉出水痕。zone 只画某个街区的
function paintReflection(into, zone) {
  const raw = canvas(WW, WH);
  use(raw, CX, CY, true);
  const fade = (b) => {
    // 离墙脚越远倒影越淡
    raw.globalCompositeOperation = 'destination-out';
    for (const s of ['l', 'r'])
      for (let v = 50; v < b.h; v += 4)
        face(b, s, 0, v, lenOf(b, s), 4, `rgba(0,0,0,${clamp((v - 50) / (Math.min(b.h, 160) - 54), 0, 1) ** 1.5})`);
    raw.globalCompositeOperation = 'source-over';
  };
  for (const l of ['n', 'ew', 's']) {
    for (const b of blds)
      if (b.l === l && (!zone || zoneOf(b.x0, b.y0) === zone)) {
        drawBuilding(b);
        fade(b);
      }
    if (l === 'n' && (!zone || zone === 'n')) {
      drawHero();
      fade(HERO);
    }
  }
  into.globalAlpha = 0.26;
  into.globalCompositeOperation = 'lighter';
  for (const d of [-5, -2, 0, 3, 7]) into.drawImage(raw.canvas, 0, d);
}

function buildCity() {
  paintGround();
  layout();
  blds.sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0);
  for (const l of ['n', 'ew', 's']) {
    use(layer[l]);
    for (const b of blds) if (b.l === l) drawBuilding(b);
    if (l === 'n') drawHero();
  }
  paintReflection(layer.refl);
  for (const l of LAMPS)
    glows.push(
      { zone: 'lamps', x: l.x, y: l.y, z: 30, r: 16, c: '#ffe0a0', a: 0.8 },
      { zone: 'lamps', x: l.x, y: l.y, z: 0, r: 34, c: '#ffb765', a: 0.28 },
    );
  for (const t of TREES) glows.push({ zone: 'rest', x: t.x, y: t.y, z: 16, r: 24, c: '#ffc56b', a: 0.3 });
  for (const t of STALLS) glows.push({ zone: 'rest', x: t.x1, y: t.y1, z: 8, r: 40, c: '#ffb05f', a: 0.5 });
  for (const [x, y] of VENDING) glows.push({ zone: 'rest', x, y, z: 8, r: 18, c: '#c4e8ff', a: 0.45 });
  layer.glow.globalCompositeOperation = 'lighter';
  for (const o of glows) glowAt(layer.glow, o.x - o.y + CX, (o.x + o.y) / 2 - o.z + CY, o.r, o.c, o.a * 0.6);
}

// 停电时的光：整条街沉进暗里，只有车灯劈开一条条亮路，照到的人和烟才显出来
const ISO = [1, 0.5, -1, 0.5]; // 世界坐标到屏幕的变换
let coneC = null,
  gloom = 0; // 0 正常 1 全黑
function cone() {
  if (coneC) return coneC;
  const W = 170,
    H = 120,
    g = canvas(W, H),
    im = g.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = x + 1,
        v = Math.abs(y - H / 2 + 0.5),
        // 两盏灯各一束，远处合在一起
        beam1 = (o) => Math.max(0, 1 - Math.abs(v - o) / (3.4 + u * 0.24)) ** 1.25,
        a = Math.min(1, beam1(4.6) + beam1(-4.6) * 0.8) * (1 - u / W) ** 1.35,
        k = (y * W + x) * 4;
      im.data[k] = 255;
      im.data[k + 1] = 240;
      im.data[k + 2] = 205;
      im.data[k + 3] = clamp(a * 1.25, 0, 1) * 255;
    }
  g.putImageData(im, 0, 0);
  return (coneC = g.canvas);
}
// 所有亮着车灯的车。主角的灯更远更亮
function lamps() {
  const list = [];
  for (const l of lanes)
    for (const c of l.cars.slice(0, 5)) {
      const [x, y] = midOf(l, c);
      list.push({ x, y, a: angleOf(l), L: c.len / 2, k: 0.5, far: 0.62, n: c.neon });
    }
  if (rush.on)
    for (const c of rush.cars) list.push({ x: c.x, y: c.y, a: c.a, L: 15, k: 1, far: 1.15, n: c.c.n, star: 1 });
  else if (drift.on) list.push({ x: drift.x, y: drift.y, a: drift.a, L: 15, k: 1, far: 1.15, n: drift.c.n, star: 1 });
  return list.filter((o) => {
    const s = o.x - o.y + CX - view.x,
      q = (o.x + o.y) / 2 + CY - view.y;
    return s > -170 && s < view.w + 170 && q > -130 && q < view.h + 130;
  });
}
// 点 (x, y) 被某辆车照得多亮
function shine(o, x, y) {
  const dx = x - o.x,
    dy = y - o.y,
    C = Math.cos(o.a),
    S = Math.sin(o.a),
    u = dx * C + dy * S - o.L;
  if (u < 0 || u > 170 * o.far) return 0;
  const v = Math.abs(-dx * S + dy * C);
  return clamp(1.3 - v / (8 + u * 0.24), 0, 1) * (1 - u / (170 * o.far)) * o.k;
}
function drawGloom(g, ox, oy) {
  const n = Object.keys(power).filter((k) => !lit(k)).length;
  gloom = n / 4;
  if (!n) return;
  const L = lightC,
    { w, h } = view,
    list = lamps(),
    lerp = (a) => Math.round(255 + (a - 255) * gloom ** 0.8);
  L.setTransform(1, 0, 0, 1, 0, 0);
  L.globalCompositeOperation = 'source-over';
  L.globalAlpha = 1;
  L.fillStyle = `rgb(${lerp(66)},${lerp(72)},${lerp(124)})`;
  L.fillRect(0, 0, w, h);
  L.globalCompositeOperation = 'lighter';
  L.imageSmoothingEnabled = true;
  // 还有电的地方、贩卖机和小吃摊自己有光
  L.globalAlpha = 0.9;
  cityBlit(L, off.glow.rest);
  for (const k in power) if (lit(k)) cityBlit(L, off.glow[k]);
  const place = (c, o, k) => {
    const C = Math.cos(o.a),
      S = Math.sin(o.a);
    c.setTransform(...ISO, ox, oy);
    c.transform(C, S, -S, C, o.x, o.y);
    c.globalAlpha = k;
  };
  for (const o of list) {
    place(L, o, o.k);
    L.drawImage(cone(), o.L - 2, -60 * o.far, 170 * o.far, 120 * o.far);
  }
  L.setTransform(1, 0, 0, 1, 0, 0);
  for (const o of list) {
    // 车身周围：底盘霓虹、尾灯
    const s = o.x - o.y + ox,
      q = (o.x + o.y) / 2 + oy - 4,
      tx = o.x - Math.cos(o.a) * (o.L + 5),
      ty = o.y - Math.sin(o.a) * (o.L + 5);
    light(L, s, q, o.star ? 34 : 24, o.n || '#8a90b0', o.star ? 0.75 : 0.4);
    light(L, tx - ty + ox, (tx + ty) / 2 + oy - 3, o.star ? 26 : 16, '#ff2f4a', o.star ? 0.8 : 0.5);
  }
  // 被照到的人在身后拖出长长的影子
  L.globalCompositeOperation = 'multiply';
  L.setTransform(...ISO, ox, oy);
  L.lineCap = 'butt';
  const near = list.filter((o) => o.k > 0.8 || list.length < 14);
  for (const p of people) {
    for (const o of near) {
      if (Math.abs(p.x - o.x) > 130 || Math.abs(p.y - o.y) > 130) continue;
      const k = shine(o, p.x, p.y);
      if (k < 0.12) continue;
      const fx = o.x + Math.cos(o.a) * o.L,
        fy = o.y + Math.sin(o.a) * o.L,
        d = Math.hypot(p.x - fx, p.y - fy) || 1,
        len = 12 + d * 0.32,
        ux = (p.x - fx) / d,
        uy = (p.y - fy) / d;
      L.globalAlpha = Math.min(0.8, k * 1.3);
      L.strokeStyle = '#4a4e78';
      L.lineWidth = 3.4;
      L.beginPath();
      L.moveTo(p.x + ux * 2.5, p.y + uy * 2.5);
      L.lineTo(p.x + ux * len, p.y + uy * len);
      L.stroke();
    }
  }
  L.setTransform(1, 0, 0, 1, 0, 0);
  L.globalAlpha = 1;
  L.globalCompositeOperation = 'source-over';
  L.imageSmoothingEnabled = false;
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 1;
  g.drawImage(L.canvas, 0, 0);
  // 光柱穿过雨和烟：再叠一层看得见的光
  g.globalCompositeOperation = 'lighter';
  g.imageSmoothingEnabled = true;
  for (const o of list) {
    place(g, o, (o.star ? 0.26 : 0.1) * gloom);
    g.drawImage(cone(), o.L - 2, -60 * o.far, 170 * o.far, 120 * o.far);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  // 烟被后车的灯打透
  for (const p of puffs) {
    if (p.r < 2.5) continue;
    let k = 0;
    for (const o of list) if (o.star) k = Math.max(k, shine(o, p.x, p.y));
    if (k > 0.08)
      light(
        g,
        p.x - p.y + ox,
        (p.x + p.y) / 2 - p.z + oy,
        clamp(Math.round(p.r / 3) * 6, 6, 18),
        '#ffe2b0',
        k * 0.055 * (1 - p.t / p.life) * gloom,
      );
  }
  // 灯泡本身
  for (const o of list) {
    const C = Math.cos(o.a),
      S = Math.sin(o.a);
    for (const m of [-4.6, 4.6]) {
      const x = o.x + C * o.L - S * m,
        y = o.y + S * o.L + C * m,
        s = x - y + ox,
        q = (x + y) / 2 + oy - 4;
      light(g, s, q, o.star ? 12 : 7, '#fff0cc', (o.star ? 0.9 : 0.55) * gloom * (C + S > -0.3 ? 1 : 0.35));
    }
  }
  g.imageSmoothingEnabled = false;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

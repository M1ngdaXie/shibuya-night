// 街上的小人：身高 11 像素，有发型、穿着、包和表情，朝向和动作各有一套。先画进一张大图，用的时候直接贴
const FW = 15,
  FH = 17, // 每格大小，脚在 (7, 15)
  WEAR = [
    // 外套、暗面、裤子、鞋、内搭；k 款式
    { k: 'coat', c: '#c8a070', d: '#a07c50', l: '#3a3444', s: '#2a2430', i: '#f4ead8' },
    { k: 'coat', c: '#3c4460', d: '#2a3048', l: '#22243a', s: '#181828', i: '#e8e4f0' },
    { k: 'suit', c: '#343a54', d: '#242840', l: '#2a3048', s: '#141420', i: '#ffffff', t: '#d8405a' },
    { k: 'suit', c: '#5a5a68', d: '#42424e', l: '#4a4a58', s: '#1c1c26', i: '#dfeaff', t: '#3f7ad0' },
    { k: 'hood', c: '#ff7a9c', d: '#d2547a', l: '#4a5a8c', s: '#f4f0ff', i: '#ffe0ea' },
    { k: 'hood', c: '#5fc9a0', d: '#3f9c7a', l: '#3d3a66', s: '#ffffff', i: '#dff8ec' },
    { k: 'puff', c: '#ffcf5c', d: '#d8a030', l: '#3a4468', s: '#8a4a30', i: '#fff4d0' },
    { k: 'puff', c: '#5fb8e8', d: '#3a8cc0', l: '#2c2a44', s: '#e8e8f4', i: '#e4f6ff' },
    { k: 'puff', c: '#e8e4f7', d: '#bcb6d6', l: '#5a4a6e', s: '#3a3048', i: '#ff8aa0' },
    { k: 'skirt', c: '#8f7be0', d: '#6c58bc', l: '#4a3c80', s: '#2a2038', i: '#f0eaff' },
    { k: 'skirt', c: '#d65a4a', d: '#aa3c34', l: '#3a2430', s: '#4a2a28', i: '#ffe4d4' },
    { k: 'sailor', c: '#f4f6ff', d: '#ccd2e8', l: '#2c3a6a', s: '#3a2a28', i: '#2c3a6a', t: '#e84a5e' },
    { k: 'gakuran', c: '#262a40', d: '#1a1c2e', l: '#22263a', s: '#12121c', i: '#ffd86a' },
    { k: 'coat', c: '#7a4a5a', d: '#5a3242', l: '#2c2430', s: '#1c1620', i: '#f0dcc8' },
  ],
  HAIRS = ['#2a1c33', '#3d2a3a', '#1e1a2c', '#6b4030', '#8a5a34', '#d8a860', '#c65a8a', '#e8e4f0'],
  CUTS = ['short', 'bob', 'long', 'tail', 'bun', 'cap', 'beanie', 'short'],
  POSES = ['stand', 'a', 'b', 'run1', 'run2', 'phone'],
  NLOOK = 64;
const FOLKS = Array.from({ length: NLOOK }, (_, i) => {
  const h = (n) => hash(i * 7 + 3, n);
  return {
    w: WEAR[i % WEAR.length],
    hair: HAIRS[(h(1) ** 1.5 * HAIRS.length) | 0],
    cut: CUTS[(h(2) * CUTS.length) | 0],
    skin: ['#ffd9b8', '#f6c8a2', '#e6ad86'][(h(3) * 3) | 0],
    bag: ['', 'pack', 'tote', 'side', '', 'scarf'][(h(4) * 6) | 0],
    bagC: ['#e8604f', '#3f6ab0', '#e8dcc4', '#4a3a34', '#ffd35c', '#5fa88a'][(h(5) * 6) | 0],
    mask: h(6) < 0.2,
  };
});
let folkC = null;
const POSE_AT = Object.fromEntries(POSES.map((p, i) => [p, i]));

function paintFolk(g, L, pose, back, kid) {
  const w = L.w,
    f = (c, x, y, a, b) => {
      g.fillStyle = c;
      g.fillRect(x, y, a, b);
    },
    run = pose === 'run1' || pose === 'run2',
    lift = pose === 'b' || pose === 'run2' ? 1 : 0, // 迈步时身体一起一伏
    skirt = w.k === 'skirt' || w.k === 'sailor',
    legC = skirt ? L.skin : w.l,
    lh = kid ? 2 : 3,
    bh = kid ? 3 : 4,
    y0 = 15 - lh, // 腿根
    top = y0 - bh - lift, // 肩
    hx = run ? 1 : 0; // 跑起来头往前探
  // 腿：左右各两像素宽的一半，跑步时叉得开
  const leg = (x, h, foot) => {
    f(legC, x, y0 - lift, 1, h + lift - 1);
    if (skirt && h > 1) f('#2a2438', x, y0 - lift + h - 1, 1, lift || 1);
    f(w.s, x + (foot || 0), y0 + h - 1, foot ? 2 : 1, 1);
  };
  if (pose === 'a') {
    leg(6, lh, 0);
    leg(9, lh - 1, 0);
  } else if (pose === 'b') {
    leg(7, lh, 0);
    leg(8, lh - 1, 0);
  } else if (pose === 'run1') {
    leg(5, lh - 1, -1);
    leg(9, lh, 1);
  } else if (pose === 'run2') {
    leg(7, lh, 0);
    leg(8, lh - 1, 1);
  } else {
    leg(6, lh, 0);
    leg(8, lh, 0);
  }
  // 身体
  f(w.c, 5, top, 5, bh);
  f(w.d, 9, top, 1, bh);
  if (w.k === 'coat') {
    f(w.c, 5, y0 - lift, 5, 1);
    f(w.d, 9, y0 - lift, 1, 1);
    if (!back) f(w.d, 7, top + 1, 1, bh);
  }
  if (skirt) {
    f(w.l, 5, y0 - lift - 1, 5, 1);
    f(w.l, 4, y0 - lift, 7, 1);
  }
  if (w.k === 'puff') for (let y = top + 1; y < top + bh; y += 2) f(w.d, 5, y, 5, 1);
  if (!back) {
    if (w.k === 'suit') {
      f(w.i, 7, top, 1, 2);
      f(w.t, 7, top + 1, 1, 2);
    } else if (w.k === 'sailor') {
      f(w.i, 6, top, 3, 1);
      f(w.t, 7, top + 1, 1, 1);
    } else if (w.k === 'gakuran') for (let y = top; y < top + bh; y += 2) f(w.i, 7, y, 1, 1);
    else if (w.k === 'hood') {
      f(w.i, 7, top, 1, 1);
      f(w.d, 6, top + 2, 3, 1);
    } else if (w.k !== 'puff') f(w.i, 7, top, 1, 1);
  } else if (w.k === 'sailor') f(w.i, 5, top, 5, 2);
  else if (w.k === 'hood') f(w.d, 6, top, 3, 1);
  // 手臂
  const arm = (x, y, h, hy) => {
    f(w.c, x, y, 1, h);
    f(L.skin, x, hy, 1, 1);
  };
  if (run) {
    const up = pose === 'run1';
    arm(4, up ? top - 1 : top + 1, 2, up ? top - 2 : top + 3);
    arm(10, up ? top + 1 : top - 1, 2, up ? top + 3 : top - 2);
  } else if (pose === 'phone') {
    arm(4, top + 1, bh - 1, top + bh);
    f(w.c, 10, top, 1, 2);
    f(L.skin, 10, top - 1, 1, 1);
    f('#12121e', 10, top - 4, 2, 3);
    f('#bfe8ff', back ? 10 : 11, top - 3, 1, 1);
  } else {
    const s = pose === 'a' ? 1 : 0;
    arm(4, top + 1 - s, bh - 1, top + bh - s);
    arm(10, top + 1 - (1 - s) * (pose === 'b' ? 1 : 0), bh - 1, top + bh - (pose === 'b' ? 1 : 0));
  }
  // 头：背面全是头发，正面露出偏一侧的脸
  const H = top - 5,
    x = 5 + hx;
  if (back) {
    f(L.hair, x, H, 5, 5);
    f(L.skin, x + 4, H + 3, 1, 1);
  } else {
    f(L.skin, x, H + 1, 5, 4);
    f(L.hair, x, H, 5, 2);
    f(L.hair, x, H + 2, 1, 1);
    f('#2a1c30', x + 2, H + 3, 1, 1);
    f('#2a1c30', x + 4, H + 3, 1, 1);
    if (L.mask) f('#f6f8ff', x + 1, H + 4, 4, 1);
    else if (run) f('#a03a3a', x + 3, H + 4, 1, 1);
    else f('#ff9d8a', x + 1, H + 4, 1, 1);
  }
  f(L.hair, x + 1, H - 1, 3, 1);
  // 发型
  if (L.cut === 'bob') {
    f(L.hair, x - 1, H + 1, 1, 4);
    f(L.hair, back ? x + 5 : x, H + 1, 1, 4);
  } else if (L.cut === 'long') {
    f(L.hair, x - 1, H + 1, 1, 6);
    if (back) f(L.hair, x, H + 4, 5, 3);
    else f(L.hair, x, H + 2, 1, 4);
  } else if (L.cut === 'tail') {
    f(L.hair, x - 1, H + 1, 1, 2);
    f(L.hair, x - 2, H + 2, 1, run ? 2 : 4);
  } else if (L.cut === 'bun') f(L.hair, x + (back ? 1 : 0), H - 2, 2, 1);
  else if (L.cut === 'cap') {
    f(L.bagC, x, H - 1, 5, 2);
    if (!back) f(L.bagC, x + 4, H + 1, 2, 1);
  } else if (L.cut === 'beanie') {
    f(L.bagC, x, H - 1, 5, 2);
    f('#ffffff', x + 2, H - 2, 1, 1);
  }
  // 头发高光
  if (L.cut !== 'cap' && L.cut !== 'beanie') {
    g.globalAlpha = 0.28;
    f('#ffffff', x + 1, H, 2, 1);
    g.globalAlpha = 1;
  }
  // 包和围巾
  if (L.bag === 'pack') {
    if (back) {
      f(L.bagC, 5, top, 5, bh - 1);
      f('rgba(0,0,0,.25)', 5, top + bh - 2, 5, 1);
      f('rgba(255,255,255,.35)', 6, top + 1, 1, 1);
    } else {
      f(L.bagC, 5, top, 1, 2);
      f(L.bagC, 9, top, 1, 2);
    }
  } else if (L.bag === 'tote') f(L.bagC, 11, top + 2, 2, 3);
  else if (L.bag === 'side') {
    f(L.bagC, 3, top + 2, 2, 2);
    f(L.bagC, back ? 6 : 8, top, 1, 1);
  } else if (L.bag === 'scarf') {
    f(L.bagC, 5 + hx, top - 1, 5, 1);
    f(L.bagC, back ? 6 : 8, top, 1, 2);
  }
}
// 一行一个人：正面六个动作、背面六个动作，再加镜像；下半张是小孩
function buildFolk() {
  if (folkC) return;
  const cols = POSES.length * 4;
  folkC = canvas(cols * FW, NLOOK * 2 * FH);
  FOLKS.forEach((L, i) => {
    for (const kid of [0, 1])
      for (let c = 0; c < cols; c++) {
        const g = folkC,
          back = Math.floor(c / POSES.length) & 1,
          flip = c >= POSES.length * 2;
        g.save();
        g.translate(c * FW, (i + kid * NLOOK) * FH);
        if (flip) {
          g.translate(FW, 0);
          g.scale(-1, 1);
        }
        paintFolk(g, L, POSES[c % POSES.length], back, kid);
        g.restore();
      }
  });
}
const lookOf = (p) => ((p.v * 9973) | 0) % NLOOK;

// 伞：八角伞面、伞骨、高光、伞柄。按开合程度分三档
const umbC = new Map();
function umbrellaOf(um, size) {
  const id = um[0] + size;
  let c = umbC.get(id);
  if (c) return c;
  const g = canvas(15, 9),
    [u, d, clear] = um,
    f = (h, x, y, w, k = 1) => {
      g.fillStyle = h;
      g.fillRect(x, y, w, k);
    };
  if (size === 0) {
    f(u, 7, 1, 1, 6);
    f(d, 8, 3, 1, 4);
  } else {
    const w = size === 1 ? 3 : size === 2 ? 5 : 6;
    if (clear) g.globalAlpha = 0.6;
    f(u, 7 - w + 2, 1, w * 2 - 3);
    f(u, 7 - w + 1, 2, w * 2 - 1);
    f(u, 7 - w, 3, w * 2 + 1);
    if (size === 3) f(u, 7 - w, 4, w * 2 + 1);
    // 右半边背光，边缘一圈深色，尖角往下垂
    f(d, 9, 2, w - 2);
    f(d, 9, 3, w - 1);
    f(d, 7 - w, size === 3 ? 5 : 4, w * 2 + 1);
    for (let x = 7 - w; x <= 7 + w; x += size === 3 ? 4 : 3) f(d, x, size === 3 ? 6 : 5, 1);
    g.globalAlpha = clear ? 0.9 : 0.7;
    f('#ffffff', 7 - (w >> 1), 1, 2);
    f('#ffffff', 7 - (w >> 1) - 1, 2, 1);
    g.globalAlpha = 1;
    f('#e8e8f4', 7, 0, 1);
  }
  c = g.canvas;
  umbC.set(id, c);
  return c;
}

function drawPerson(g, p, ox, oy) {
  buildFolk();
  const s = Math.round(p.x - p.y) + ox,
    q = Math.round((p.x + p.y) / 2) + oy,
    // 朝向：走路看方向，站着面朝路口
    hx = p.hx ?? -p.x,
    hy = p.hy ?? -p.y,
    back = hx + hy < 0,
    flip = hx - hy < 0,
    still = p.st === 'wait',
    f = Math.floor(p.ph) & 1,
    watch = drift.on && drift.slip > 0.2 && still,
    n = lookOf(p),
    pose =
      p.st === 'panic'
        ? p.shock > 0 || p.stun
          ? 'stand'
          : f
            ? 'run1'
            : 'run2'
        : watch && n % 3 === 0
          ? 'phone'
          : still
            ? 'stand'
            : f
              ? 'a'
              : 'b',
    col = POSE_AT[pose] + (back ? POSES.length : 0) + (flip ? POSES.length * 2 : 0),
    tall = p.kid ? 9 : 12;
  g.fillStyle = 'rgba(5,3,20,.42)';
  g.fillRect(s - 3, q, 7, 1);
  g.fillRect(s - 2, q + 1, 5, 1);
  g.drawImage(folkC.canvas, col * FW, (n + (p.kid ? NLOOK : 0)) * FH, FW, FH, s - 7, q - 15, FW, FH);
  if (p.open > 0) {
    const o = p.open,
      size = o < 0.35 ? 0 : o < 0.6 ? 1 : o < 0.85 || p.kid ? 2 : 3,
      dx = flip ? -1 : 1;
    if (size) {
      g.fillStyle = '#c8c8dc';
      g.fillRect(s + dx * 3, q - tall - 2, 1, 9);
    }
    g.drawImage(umbrellaOf(p.um, size), s - 7 + dx, q - tall - 7);
  }
  if (p.st === 'panic' && p.bang > 0 && p.open < 0.3) {
    g.fillStyle = '#ffd23f';
    g.fillRect(s, q - tall - 7, 1, 3);
    g.fillRect(s, q - tall - 3, 1, 1);
  }
  if (watch && Math.random() < 0.006) {
    // 围观拍照的闪光
    g.fillStyle = '#fff';
    g.fillRect(s - 2, q - 10, 5, 1);
    g.fillRect(s, q - 12, 1, 5);
  }
}

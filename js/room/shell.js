// 房间本体：木地板、木墙、壁橱、窗户，以及墙上挂的东西
const ROOM = { w: 186, d: 160, h: 94 };
const WOOD = { t: '#d9a066', l: '#b97a48', r: '#96603a', d: '#6e4229', e: '#f0c48a' };

const wallL = { x0: 0, x1: 0, y0: 0, y1: ROOM.d }, // 左墙，u = d - y
  wallR = { x0: 0, x1: ROOM.w, y0: 0, y1: 0 }; // 右墙，u = x
const onL = (y, v, w, h, c) => face(wallL, 'r', ROOM.d - y - w, v, w, h, c); // 用 y 坐标定位
const onR = (x, v, w, h, c) => face(wallR, 'l', x, v, w, h, c);

const WIN = { y: 34, w: 84, z: 36, h: 44 }; // 左墙上的窗
const DOOR = { y: 133, w: 24, h: 70 }; // 左墙靠外的门
const CLOSET = { x: 144, w: 40, h: 76 }; // 右墙上的壁橱

function paintFloor() {
  // 老公寓的胡桃木地板：长板错开拼，每块深浅不一，有木纹、板缝和踩亮的地方
  const R = [
      ['#4c2f2e', '#643f36', '#754b3d', '#845745'],
      ['#503230', '#6b4338', '#7c5040', '#8c5d49'],
      ['#472c2d', '#5d3a33', '#6d453a', '#7b5041'],
      ['#523430', '#70473a', '#825543', '#93644d'],
    ],
    PW = 9;
  inkT(0, 0, ROOM.w, ROOM.d, 0, (x, y) => {
    const row = Math.floor(y / PW),
      off = (hash(row, 71) * 62) | 0,
      col = Math.floor((x + off) / 62),
      u = (x + off) % 62,
      v = y % PW,
      c = R[(hash(row * 7 + col, 72) * 4) | 0];
    if (v < 1) return c[0];
    if (u < 1) return c[0];
    // 板子靠里的边有一线高光
    if (v < 2) return c[3];
    const n = noise(x / 11 + row * 17 + col * 5, y * 1.3 + row * 3);
    // 节疤
    const kx = 14 + hash(row + col * 13, 73) * 34,
      d = Math.hypot((u - kx) / 2, v - 5);
    if (hash(row * 3 + col, 74) > 0.8 && d < 2) return d < 0.9 ? c[0] : c[1];
    return c[n > 0.68 ? 1 : n < 0.2 ? 3 : 2];
  });
  // 门口低一级的玄关：灰石板
  inkT(0, DOOR.y - 2, 28, ROOM.d, 0, (x, y) => {
    if (x > 26.9 || y < 1) return '#8a5f48';
    if (x > 25.8 || y < 2) return '#33222c';
    const row = Math.floor(y / 7),
      q = (x + (row & 1) * 6) % 12;
    if (y % 7 < 1 || q < 1) return '#3c3642';
    return hash(row * 5 + Math.floor((x + (row & 1) * 6) / 12), 75) > 0.5 ? '#5c5560' : '#544d5a';
  });
  // 地板厚度
  const slab = { x0: 0, x1: ROOM.w, y0: 0, y1: ROOM.d };
  face(slab, 'l', 0, -9, ROOM.w, 9, '#8a5636');
  face(slab, 'r', 0, -9, ROOM.d, 9, '#6b4029');
  face(slab, 'l', 0, -2, ROOM.w, 2, '#94624a');
  face(slab, 'r', 0, -2, ROOM.d, 2, '#7a4e3c');
}

function paintWalls() {
  const { w, d, h } = ROOM;
  // 米白灰泥，下半截木板
  onL(0, 0, d, h, '#d3bb9c');
  onR(0, 0, w, h, '#dcc6a6');
  for (let i = 0; i < 260; i++) {
    const v = 32 + hash(i, 1) * 58;
    onL((hash(i, 2) * (d - 3)) | 0, v | 0, 2, 1, '#c9b08f');
    onR((hash(i, 3) * (w - 3)) | 0, v | 0, 2, 1, '#d2bb99');
  }
  for (let y = 0; y < d; y += 10) {
    onL(y, 0, 10, 30, (y / 10) & 1 ? '#85563c' : '#8c5c41');
    onL(y, 0, 1, 30, '#6b4230');
  }
  for (let x = 0; x < w; x += 10) {
    onR(x, 0, 10, 30, (x / 10) & 1 ? '#956244' : '#9c694a');
    onR(x, 0, 1, 30, '#7a4c36');
  }
  onL(0, 30, d, 3, '#7d4c30');
  onR(0, 30, w, 3, '#96603a');
  // 柱子与横梁
  for (const y of [0, 126]) onL(y, 0, 5, h, '#8a5636');
  for (const x of [0, 140]) onR(x, 0, 4, h, '#a06a40');
  onL(0, 84, d, 4, '#8a5636');
  onR(0, 84, w, 4, '#a06a40');
  // 墙角、墙根、横梁下的暗部
  for (let i = 0; i < 9; i++) {
    const c = `rgba(70,30,40,${0.16 * (1 - i / 9)})`;
    onL(i * 2, 0, 2, h, c);
    onR(i * 2, 0, 2, h, c);
    onL(0, i, d, 1, c);
    onR(0, i, w, 1, c);
  }
  onL(0, 81, d, 3, 'rgba(70,30,40,.16)');
  onR(0, 81, w, 3, 'rgba(70,30,40,.16)');
  // 墙顶厚度
  flat(-6, -6, w, 0, h, '#6e4229');
  flat(-6, 0, 0, d, h, '#6e4229');
  const cap = { x0: -6, x1: 0, y0: 0, y1: d },
    cap2 = { x0: 0, x1: w, y0: -6, y1: 0 };
  face(cap, 'l', 0, -9, 6, h + 9, '#7d4c30');
  face(cap2, 'r', 0, -9, 6, h + 9, '#5f3824');
}

function paintCloset() {
  const { x, w, h } = CLOSET;
  onR(x, 0, w, h, '#5a3826');
  onR(x + 2, 2, w - 4, h - 4, '#3a2438');
  onR(x + 2, 36, w - 4, 3, WOOD.l);
  // 上层：叠好的被子和枕头
  for (const [v, c, e] of [
    [39, '#f4ead8', '#d8c8b0'],
    [45, '#7f97b8', '#64799a'],
    [51, '#f0c8b8', '#d0a494'],
    [57, '#fffaf0', '#dccfbc'],
  ]) {
    onR(x + 3, v, 18, 6, c);
    onR(x + 3, v, 18, 1, e);
  }
  // 下层：收纳箱、吉他包、电风扇
  onR(x + 3, 2, 18, 11, '#c9a06a');
  onR(x + 3, 9, 18, 1, '#a07a48');
  onR(x + 9, 5, 6, 2, '#fff4d8');
  onR(x + 4, 13, 15, 9, '#8aa8a0');
  onR(x + 9, 16, 5, 2, '#fff4d8');
  onR(x + 5, 22, 6, 8, '#d9705f');
  onR(x + 12, 22, 5, 6, '#e8b04a');
  onR(x + 4, 28, 9, 5, '#efe6d8');
  // 关着的那扇襖
  onR(x + 21, 2, 17, h - 4, '#f6ecd6');
  onR(x + 21, 2, 1, h - 4, '#7d4c30');
  onR(x + 37, 2, 1, h - 4, '#7d4c30');
  onR(x + 21, h - 4, 17, 2, '#7d4c30');
  onR(x + 23, 34, 3, 5, '#3f2f3a');
  // 襖上淡淡的山和月亮
  for (let i = 0; i < 15; i++)
    onR(x + 22 + i, 3, 1, 9 + Math.round(5 * Math.sin(i * 0.5) + 4 * Math.sin(i * 0.23)), '#dfe0cc');
  onR(x + 30, 54, 4, 4, '#ecd9a6');
  // 门缝里露出来的袖子
  onR(x + 19, 2, 3, 6, '#7f97b8');
}

function paintDoor() {
  const { y, w, h } = DOOR;
  onL(y - 2, 0, w + 4, h + 3, '#6e4229');
  onL(y, 0, w, h, '#c08552');
  for (let v = 26; v < h - 4; v += 10) for (let i = 3; i < w - 3; i += 6) onL(y + i, v, 5, 9, '#f7e6bd');
  onL(y + 2, 3, w - 4, 19, '#a86f42');
  onL(y + 3, 30, 2, 6, '#3f2f3a');
  // 挂着的雨伞和帆布包
  onL(y - 5, 22, 2, 26, '#d9705f');
  onL(y - 5, 18, 1, 4, '#5a3826');
}

function paintWallThings() {
  // 海报：红日与猫、富士山、演唱会
  const poster = (x, v, w, h, bg, fn) => {
    onR(x - 1, v - 1, w + 2, h + 2, '#fffaf0');
    onR(x, v, w, h, bg);
    fn(x, v);
  };
  poster(6, 50, 19, 27, '#e8654f', (x, v) => {
    for (let i = -7; i <= 7; i++) {
      const k = Math.round(Math.sqrt(56 - i * i));
      onR(x + 9 + i, v + 16 - k, 1, k * 2, '#ffe0a0');
    }
    // 屋脊上的黑猫
    onR(x, v, 19, 5, '#3a2436');
    const C = ['k...k', 'kkkkk', 'kykyk', 'kkkkk', '.kkk.', 'kkkkk', 'kkkkk', 'kkkkk'];
    C.forEach((r, a) =>
      [...r].forEach((c, b) => c !== '.' && onR(x + 7 + b, v + 12 - a, 1, 1, c === 'y' ? '#ffd35c' : '#2a1a2a')),
    );
    onR(x + 12, v + 5, 1, 1, '#2a1a2a');
    onR(x + 13, v + 5, 1, 4, '#2a1a2a');
    onR(x + 3, v + 24, 13, 1, '#fff4d8');
  });
  // 便利贴与拍立得
  for (const [x, v, c] of [
    [27, 70, '#ffe07a'],
    [33, 73, '#ffb3a0'],
    [28, 63, '#b8dcb0'],
    [63, 71, '#fff'],
    [70, 67, '#fff'],
    [64, 62, '#fff'],
  ]) {
    onR(x, v, 5, 5, c);
    if (c === '#fff') onR(x + 1, v + 1, 3, 3, x === 70 ? '#7f97b8' : '#e8a56a');
  }
  // 左墙：窗边的小架子、挂画、风铃
  onL(6, 70, 14, 2, WOOD.t);
  onL(6, 69, 14, 1, WOOD.d);
  for (const [y, w, h, c] of [
    [7, 4, 6, '#d9705f'],
    [12, 3, 4, '#7fa88a'],
    [16, 3, 7, '#e8b04a'],
  ])
    onL(y, 72, w, h, c);
  // 富士山版画
  onL(5, 44, 17, 21, '#6e4229');
  onL(6, 45, 15, 19, '#fffaf0');
  onL(7, 46, 13, 17, '#f0b48a');
  onL(7, 57, 13, 6, '#7f9fc0');
  onL(16, 57, 3, 3, '#e8604f');
  for (let i = 0; i < 13; i++) {
    const h = 12 - Math.abs(i - 6) * 1.6;
    if (h > 0) onL(7 + i, 46, 1, Math.round(h), '#3f5f8a');
    if (h > 6) onL(7 + i, 46 + Math.round(h) - Math.round((h - 5) * 0.7), 1, Math.round((h - 5) * 0.7), '#fffaf0');
  }
  onL(7, 46, 13, 2, '#2f4a5a');
}

// 横跨墙角的小彩灯
const STRING = [];
for (let i = 0; i <= 32; i++) {
  const k = i / 32,
    sag = Math.sin(k * Math.PI * 4) ** 2 * 6;
  STRING.push(
    k < 0.45 ? { l: 1, p: 124 - (k / 0.45) * 122, v: 83 - sag } : { l: 0, p: ((k - 0.45) / 0.55) * 138, v: 83 - sag },
  );
}

// ---------- 窗外 ----------
const outC = canvas(WIN.w, WIN.h);
const SKY = [];
for (let i = 0, x = -2; x < WIN.w; i++) {
  const w = 5 + ((hash(i, 40) * 8) | 0);
  SKY.push({ x, w, h: 10 + ((hash(i, 41) * 20) | 0), s: i });
  x += w - 1;
}
const glassDrops = Array.from({ length: 26 }, (_, i) => ({
  x: hash(i, 51) * WIN.w,
  y: hash(i, 52) * WIN.h,
  v: 0,
  w: hash(i, 53) * 4,
}));
function drawOutside(t, rain, dt) {
  const g = outC,
    { w, h } = WIN;
  ['#1b1740', '#2a2055', '#432a68', '#6a3570', '#8f4672'].forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, i * 9, w, 9);
  });
  // 东京塔
  g.fillStyle = '#ff7a3a';
  for (let y = 0; y < 34; y++) {
    const k = y < 8 ? 0 : ((y - 8) / 26) ** 1.8 * 6;
    g.fillRect(62 - k, 8 + y, 1, 1);
    g.fillRect(62 + k, 8 + y, 1, 1);
    if (y % 5 === 0) g.fillRect(62 - k, 8 + y, k * 2, 1);
  }
  g.fillStyle = '#fff0c0';
  g.fillRect(60, 24, 5, 2);
  for (const b of SKY) {
    g.fillStyle = b.s & 1 ? '#1f1a42' : '#29214f';
    g.fillRect(b.x, h - b.h, b.w, b.h);
    for (let y = h - b.h + 2; y < h - 1; y += 3)
      for (let x = b.x + 1; x < b.x + b.w - 1; x += 2)
        if (hash(x, y) > (allDark() ? 0.4 : 0) + 0.55 + 0.12 * Math.sin(t * 0.05 + b.s)) {
          g.fillStyle = hash(y, x) > 0.7 ? '#9fdcff' : '#ffcf7a';
          g.fillRect(x, y, 1, 1);
        }
  }
  // 近处的霓虹招牌。涩谷停电时，从窗口也看得到
  const on = !allDark() && (Math.sin(t * 1.7) > -0.9 || Math.sin(t * 23) > 0);
  g.fillStyle = on ? '#ff4f9a' : '#5a2450';
  g.fillRect(6, 20, 5, 17);
  g.fillStyle = on ? '#ffd0e4' : '#7a3a60';
  for (let i = 0; i < 5; i++) g.fillRect(7 + (i & 1), 22 + i * 3, 2, 2);
  g.fillStyle = '#3fe0ff';
  g.fillRect(25, 26, 9, 5);
  g.fillStyle = '#10304a';
  g.fillRect(26, 27, 7, 3);
  g.fillStyle = '#c9f4ff';
  g.fillRect(26 + (Math.floor(t * 3) % 6), 28, 2, 1);
  if (storm.light > 0.02) {
    g.fillStyle = `rgba(205,215,255,${storm.light * 0.55})`;
    g.fillRect(0, 0, w, h);
    if (storm.near < 0.55 && storm.light > 0.3) {
      g.fillStyle = '#fff';
      let x = 20 + storm.x * 44;
      for (let y = 0; y < 26; y++) {
        x += Math.round((hash(y, storm.n) - 0.5) * 3.4);
        g.fillRect(x, y, y < 16 ? 2 : 1, 1);
        if (y === 11) for (let k = 0; k < 8; k++) g.fillRect(x + k, y + k, 1, 1);
      }
    }
  }
  // 雨和玻璃上的水珠
  if (rain > 0.02) {
    g.fillStyle = 'rgba(190,215,255,.45)';
    for (let i = 0; i < rain * 46; i++)
      if (xmas())
        g.fillRect(
          mod(hash(i, 9) * w + Math.sin(t + i) * 3, w) | 0,
          mod(hash(i, 8) * h + t * (8 + (i % 5) * 2), h) | 0,
          1,
          1,
        );
      else g.fillRect(((hash(i, 9) * w + t * 7) % w) | 0, ((hash(i, 8) * h + t * (90 + (i % 5) * 14)) % h) | 0, 1, 3);
    for (const d of xmas() ? [] : glassDrops) {
      if ((d.w -= dt * (0.4 + rain * 2)) < 0) {
        d.v = rnd(6, 22);
        if (d.w < -0.7) {
          d.w = rnd(0.6, 4);
          d.v = 0;
        }
      }
      d.y += d.v * dt;
      if (d.y > h) {
        d.y = 0;
        d.x = rnd(w);
      }
      g.fillStyle = 'rgba(225,240,255,.8)';
      g.fillRect(d.x | 0, d.y | 0, 1, 2);
      if (d.v) {
        g.fillStyle = 'rgba(200,225,255,.25)';
        g.fillRect(d.x | 0, (d.y | 0) - 6, 1, 6);
      }
    }
    // 雨点撞在玻璃上炸开
    for (let i = 0; i < (xmas() ? 0 : rain * 26); i++) {
      const k = t * (3 + hash(i, 15)) + hash(i, 16) * 7,
        n = Math.floor(k),
        f = k - n,
        x = (hash(i, n) * w) | 0,
        y = (hash(n, i) * h) | 0;
      if (f > 0.5) continue;
      g.fillStyle = `rgba(235,245,255,${0.9 - f * 1.6})`;
      if (f < 0.15) g.fillRect(x, y, 2, 2);
      else
        for (const [a, b] of [
          [-2, 0],
          [2, 0],
          [0, -2],
          [1, 2],
        ])
          g.fillRect(x + a, y + b, 1, 1);
    }
  }
  // 铁皮屋檐和檐下滴水
  g.fillStyle = '#2b2338';
  g.fillRect(0, 0, w, 4);
  g.fillStyle = '#5a4a68';
  for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 2, 4);
  g.fillStyle = '#8a7a98';
  g.fillRect(0, 4, w, 1);
  if (rain > 0.02 && !xmas())
    for (let i = 0; i < 11; i++) {
      const p = 1.5 - rain + hash(i, 25) * 0.9,
        f = ((t + hash(i, 26) * 5) % p) / p,
        x = 3 + i * 8;
      g.fillStyle = '#d8ecff';
      if (f < 0.55) g.fillRect(x, 5, 1, 1 + Math.round(f * 3));
      else g.fillRect(x, 5 + ((f - 0.55) / 0.45) ** 2 * h, 1, 3);
    }
}

// 把一张平面图贴到左墙上
function blitOnLeft(g, img, y, z, w, h, ox, oy, skip) {
  for (let i = 0; i < w; i++) {
    if (skip?.(i)) continue;
    const yy = y + w - 1 - i,
      s = -yy - 1 + ox,
      q = Math.floor(yy / 2) + oy;
    g.drawImage(img, i, 0, 1, h, s, q - z - h, 1, h);
  }
}

function drawWindow(g, ox, oy, t, rain, open) {
  const { y, w, z, h } = WIN;
  blitOnLeft(g, outC.canvas, y, z, w, h, ox, oy);
  use(g, ox, oy);
  if (!open) {
    onL(y, z, w, h, 'rgba(170,200,255,.07)');
    for (let i = 0; i < 12; i++) onL(y + 12 + i, z + 8 + i * 2, 1, 7, 'rgba(255,255,255,.09)');
  }
  const F = '#7d4c30',
    E = '#a86f42';
  onL(y - 3, z - 4, w + 6, 4, E);
  onL(y - 3, z + h, w + 6, 3, F);
  onL(y - 3, z, 3, h, F);
  onL(y + w, z, 3, h, F);
  if (open) {
    onL(y + 2, z, 31, h, 'rgba(170,200,255,.12)');
    for (const a of [0, 2, 31]) onL(y + a, z, 2, h, E);
  } else for (const a of [w / 2 - 2, w / 2]) onL(y + a, z, 2, h, a & 1 ? F : E);
  onL(y, z + h / 2, open ? 33 : w, 1, F);
  // 窗台
  const sill = { x0: 0, x1: 5, y0: y - 3, y1: y + w + 3 };
  box(sill, z - 4, 2, WOOD.e, WOOD.t, WOOD.l);
  // 窗帘
  const sway = open ? Math.sin(t * 1.4) * 1.6 : 0;
  for (const [a, dir] of [
    [y - 4, 1],
    [y + w - 5, -1],
  ])
    for (let i = 0; i < 10; i++) {
      const c = i % 3 === 0 ? '#d9b98a' : i % 3 === 1 ? '#f0d8a8' : '#e6c898';
      onL(a + i + Math.round(dir * sway * 0.4), z - 8 + Math.round(Math.sin(i + t * (open ? 2 : 0))), 1, h + 12, c);
    }
  onL(y - 8, z + h + 4, w + 16, 1, '#5f3824');
}

// 挂在横梁上晾的衣服：日本小屋的常见风景
function paintLaundry() {
  const hang = (x, w, h, c, d, kind) => {
    onR(x + (w >> 1), 81, 1, 5, '#8a8090');
    onR(x + 2, 80, w - 4, 1, '#c98d58');
    if (kind === 'shirt') {
      onR(x, 80 - 8, w, 8, c);
      onR(x + 3, 80 - h, w - 6, h - 8, c);
      onR(x + 3, 80 - h, 1, h - 8, d);
      onR(x + (w >> 1) - 1, 78, 3, 2, d);
      onR(x + 5, 80 - h + 5, w - 10, 3, d);
    } else {
      onR(x + 2, 80 - h, w - 4, h, c);
      for (let v = 80 - h + 3; v < 78; v += 5) onR(x + 2, v, w - 4, 2, d);
    }
  };
  hang(144, 15, 22, '#efe6d8', '#cbbda8', 'shirt');
  hang(158, 12, 26, '#7fa88a', '#fff4d8', 'towel');
  hang(169, 15, 24, '#7f97b8', '#5f7698', 'shirt');
}

let shellC = null;
const SHELL_OX = ROOM.d + 30,
  SHELL_OY = 120;
function buildShell() {
  if (shellC) return;
  shellC = canvas(ROOM.w + ROOM.d + 60, ROOM.h + (ROOM.w + ROOM.d) / 2 + 60);
  use(shellC, SHELL_OX, SHELL_OY);
  paintWalls();
  paintFloor();
  paintCloset();
  paintDoor();
  paintWallThings();
  paintLaundry();
}

// 会走的圆钟，显示真实时间
function drawClock(g, ox, oy) {
  use(g, ox, oy);
  const x = 52,
    v = 70,
    d = new Date();
  for (let i = -6; i <= 6; i++) {
    const k = Math.round(Math.sqrt(42 - i * i)),
      n = Math.round(Math.sqrt(Math.max(0, 27 - i * i)));
    onR(x + i, v - k, 1, k * 2, '#6e4229');
    if (Math.abs(i) < 6) onR(x + i, v - n, 1, n * 2, '#fffaf0');
  }
  for (const [a, b] of [
    [0, 4],
    [0, -5],
    [4, 0],
    [-5, 0],
  ])
    onR(x + a, v + b, 1, 1, '#b0a494');
  const hand = (turn, len, c) => {
    const a = turn * Math.PI * 2;
    for (let i = 0; i <= len; i++) onR(x + Math.round(Math.sin(a) * i), v + Math.round(Math.cos(a) * i), 1, 1, c);
  };
  hand((d.getHours() % 12) / 12 + d.getMinutes() / 720, 2, '#3a2430');
  hand(d.getMinutes() / 60, 4, '#3a2430');
  onR(x, v, 1, 1, '#d9705f');
}

// 暗门：书架后面藏着一部货梯。三种办法能打开：不对劲的那本书、终端里的一句话、扒书架的小花
const NOOK = { x: 84, w: 25, h: 84, deep: 24 };
const BOOK = { u: 16, z: 41, w: 3, h: 12 }; // 那本书在书架正面的位置
// k 0 关着 1 全开；pull 书往外抽了多少
const secret = { k: 0, open: false, t: -1, pull: 0, dust: [], found: false, gate: 1 };
try {
  secret.found = localStorage.getItem('tokyo-base') === '1';
} catch {}

function openSecret(how) {
  if (secret.open || secret.t >= 0 || room.at !== 'home') return;
  setEdit(false);
  secret.t = 0;
  secret.how = how;
  clack(0, 0.9);
  clack(0.12, 0.6);
}
function findSecret() {
  if (secret.found) return;
  secret.found = true;
  document.body.classList.add('found');
  try {
    localStorage.setItem('tokyo-base', '1');
  } catch {}
}
function closeSecret() {
  if (!secret.open) return;
  secret.open = false;
  secret.t = -1;
  secret.closing = true;
  rumble(1.5, 260, 0.5, 0.2);
}
function stepSecret(dt) {
  const s = secret;
  for (const d of s.dust) {
    d.t += dt;
    d.z -= dt * (8 + d.v * 14);
  }
  s.dust = s.dust.filter((d) => d.t < 1.6 && d.z > 0);
  if (s.closing) {
    s.k = Math.max(0, s.k - dt * 0.75);
    s.pull = 0;
    if (!s.k) {
      s.closing = false;
      clack(0, 0.8);
    }
    return;
  }
  if (s.t < 0) return;
  const was = s.t;
  s.t += dt;
  const past = (x) => was < x && s.t >= x;
  s.pull = Math.min(1, s.t * 5);
  // 咔哒之后先安静半秒，再开始动
  if (past(0.75)) {
    rumble(2.6, 240, 0.7, 0.25);
    for (let i = 0; i < 46; i++)
      s.dust.push({ x: NOOK.x + rnd(NOOK.w), y: rnd(2, 16), z: rnd(50, 86), v: Math.random(), t: rnd(-0.6, 0) });
    if (cat.at === 'home' && !cat.jump) emote('bang', cat);
    emote('bang', me);
  }
  s.k = clamp((s.t - 0.75) / 2.5, 0, 1);
  if (past(3.3)) {
    s.open = true;
    s.t = -1;
    clack(0, 0.8);
    note(s.found ? '货梯还在等你。点它下楼' : '书架后面……是一部货梯？点它看看');
    findSecret();
    // 小花总是第一个进去
    if (cat.at === 'home' && !cat.jump) {
      leaveSpot();
      cat.act = null;
      cat.pose = 'walk';
      cat.path = [...findPath(cat.x, cat.y, NOOK.x + 12, 8, 1), [NOOK.x + 17, 4], [NOOK.x + 17, -9]];
      cat.then = () => {
        cat.pose = 'sit';
        cat.dir = 1;
        cat.act = 'lift';
        cat.wait = 40;
      };
    }
  }
}

// 书架先往墙里退，再横着滑进墙里
function shelfShift() {
  const e = (x) => x * x * (3 - 2 * x),
    a = e(clamp(secret.k / 0.45, 0, 1)),
    b = e(clamp((secret.k - 0.45) / 0.55, 0, 1)),
    shiver = secret.k > 0 && secret.k < 1 ? Math.round(Math.sin(room.t * 60) * 0.6) : 0;
  return { x: b * (NOOK.w + 1), y: -a * 16, shiver };
}
function clipNook(g, ox, oy, front) {
  const { x, w, h } = NOOK,
    p = (a, b, z) => [a - b + ox, (a + b) / 2 - z + oy];
  g.save();
  g.beginPath();
  const f = Math.max(0, front);
  // 开口往屋里扫过的范围：还没退进墙的那部分不能被切掉
  for (const q of f
    ? [
        p(x, 0, h + 12),
        p(x + w, 0, h + 12),
        p(x + w + 1, 0, 0),
        p(x + w + 1, f + 1, -1),
        p(x, f + 1, -1),
        p(x - 1, f + 1, h + 12),
      ]
    : [p(x, 0, h), p(x + w, 0, h), p(x + w, 0, 0), p(x, 0, 0)])
    g.lineTo(...q);
  g.closePath();
  g.clip();
}
// 墙洞和里面的货梯
function drawNook(g, ox, oy) {
  if (secret.k <= 0) return;
  const { x, w, h, deep } = NOOK,
    t = room.t;
  clipNook(g, ox, oy, 0);
  use(g, ox, oy);
  flat(x, -deep, x + w, 0, 0, '#4a4e5c');
  for (let i = 3; i < w; i += 4) flat(x + i, -deep, x + i + 1, 0, 0, '#3a3e4c');
  const back = { x0: x, x1: x + w, y0: -deep - 4, y1: -deep },
    side = { x0: x - 4, x1: x, y0: -deep, y1: 0 };
  face(back, 'l', 0, 0, w, h + 20, '#8a9a9c');
  face(side, 'r', 0, 0, deep, h + 20, '#6a7a7e');
  for (let i = 0; i < w; i += 6) face(back, 'l', i, 0, 1, h + 20, '#74848a');
  for (let i = 0; i < deep; i += 6) face(side, 'r', i, 0, 1, h + 20, '#56666c');
  face(back, 'l', 0, 26, w, 2, '#c9a34a');
  face(side, 'r', 0, 26, deep, 2, '#a5843a');
  // 顶灯、楼层牌、按钮
  face(back, 'l', 6, 72, 13, 3, t % 5 < 0.12 ? '#8a8a70' : '#fff2c4');
  face(back, 'l', 8, 52, 11, 9, '#1c1420');
  faceText(back, 'l', 10, 54, 'B7', 1, '#ff9a3f');
  face(side, 'r', 15, 34, 5, 11, '#2a2e38');
  for (let i = 0; i < 3; i++) face(side, 'r', 16, 36 + i * 3, 3, 1, i ? '#7a808e' : '#ff5a4a');
  g.restore();
}
function drawGate(g, ox, oy) {
  if (secret.k < 1) return;
  use(g, ox, oy);
  const { x, w, h } = NOOK,
    c = '#7d4c30';
  // 顶灯照出来的暖光
  g.globalCompositeOperation = 'lighter';
  light(g, x + 14 - 4 + ox, (x + 10) / 2 - 58 + oy, 26, '#ffcf80', 0.3);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // 门洞边框，露出藏在墙里的铁轨
  onR(x - 1, 0, 1, h + 1, '#3a2a30');
  onR(x + w, 0, 1, h + 1, '#3a2a30');
  onR(x - 1, h, w + 2, 2, c);
  for (let i = 0; i < 4; i++) onR(x + 20 + i, 0, 1, h - 2, i & 1 ? '#3a404c' : '#8a92a2');
}
function drawShelf(g, i, ox, oy) {
  const m = shelfShift(),
    im = itemSprite(i, 'draw'),
    X = i.x + m.x,
    Y = i.y + m.y,
    s = Math.round(X - Y) + ox,
    y = Math.round((X + Y) / 2) + oy + m.shiver;
  if (secret.k >= 1) return;
  if (secret.k > 0) clipNook(g, ox, oy, Y + i.def.d);
  g.drawImage(im.c, s - im.ox, y - im.oy);
  // 那本书：总是干干净净的
  const p = Math.round(secret.pull * 4);
  use(g, s, y);
  q3(BOOK.u, 14, BOOK.w, p, BOOK.z, BOOK.h, '#fff4d8', '#2f8f9a', '#1f6a78');
  sideL(BOOK.u, 14 + p, 0, BOOK.z, BOOK.w, BOOK.h, '#2f8f9a');
  sideL(BOOK.u, 14 + p, 0, BOOK.z + 9, BOOK.w, 1, '#9ff0e0');
  sideL(BOOK.u + 1, 14 + p, 0, BOOK.z + 4, 1, 3, '#ffd35c');
  if (secret.k > 0) g.restore();
}
function drawDustFall(g, ox, oy) {
  // 货梯里亮着灯，不受屋里明暗影响
  if (secret.k > 0.3) {
    const k = (secret.k - 0.3) / 0.7,
      { x, w, h, deep } = NOOK;
    clipNook(g, ox, oy, 0);
    g.globalCompositeOperation = 'lighter';
    light(g, x + w / 2 + deep + ox - 8, (x + w / 2 - deep) / 2 - 62 + oy, 60, '#ffc978', 0.55 * k);
    light(g, x + w / 2 + ox + 6, (x + w / 2) / 2 - h / 2 + oy, 50, '#ffc978', 0.3 * k);
    g.restore();
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  g.fillStyle = '#e8d8b8';
  for (const d of secret.dust) {
    if (d.t < 0) continue;
    g.globalAlpha = 0.8 * (1 - d.t / 1.6);
    g.fillRect(Math.round(d.x - d.y + Math.sin(d.t * 5 + d.v * 9)) + ox, Math.round((d.x + d.y) / 2 - d.z) + oy, 1, 1);
  }
  g.globalAlpha = 1;
}
// 点到那本书了吗。s、y 是相对房间原点的屏幕位置，手指粗也点得中
function onBook(s, y) {
  const i = item('shelf'),
    bs = i.x + BOOK.u + 1 - (i.y + 14),
    by = (i.x + BOOK.u + i.y + 14) / 2 - BOOK.z - BOOK.h / 2;
  return Math.abs(s - bs) < 5 && Math.abs(y - by) < 10;
}
function onNook(s, y) {
  const z = s / 2 - y;
  return secret.open && s > NOOK.x && s < NOOK.x + NOOK.w && z > 0 && z < NOOK.h;
}
function useShelf() {
  const [x, y] = besides(item('shelf'));
  goTo(x, y, () => {
    me.dir = 3;
    if (secret.found) return openSecret('again');
    note(
      pick([
        '抽出一本看过三遍的漫画',
        '招财猫在书架上朝你招手',
        '整个书架都落了灰，只有一本青色的书干干净净',
        '这书架怎么推都推不动，像是长在墙上',
      ]),
    );
  });
}
function pullBook() {
  const i = item('shelf');
  goTo(i.x + 12, i.y + 20, () => {
    me.dir = 3;
    note('这本青色的书……抽不出来，只能往外扳');
    openSecret('book');
  });
}
// 走进货梯
function boardLift() {
  goTo(NOOK.x + 12, 8, () => {
    me.path = [
      [NOOK.x + 8, 4],
      [NOOK.x + 8, -12],
    ];
    me.then = () => {
      me.dir = 1;
      const withCat = cat.act === 'lift' || (cat.on === null && cat.at === 'home' && Math.random() < 0.4);
      rideLift(1, withCat);
    };
  });
}

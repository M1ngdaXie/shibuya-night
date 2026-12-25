// 凑近看：货架、关东煮、收银台、扭蛋。都用同一张卡片，换着画
const card = { on: null, t: 0, pops: [] };
const CARD_W = 228,
  CARD_H = 150;
let cardG = null;

function openCard(c) {
  Object.assign(card, { on: c, t: 0, pops: [] });
  const e = $('mcan');
  // 画布是两倍大，商品名才写得清楚
  e.width = CARD_W * 2;
  e.height = (c.h || CARD_H) * 2;
  cardG = e.getContext('2d');
  cardG.setTransform(2, 0, 0, 2, 0, 0);
  cardG.imageSmoothingEnabled = false;
  $('mtitle').textContent = c.title;
  $('mpre').hidden = !c.pre;
  $('mpre').textContent = c.pre || '';
  $('mcan').hidden = !c.draw;
  cardLine(c.line);
  cardButtons(c.buttons);
  $('mart').hidden = false;
  drawCard();
}
function cardLine(s) {
  $('mline').textContent = s;
}
function cardButtons(list) {
  $('mbtns').replaceChildren(
    ...list.map(([label, fn, hot]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.onclick = () => fn(b);
      if (hot) b.className = 'hot';
      return b;
    }),
  );
}
function closeCard() {
  card.on = null;
  $('mart').hidden = true;
}
function stepCard(dt) {
  if (!card.on) return;
  card.t += dt;
  for (const p of card.pops) p.t += dt * 2.2;
  card.pops = card.pops.filter((p) => p.t < 1);
  card.on.step?.(dt);
  if (card.on) drawCard();
}
function drawCard() {
  const c = card.on,
    g = cardG;
  if (!c.draw) return;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  c.draw(g, card.t);
  for (const p of card.pops) {
    // 拿起来的东西跳进篮子
    const k = p.t,
      x = p.x + (200 - p.x) * k,
      y = p.y - Math.sin(k * Math.PI) * 34 + (160 - p.y) * k * k;
    g.drawImage(p.im, Math.round(x), Math.round(y));
  }
  g.globalAlpha = 1;
}
const inBasket = () => (shop.basket.length ? `篮子里 ${shop.basket.length} 样` : '篮子空着');

// ---------- 货架 ----------
// 每行三种商品，各排四个。拿走一个，那里就真的空一格
function openRack(id) {
  const R = RACKS[id],
    rows = R.row.length / 3,
    H = rows * 49 + 3,
    gone = (R.gone ||= new Set()),
    cell = (n) => [6 + (n % 12) * 18 + (((n % 12) / 4) | 0) * 1, 9 + ((n / 12) | 0) * 49];
  if (gone.size > rows * 5) gone.clear(); // 店员补过货了
  const put = () => {
    cardButtons([
      ['放回去', undo],
      ['去结账', () => (closeCard(), talkClerk())],
      ['拿好了', closeCard, 1],
    ]);
  };
  const last = [];
  function undo() {
    const n = last.pop();
    if (n === undefined) return cardLine('还没拿东西');
    gone.delete(n);
    shop.basket.splice(shop.basket.lastIndexOf(R.row[((n / 12) | 0) * 3 + ((n % 12) >> 2)]), 1);
    clack(0, 0.2);
    cardLine('放回去，摆整齐。' + inBasket());
  }
  openCard({
    title: R.n,
    line: '点一下，拿到篮子里',
    h: H,
    draw(g, t) {
      const f = art(g),
        dark = shopDark();
      f(dark ? '#1c2444' : R.bg, 0, 0, CARD_W, H);
      for (let r = 0; r < rows; r++) {
        const y = r * 49;
        f(dark ? 'rgba(60,110,190,.2)' : 'rgba(255,255,255,.7)', 0, y, CARD_W, 7);
        f('rgba(40,50,110,.14)', 0, y + 7, CARD_W, 3);
        f('rgba(40,50,110,.12)', 0, y + 30, CARD_W, 8);
        // 后排的影影绰绰
        for (let k = 0; k < 12; k++) {
          const [x, yy] = cell(r * 12 + k);
          g.drawImage(goodSprite(R.row[r * 3 + (k >> 2)]), x + 4, yy - 6);
        }
        f(dark ? 'rgba(20,26,70,.72)' : 'rgba(70,60,120,.36)', 0, y + 10, CARD_W, 28);
        g.globalAlpha = dark ? 0.55 : 1;
        for (let k = 0; k < 12; k++) {
          const n = r * 12 + k,
            [x, yy] = cell(n);
          if (gone.has(n)) continue;
          g.drawImage(goodSprite(R.row[r * 3 + (k >> 2)]), x, yy);
        }
        g.globalAlpha = 1;
        // 层板和价签
        f('#ffffff', 0, y + 38, CARD_W, 2);
        f('#c4d0e2', 0, y + 40, CARD_W, 8);
        f('#8a9ab8', 0, y + 48, CARD_W, 1);
        for (let k = 0; k < 3; k++) {
          const c = pixText(GOODS[R.row[r * 3 + k]][4], 17, '#3a2a3a'),
            w = Math.min(70, c.width / 2 + 4);
          f(k & 1 ? '#fff4b0' : '#ffffff', 5 + k * 74, y + 38, w + 2, 11);
          g.drawImage(c, 7 + k * 74, y + 38, c.width / 2, c.height / 2);
        }
      }
      if (id === 'drinks' || id === 'ice') {
        // 玻璃门上的冷气
        g.globalAlpha = 0.16;
        for (let i = 0; i < 7; i++) f('#ffffff', 20 + i * 5, i * 14 - 6, 12, 14);
        for (let i = 0; i < 7; i++) f('#ffffff', 150 + i * 5, i * 14 - 6, 5, 14);
        g.globalAlpha = 1;
      }
    },
    tap(x, y) {
      let best = -1,
        d = 15;
      for (let n = 0; n < rows * 12; n++) {
        const [a, b] = cell(n),
          k = Math.hypot(a + 9 - x, (b + 15 - y) * 0.7);
        if (!gone.has(n) && k < d) ((d = k), (best = n));
      }
      if (best < 0) return cardLine('这一格空了，店员一会儿来补');
      if (shop.basket.length >= 12) return cardLine('篮子满了，先去结账吧');
      const kind = R.row[((best / 12) | 0) * 3 + ((best % 12) >> 2)],
        [a, b] = cell(best);
      gone.add(best);
      last.push(best);
      shop.basket.push(kind);
      card.pops.push({ im: goodSprite(kind), x: a, y: b, t: 0 });
      clack(0, 0.28);
      cardLine(`${GOODS[kind][4]}：${GOODS[kind][5]}`);
    },
    buttons: [],
  });
  put();
}

// ---------- 关东煮 ----------
const odenC = new Map();
function odenSprite(k) {
  let c = odenC.get(k);
  if (c) return c;
  const g = canvas(28, 22),
    f = art(g),
    disc = (cx, cy, r, sq, col) => {
      for (let y = -r * sq; y <= r * sq; y++) {
        const w = Math.sqrt(Math.max(0, 1 - (y / (r * sq)) ** 2)) * r;
        f(col, Math.round(cx - w), Math.round(cy + y), Math.round(w * 2), 1);
      }
    };
  if (k === 'daikon') {
    disc(14, 13, 11, 0.55, '#e0c89a');
    disc(14, 10, 11, 0.55, '#fff4dc');
    disc(14, 10, 8, 0.5, '#f8e4b8');
    disc(13, 9, 4, 0.5, '#fff8e8');
  } else if (k === 'egg') {
    disc(14, 11, 9, 0.8, '#d9a868');
    disc(13, 10, 8, 0.78, '#ffe4b8');
    disc(11, 7, 3, 0.6, '#fff8e8');
  } else if (k === 'chikuwa') {
    f('#c98a54', 3, 6, 22, 11);
    f('#f4d8b0', 3, 6, 22, 5);
    f('#a86a3a', 7, 6, 3, 11);
    f('#a86a3a', 15, 6, 4, 11);
    disc(25, 11, 3, 1.7, '#f8e4c4');
    disc(25, 11, 1.6, 1.6, '#6a4028');
  } else if (k === 'konjac') {
    for (let i = 0; i < 13; i++) f(i < 4 ? '#a0a8b0' : '#7a8088', 13 - i, 4 + i, 2 + i * 2, 1);
    for (let i = 0; i < 9; i++) f('#5a6068', 5 + ((i * 7) % 18), 10 + ((i * 3) % 7), 1, 1);
  } else if (k === 'purse') {
    disc(14, 14, 9, 0.75, '#c98a3f');
    disc(13, 13, 8, 0.7, '#e8b060');
    f('#e8b060', 9, 3, 10, 5);
    f('#c98a3f', 11, 3, 1, 5);
    f('#c98a3f', 15, 3, 1, 5);
    f('#fff0c0', 8, 7, 12, 2);
  } else if (k === 'beef') {
    f('#e8d0a0', 1, 10, 26, 1);
    for (const x of [6, 13, 20]) {
      disc(x, 11, 4, 1.1, '#7a4a30');
      disc(x - 1, 10, 3, 1, '#a86a44');
    }
  } else if (k === 'hanpen') {
    f('#e4dccc', 4, 6, 20, 12);
    f('#ffffff', 4, 5, 20, 10);
    f('#f4ecdc', 6, 7, 16, 6);
  } else {
    disc(8, 11, 6, 0.8, '#2f5a40');
    disc(20, 11, 6, 0.8, '#2f5a40');
    disc(8, 10, 4, 0.7, '#4a7a58');
    disc(20, 10, 4, 0.7, '#4a7a58');
    f('#24483a', 11, 7, 6, 9);
    f('#5a8a68', 12, 8, 2, 6);
  }
  edge(g, [92, 50, 28, 220]);
  odenC.set(k, (c = g.canvas));
  return c;
}
function openOden() {
  // 两行四格，每格三块，边煮边晃
  const H = 142,
    cup = bag.read === 1 ? ['萝卜'] : [],
    bits = [];
  for (let n = 0; n < 24; n++) bits.push({ k: n >> 3 === 3 ? 0 : n % 8, r: (n / 8) | 0, on: true });
  const pos = (b, t) => {
    const cx = (b.k % 4) * 55 + 8,
      cy = ((b.k / 4) | 0) * 46 + 10;
    return [
      cx + [0, 17, 8][b.r] + Math.sin(t * 1.3 + b.k * 2 + b.r) * 1.2,
      cy + [1, 6, 14][b.r] + Math.sin(t * 2.1 + b.k + b.r * 2) * 1.4,
    ];
  };
  const done = () => {
    if (!cup.length) return cardLine('杯子还是空的，先夹一块吧');
    shop.basket.push('oden');
    if (bag.read === 1) ((bag.read = 2), saveBag());
    closeCard();
    note(`盛好了：${cup.join('、')}。汤也加满了`);
    emote('heart', me);
  };
  openCard({
    title: '关东煮',
    line: cup.length ? '小克已经往杯子里放了一块萝卜' : '“想吃哪个就夹哪个，汤随便加。”',
    h: H,
    draw(g, t) {
      const f = art(g);
      f('#b8c4d2', 0, 0, CARD_W, H);
      f('#e8eef4', 0, 0, CARD_W, 3);
      f('#c98c3c', 5, 6, 218, 92);
      // 汤面的光
      for (let i = 0; i < 40; i++) {
        const x = hash(i, 3) * 200,
          y = 8 + hash(i, 4) * 86;
        f(i & 1 ? '#dba24c' : '#b87c30', 6 + mod(x + Math.sin(t + i) * 6, 206), y, 5 + hash(i, 5) * 8, 1);
      }
      for (const b of bits)
        if (b.on) {
          const [x, y] = pos(b, t);
          g.globalAlpha = 0.3;
          f('#7a4a18', x + 3, y + 16, 22, 4);
          g.globalAlpha = 1;
          g.drawImage(odenSprite(ODEN[b.k][1]), Math.round(x), Math.round(y));
        }
      // 泡泡
      for (let i = 0; i < 26; i++) {
        const k = (t * (0.7 + hash(i, 8)) + hash(i, 9)) % 1,
          x = 10 + hash(i, Math.floor(t * (0.7 + hash(i, 8)) + hash(i, 9))) * 206,
          y = 12 + hash(i, 11) * 80;
        g.globalAlpha = 0.8 * (1 - k);
        f('#ffe8b8', x - 1 - k * 2, y, 1, 2);
        f('#ffe8b8', x + 1 + k * 2, y, 1, 2);
        f('#ffe8b8', x - k * 2, y - 1, 2 + k * 3, 1);
      }
      g.globalAlpha = 1;
      for (let k = 1; k < 4; k++) (f('#dfe6ee', 4 + k * 55, 6, 3, 92), f('#8a98aa', 7 + k * 55, 6, 1, 92));
      f('#dfe6ee', 5, 50, 218, 3);
      f('#8a98aa', 5, 53, 218, 1);
      // 台面和纸杯
      f('#8a98aa', 0, 98, CARD_W, 3);
      f('#e8dcc8', 0, 101, CARD_W, H - 101);
      f('#d4c4a8', 0, 101, CARD_W, 2);
      const cx = 92;
      cup.forEach((n, i) => {
        const o = ODEN.find((q) => q[0] === n);
        g.drawImage(odenSprite(o[1]), cx - 4 + (i % 3) * 12, 98 - (i > 2 ? 8 : 0) + (i & 1) * 2);
      });
      f('#fffaf0', cx, 113, 46, 2);
      for (let i = 0; i < 25; i++)
        f(i > 7 && i < 17 ? '#d9402f' : '#fffaf0', cx + 1 + i * 0.25, 115 + i, 44 - i * 0.5, 1);
      const word = pixText('关东煮', 18, '#fff0c0');
      g.drawImage(word, cx + 9, 121.5, word.width / 2, word.height / 2);
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 30; i++) {
        const k = (t * 0.35 + i / 30) % 1;
        g.globalAlpha = 0.2 * (1 - k);
        g.fillRect(hash(i, 21) * CARD_W + Math.sin(k * 5 + i) * 6, 92 - k * 96, 4 + k * 5, 4 + k * 3);
      }
      g.globalAlpha = 1;
    },
    tap(x, y) {
      const hit = bits
        .filter((b) => b.on)
        .map((b) => [b, ...pos(b, card.t)])
        .map(([b, a, c]) => [b, Math.hypot(a + 14 - x, c + 11 - y), a, c])
        .sort((p, q) => p[1] - q[1])[0];
      if (!hit || hit[1] > 24 || y > 98) return;
      if (cup.length >= 5) return cardLine('“杯子装满啦，再拿一个杯子？”');
      hit[0].on = false;
      cup.push(ODEN[hit[0].k][0]);
      rumble(0.12, 1900, 0.25, 0.01, 'bandpass');
      cardLine(`${ODEN[hit[0].k][0]}：${ODEN[hit[0].k][2]}`);
    },
    buttons: [
      ['算了', closeCard],
      ['盛好了', done, 1],
    ],
  });
}

// ---------- 收银台 ----------
function drawTill(g, t) {
  const f = art(g),
    dark = shopDark(),
    W = CARD_W;
  f(dark ? '#232650' : '#eef4fb', 0, 0, W, 104);
  // 背后的格子
  for (let i = 0; i < 24; i++)
    for (let r = 0; r < 4; r++) {
      const c = ['#ff8a7a', '#7fc8a8', '#ffd070', '#8ab0f0', '#d0a8e8', '#ffffff'][(i * 3 + r * 5) % 6];
      g.globalAlpha = dark ? 0.25 : 0.75;
      f(c, 4 + i * 9.4, 8 + r * 15, 7, 11);
      f('#ffffff', 5 + i * 9.4, 12 + r * 15, 5, 2);
    }
  g.globalAlpha = 1;
  for (let r = 0; r < 5; r++) f(dark ? '#3a3f6c' : '#b4c2d8', 0, 5 + r * 15, W, 2);
  const im = humanSprite('clerk', 'stand', false, false, t % 4.1 < 0.13),
    k = 4,
    x = 80,
    y = 8 + Math.round(Math.sin(t * 1.6));
  if (dark) {
    g.globalCompositeOperation = 'lighter';
    light(g, x + 34, 70, 90, '#fff0c0', 0.8);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  g.drawImage(im, 0, 0, 17, 23, x, y, 17 * k, 23 * k);
  if (xmas()) g.drawImage(HAT, x + 16, y - 14, 9 * k, 7 * k);
  // 名牌
  const tag = pixText('小克', 15, '#1f4f88');
  f('#3f8fd8', x + 36, y + 69, 20, 12);
  f('#ffffff', x + 37, y + 70, 18, 10);
  g.drawImage(tag, x + 38, y + 70, tag.width / 2, tag.height / 2);
  f('#f4f8fc', 0, 92, W, 5);
  f('#5f9fe0', 0, 97, W, 9);
  f('#ff8ab0', 0, 103, W, 1);
  shop.basket.slice(-7).forEach((id, i) => g.drawImage(goodSprite(id), 6 + i * 13 + (i > 3 ? 116 - 13 * 1 : 0), 65));
}
function openTill() {
  const n = shop.basket.length;
  openCard({
    title: '小克',
    h: 106,
    line: clerkLine(),
    draw: drawTill,
    buttons: [['再聊聊', () => cardLine(clerkLine())], ...(n ? [[`结账 ${n} 样`, payUp, 1]] : []), ['回见', closeCard]],
  });
}
let scan = 0;
function payUp() {
  const list = [...shop.basket];
  if (!list.length) return;
  cardButtons([]);
  cardLine('滴——');
  list.forEach((_, i) => blip(i * 0.16));
  clearTimeout(scan);
  scan = setTimeout(() => card.on && showReceipt(list), 250 + list.length * 160);
}
const pad = (a, n) => a + '　'.repeat(Math.max(0, n - [...a].length));
async function showReceipt(list) {
  const count = new Map();
  for (const id of list) count.set(id, (count.get(id) || 0) + 1);
  checkout();
  const d = new Date(),
    two = (v) => String(v).padStart(2, '0'),
    rows = [...count].map(([id, n]) => `${pad(goodName(id), 9)}x${n}`),
    head = [
      'HANA MART 涩谷路口店',
      `${d.getFullYear()}/${two(d.getMonth() + 1)}/${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`,
      '－－－－－－－－－－－－',
      ...rows,
      '－－－－－－－－－－－－',
      `合计　${list.length} 样　¥0`,
      '（店长请客，猫除外）',
    ];
  let code = '';
  // 知道地下室的人，小票背面会多一行
  if (secret.found)
    try {
      code = await sealText(
        '你家书架后面那扇门，是我装的。\n我以前也住在那间屋子里，在 B7 值了七年夜班。\n灯随便关，但是别吵醒列车。小花就拜托你了。\n\n——小克',
        '金枪鱼',
      );
    } catch {}
  if (!card.on || !inShop()) return;
  const cup = list.some(isCup) || bag.list.some(isCup),
    eat = list.some(edible);
  openCard({
    title: '小票',
    pre:
      head.join('\n') +
      (code ? `\n\n背面有一行手写的字：\n${code}\n口令是小花最爱的罐头口味（三个汉字，货架上写着）` : ''),
    line: cup ? '“热水在窗边。泡面三分钟，慢慢坐。”' : '“慢走。外面路滑。”',
    buttons: [
      ...(code
        ? [
            [
              '复制密文',
              (b) =>
                navigator.clipboard.writeText(code).then(
                  () => (b.textContent = '已复制'),
                  () => (b.textContent = '请长按选中'),
                ),
            ],
          ]
        : []),
      ...(eat ? [['去窗边吃', () => (closeCard(), sitWindow('stool2')), 1]] : []),
      ['收好', closeCard],
    ],
  });
}

// ---------- 扭蛋 ----------
function openGacha() {
  let got = -1,
    at0 = 0,
    fresh = false;
  const turn = () => {
    if (at0 && card.t - at0 < 2.2) return;
    // 没有的更容易出，隐藏款最难
    const w = FIGS.map((_, n) => (bag.figs.includes(n) ? 1 : 3) * (n === 7 ? (bag.figs.length >= 6 ? 0.7 : 0.15) : 1));
    let r = rnd(w.reduce((a, b) => a + b));
    got = w.findIndex((v) => (r -= v) < 0);
    fresh = !bag.figs.includes(got);
    if (fresh) bag.figs.push(got);
    saveBag();
    at0 = card.t;
    for (let i = 0; i < 6; i++) clack(i * 0.11, 0.4);
    rumble(0.3, 500, 0.5, 0.01, 'lowpass', 0.85);
    clack(1.0, 0.6);
    cardLine('咔嗒、咔嗒、咔嗒……');
    const n = got,
      f = fresh;
    setTimeout(() => {
      if (!card.on || got !== n) return;
      cardLine(`${f ? '新的！' : '又是'}${FIGS[n][0]}。${FIGS[n][1]}（${bag.figs.length}/${FIGS.length}）`);
      if (f) sound.on && sound.ding(3);
    }, 1900);
  };
  openCard({
    title: '涩谷地下物语 扭蛋',
    line: `已经收集 ${bag.figs.length}/${FIGS.length}，摆在家里的窗台上`,
    h: 132,
    draw(g, t) {
      const f = art(g),
        k = at0 ? t - at0 : 0,
        spin = at0 && k < 0.8 ? k * 8 : 0,
        shake = at0 && k < 0.8 ? Math.round(Math.sin(k * 60)) : 0;
      f('#2a2f55', 0, 0, CARD_W, 132);
      for (let i = 0; i < 12; i++) f(i & 1 ? '#313765' : '#2a2f55', i * 19, 0, 19, 132);
      const X = 18 + shake;
      // 机身
      f('#ff6a7a', X, 4, 74, 124);
      f('#ffa0a8', X, 4, 3, 124);
      f('#b8303f', X + 68, 4, 6, 124);
      f('#e8f6ff', X + 6, 10, 62, 56);
      for (let i = 0; i < 26; i++) {
        const x = X + 8 + (i % 6) * 9.6 + (((i / 6) | 0) & 1) * 4,
          y = 54 - ((i / 6) | 0) * 9 + (at0 && k < 0.8 ? Math.round(Math.sin(k * 40 + i * 2)) : 0),
          c = NEON[(i * 5) % 6];
        if (x > X + 60) continue;
        f(c, x + 1, y + 4, 8, 5);
        f('#ffffff', x + 1, y, 8, 4);
        f('rgba(255,255,255,.7)', x + 2, y + 1, 2, 6);
      }
      f('rgba(255,255,255,.5)', X + 10, 12, 3, 50);
      // 旋钮
      const cx = X + 27,
        cy = 88;
      for (let y = -13; y <= 13; y++) {
        const w = Math.sqrt(182 - y * y);
        f('#f4f8fc', cx - w, cy + y, w * 2, 1);
      }
      for (let i = -10; i <= 10; i++) f('#7a88a0', cx + Math.cos(spin) * i - 2, cy + Math.sin(spin) * i - 2, 4, 4);
      f('#3a1a2a', X + 46, 98, 22, 22);
      f('#5a2a3a', X + 46, 98, 22, 3);
      // 掉出来的蛋，打开
      if (got >= 0) {
        const u = clamp((k - 0.9) / 0.5, 0, 1),
          o = clamp((k - 1.6) / 0.4, 0, 1),
          bx = X + 57 + u * (166 - X - 57),
          by = 110 - Math.sin(u * Math.PI) * 40 + u * -28,
          c = NEON[(got * 5) % 6];
        if (k > 0.85) {
          const half = (up) => {
            for (let y = 0; y < 16; y++) {
              const w = Math.sqrt(256 - y * y) * (0.4 + u * 0.6);
              f(up ? 'rgba(235,248,255,.85)' : c, bx - w, by + (up ? -y - o * 34 : y + o * 14), w * 2, 1);
            }
          };
          if (o > 0.1) {
            g.globalCompositeOperation = 'lighter';
            light(g, 166, 72, 60, got === 7 ? '#ffd84f' : '#bfe0ff', 0.5 * o);
            g.globalAlpha = 1;
            g.globalCompositeOperation = 'source-over';
            const z = 3;
            g.drawImage(figSprite(got), 166 - 8 * z, 76 - 9 * z + Math.round(Math.sin(t * 3) * 1.5), 16 * z, 18 * z);
          }
          if (o < 1) (half(true), half(false));
          if (o >= 1 && got === 7)
            for (let i = 0; i < 9; i++)
              if (Math.sin(t * 5 + i * 2) > 0.2) f('#fff4b0', 126 + hash(i, 1) * 80, 30 + hash(i, 2) * 80, 2, 2);
        }
      }
      // 右下角的收藏格
      FIGS.forEach((_, n) => {
        const x = 104 + n * 15;
        f('#1c2040', x, 114, 14, 16);
        if (bag.figs.includes(n) && (n !== got || k > 1.8)) g.drawImage(figSprite(n), x - 1, 113);
        else f('#4a5088', x + 5, 120, 4, 4);
      });
    },
    tap: turn,
    buttons: [
      ['不扭了', closeCard],
      ['扭一下', turn, 1],
    ],
  });
}

function initCard() {
  $('mcan').addEventListener('pointerdown', (e) => {
    const r = $('mcan').getBoundingClientRect();
    card.on?.tap?.(((e.clientX - r.left) / r.width) * CARD_W, ((e.clientY - r.top) / r.height) * (card.on.h || CARD_H));
  });
  $('mx2').onclick = closeCard;
}

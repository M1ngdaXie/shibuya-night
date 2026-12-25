// 房间、便利店、电车里的小人：一格 17×25，头 14 行，身子 7 行，腿 4 行。发型、上衣、下装、配饰分开画，随便搭
// f 发型，h 发色，c 挑染、帽子或发圈的颜色；t 上衣，o 颜色，y 里面那件；b 下装，p 颜色，w 鞋；x 配饰
const OUTFITS = [
  { n: '宅家卫衣', f: 'messy', h: '#7a4a32', t: 'hoodie', o: '#eeb044', y: '#fff4d8', b: 'pants', p: '#4e5f8c', w: '#fff6ea' },
  { n: '长风衣', f: 'bob', h: '#3a2c44', t: 'trench', o: '#cfa468', y: '#fff0dc', b: 'pants', p: '#3c3650', w: '#4a2c30', x: 'scarf', c: '#c8444c' },
  { n: '骑士皮衣', f: 'short', h: '#2c2638', t: 'leather', o: '#3a3448', y: '#f4eee8', b: 'ripped', p: '#5a78a8', w: '#2a2232', x: 'ring' },
  { n: '朋克', f: 'mohawk', h: '#3a3044', c: '#ff4f8a', t: 'leather', o: '#322c40', y: '#d83a4c', b: 'plaid', p: '#b8384a', w: '#241e2c', x: 'choker stud' },
  { n: '横须贺夹克', f: 'long', h: '#d8d4e8', t: 'suka', o: '#2f7a68', y: '#f4e8cc', b: 'wide', p: '#2e2a40', w: '#f4f0f4', c: '#ff8a5c' },
  { n: '原宿甜系', f: 'twin', h: '#e89ac8', c: '#8fd8e8', t: 'lolita', o: '#a894e4', y: '#fff4f8', b: 'tier', p: '#a894e4', w: '#6a3c5c' },
  { n: '冬日毛衣', f: 'curly', h: '#c8683a', t: 'knit', o: '#4f8a6a', y: '#f4e4c4', b: 'pants', p: '#8a5c44', w: '#5a3430', x: 'glasses' },
  { n: '羽织', f: 'pony', h: '#2a2438', c: '#e0584e', t: 'haori', o: '#3f4c8c', y: '#f8f0e4', b: 'wide', p: '#5a566c', w: '#8a5638' },
  { n: '滑板少年', f: 'cap', h: '#e8b860', c: '#d8503c', t: 'denim', o: '#5f86bc', y: '#fff8ec', b: 'short', p: '#8a7a58', w: '#f8f4f0' },
  { n: '蓝发冷帽', f: 'beanie', h: '#4a8ad8', c: '#3a3450', t: 'puff', o: '#e87848', y: '#ffe8c8', b: 'pants', p: '#3a3a54', w: '#f0ecf4', x: 'phones' },
];
Object.assign(OUTFITS, {
  driver: { f: 'short', h: '#2a2438', t: 'suit', o: '#34426c', y: '#fff', c: '#ffd23f', b: 'pants', p: '#2c3658', w: '#1e1a28' },
});

// 正面的头发。l 最亮 H 亮 h 本色 j 暗；c C d 是帽子、挑染的本色、亮、暗；r 发圈
const TOP = [
  '.................',
  '.....hhhhhhh.....',
  '...hhHHHHHhhhh...',
  '..hhHHllHHHhhhh..',
  '..hHHHHHhhhhhhhh.',
  '.hhhhhhhhhhhhhhh.',
];
const HAIR_ART = {
  short: [
    ...TOP,
    '.hhhjhhhhjhhhjhh.',
    '.hhhj.hhj..hj.jh.',
    '.hhj...j.......j.',
    '.hhj.............',
    '..jj.............',
  ],
  messy: [
    '.....h....h......',
    '...hhhh.hhhhh....',
    '..hhhHHHhhhhhhh..',
    '.hhhHHllHHhhhhh..',
    '..hHHHHHhhhhhhhh.',
    '.hhhhhhhhhhhhhhh.',
    '.hhhjhhhhjhhjhhh.',
    '.hhj.hhj.hhj.hjh.',
    '.hhhj.j...j...jh.',
    '.hhj...........h.',
    '.hhhj............',
    '..hj.............',
    '..j..............',
  ],
  bob: [
    ...TOP,
    '.hhhhhhhhhhhhhhh.',
    '.hhhhjhhjhhjhhjh.',
    '.hhhj.j...j..jhh.',
    '.hhhj.........hh.',
    '.hHhj.........hh.',
    '.hhhhj.......jhh.',
    '.jhhhj.......jhj.',
    '..jjj.........j..',
  ],
  long: [
    ...TOP,
    '.hhhhhhhhhhhhhhh.',
    '.hhhhjhhhjhhhhjh.',
    '.hhhj..j...j.jhh.',
    '.hHhj.........hh.',
    '.hHhj.........hh.',
    '.hHhj.........hh.',
    '.hhhhj.......jhh.',
    '.hhhhj.......jhh.',
    '.hHhj.........hh.',
    '.hHhj.........hh.',
    '.hhhj.........hj.',
    '.hhj..........hj.',
    '..hj..........j..',
    '..j..............',
  ],
  twin: [
    ...TOP,
    '.hhhhhhhhhhhhhhh.',
    '.hhhjhhjhhjhhjhh.',
    '.rhj..j...j..jhr.',
    '.rr............rr',
    '.hh...........hh.',
    '.Hhj..........Hh.',
    '.Hhh..........Hh.',
    '.Hhh..........hh.',
    '.hhh..........hh.',
    '.hhj..........hj.',
    '.hhj..........hj.',
    '.hj...........j..',
    '..j..............',
  ],
  pony: [
    ...TOP,
    '.hhhjhhhhhhjhhhh.',
    '.hhj.jhhhj..jhhh.',
    '.hhj...j......jh.',
    '.hj............h.',
    '.hj............j.',
    '..j..............',
    '.rr..............',
    '.hhh.............',
    '.Hhh.............',
    '.Hhj.............',
    '.hhj.............',
    '.hj..............',
    '.j...............',
  ],
  odango: [
    '.................',
    '..hhh......hhh...',
    '.hHHhjhhhhjhHHh..',
    '.hhhhhHHHHhhhhh..',
    '..hhHHllHHhhhhhj.',
    '.hhhhhhhhhhhhhhh.',
    '.hhhjhhhhjhhhjhh.',
    '.hhj.hhj.hhj.hjh.',
    '.hhj..j...j...jh.',
    '.hhj...........h.',
    '.hj............h.',
    '.hj............j.',
    '..j..............',
  ],
  mohawk: [
    '.......cc.c......',
    '.....cCCcccc.....',
    '....cCCCCccc.....',
    '....cCCCCCccd....',
    '...jdcCCcccdjj...',
    '..jjjdccccdjjjj..',
    '..jjjjdccdjjjjj..',
    '..jjj..cd...jjj..',
    '..jj...d......j..',
    '..jj.............',
    '..j..............',
  ],
  curly: [
    '.................',
    '...hhh.hhh.hh....',
    '..hHHhhHHhhHhhh..',
    '.hhHhhhHhhhhHhh..',
    '.hhhjhhhjhhhjhhh.',
    '.hHhhhHhhhHhhhHh.',
    '.hhhjhhhjhhhjhhh.',
    '.hhj.hhj.hhj.hhh.',
    '.hhh..j...j..jhh.',
    '.hHhj.........hh.',
    '.hhj..........jh.',
    '..hhj..........j.',
    '..jj.............',
  ],
  beanie: [
    '.......cc........',
    '.....cCCccc......',
    '...ccCCCCcccccc..',
    '..ccCCCccccccccc.',
    '..cccccccccccccd.',
    '.CdCdCdCdCdCdCdd.',
    '.cdcdcdcdcdcdcdd.',
    '.hhhjhhjhhjhhjhh.',
    '.hhj..j...j...jh.',
    '.hHj..........hh.',
    '.hhj..........jh.',
    '.hhhj..........j.',
    '..jj.............',
  ],
  cap: [
    '.................',
    '.....ccccccc.....',
    '...ccCCCccccccc..',
    '..ccCCCccccwwccc.',
    '..cccccccccwwccd.',
    '.cccccccccccccccd',
    '.hhjddddddddddddd',
    '.hhhj.........jj.',
    '.hhj...........h.',
    '.hhj.............',
    '.hhhj............',
    '..jj.............',
  ],
};
// 背面：满头头发，长发盖到背上
const BACK_ROWS = [
  ...TOP,
  '.hhhhhhhhhhhhhhh.',
  '.hhhhhhhjhhhhhhh.',
  '.hhjhhhhjhhhjhhh.',
  '.hhjhhhhhhhhjhhh.',
  '.hhhhhjhhhjhhhhj.',
  '..hhhhjhhhjhhhj..',
  '...jhhjhhjhhjj...',
];
const LONG_BACK = ['..hhhhhhhhhhhhj..', '..hHhhjhhhjhhhj..', '..hHhhjhhhjhhhj..', '..hhhhjhhhjhhhj..', '...hhjhhhhhjhj...', '....jhjhjhjj.....'];
function backHair(k) {
  const B = BACK_ROWS;
  if (k === 'long') return [...B.slice(0, 12), ...LONG_BACK];
  if (k === 'bob') return [...B.slice(0, 12), '.hhhhjhhhjhhhhj..', '..jjhjhjhjhjjj...'];
  if (k === 'mohawk') return [...HAIR_ART.mohawk.slice(0, 5), ...Array(6).fill('..jjjdcCcdjjjj...'), '...jjjdccdjjj....'];
  if (k === 'beanie' || k === 'cap')
    return [...HAIR_ART[k].slice(0, k === 'cap' ? 5 : 7), ...(k === 'cap' ? ['.cccccccccccccdd.', '.dddddwwwwdddddd.'] : []), ...B.slice(7)];
  if (k === 'pony') return [...B.slice(0, 7), '.hhhhhhrrrhhhhhh.', '.hhhjjhhhhhjjhhh.', '..hhj.hHhhj.jhh..', '...jj.hHhhj.jj...', '......hHhhj......', '......hHhhj......', '......hHhj.......', '.......hhj.......', '.......hj........'];
  if (k === 'twin') return [...B.slice(0, 8), '.rhhhhhhhhhhhhhr.', '.rrhhhhhhhhhhhrr.', '.hhjhhhhjhhhhjhh.', '.Hhj.jhhjhhj.jHh.', '.Hhh.........hHh.', '.Hhh.........hhh.', '.hhh.........hhj.', '.hhj..........hj.', '.hj...........j..'];
  if (k === 'odango') return [...HAIR_ART.odango.slice(0, 6), ...B.slice(6)];
  if (k === 'curly') return [...HAIR_ART.curly.slice(0, 7), '.hhhjhhhjhhhjhhh.', '.hHhhhHhhhHhhhHh.', '.hhjhhhjhhhjhhhh.', '.hhhhjhhhjhhhjhh.', '..hhjhhhjhhhjhj..', '...jhjhjhjhjj....'];
  if (k === 'messy') return [...HAIR_ART.messy.slice(0, 6), ...B.slice(6), '....j.jj.jj......'];
  return B;
}

const SKIN_TONE = { a: '#ffe0c0', s: '#ffd4ac', S: '#eaa888', b: '#ff9a8c' };
// 没写清楚发型和衣服的（路过的客人、窗外的行人），按名字固定分一套
const ANY_HAIR = ['short', 'bob', 'messy', 'long', 'curly', 'beanie', 'pony', 'odango'],
  ANY_TOP = ['trench', 'leather', 'hoodie', 'knit', 'puff', 'denim', 'suka', 'suit'],
  ANY_LEG = ['pants', 'ripped', 'wide', 'skirt'];
function fitOf(id) {
  const o = OUTFITS[id];
  if (o.t) return o;
  const n = [...String(id)].reduce((a, c) => a * 7 + c.charCodeAt(0), 3);
  return Object.assign(o, {
    f: o.f || ANY_HAIR[n % 8],
    t: ANY_TOP[(n * 3 + 1) % 8],
    b: o.b || ANY_LEG[n % 4],
    w: o.w || ['#f4eef0', '#4a2c30', '#2a2232'][n % 3],
    c: o.c || ['#c8444c', '#3f6ab0', '#e8b04a', '#5fa88a'][n % 4],
  });
}

// 上衣。Y 从肩膀起，n 有几行，down 表示站着（长款能垂到腿上）
function paintTop(f, F, back, n, down, sw) {
  const T = paintOf(F.o),
    I = paintOf(F.y),
    k = F.t,
    A = k === 'suka' ? I : k === 'overall' ? I : T, // 袖子
    Y = 14,
    end = Y + n - 1,
    fat = k === 'puff' || k === 'haori' || k === 'lolita' ? 1 : 0;
  // 身子：左边受光，右边暗
  f(T[2], 5, Y, 8, n);
  f(T[3], 6, Y + 1, 2, n - 2);
  f(T[1], 11, Y, 2, n);
  // 袖子和手，走路时前后摆
  for (const [x, w, a, b, s] of [
    [3 - fat, 2 + fat, A[3], A[2], sw],
    [13, 2 + fat, A[2], A[1], -sw],
  ]) {
    const y0 = Y + 1 + Math.max(0, s),
      h = n - 3 + (s < 0 ? -1 : 0);
    f(b, x, y0, w, h);
    f(a, x, y0, 1, h);
    f(SKIN_TONE.s, x + (fat && x < 8 ? 1 : 0), y0 + h, 2, 1);
    if (k === 'tee' || k === 'lolita') f(SKIN_TONE.s, x + (x < 8 ? fat : 0), y0 + 2, 2, h - 2);
  }
  f(A[2], 4, Y, 2, 1);
  f(A[1], 12, Y, 2, 1);
  f(T[0], 5, Y + 2, 1, n - 3); // 袖子和身子之间
  f(T[0], 12, Y + 2, 1, n - 3);
  const open = (a, b) => {
    // 敞开的前襟露出里面的衣服
    if (back) return;
    f(I[3], a, Y, b - a, n);
    f(I[1], b - 1, Y + 1, 1, n - 1);
    f(T[0], a - 1, Y + 1, 1, n - 1);
  };
  if (k === 'hoodie') {
    f(T[1], 5, Y, 8, 1);
    f(T[3], 5, Y - 1, 8, 1);
    if (back) {
      f(T[1], 6, Y, 6, 3);
      f(T[3], 6, Y, 6, 1);
      f(T[0], 7, Y + 3, 4, 1);
    } else {
      f(I[4], 7, Y + 1, 1, 2);
      f(I[4], 10, Y + 1, 1, 2);
      f(T[1], 6, end - 2, 6, 1);
      f(T[3], 7, end - 1, 4, 1);
    }
    f(T[1], 5, end, 8, 1);
  } else if (k === 'trench') {
    if (!back) {
      f(I[3], 8, Y, 2, 2);
      f(T[4], 6, Y, 2, 2);
      f(T[4], 7, Y + 2, 1, 1);
      f(T[3], 10, Y, 2, 2);
      f(T[3], 10, Y + 2, 1, 1);
      for (const y of [Y + 3, end - 1]) (f(T[0], 7, y, 1, 1), f(T[0], 10, y, 1, 1));
    } else f(T[1], 6, Y + 1, 6, 1);
    f(T[4], 4, Y, 1, 1);
    const belt = Y + Math.min(4, n - 1);
    f('#6a3a34', 5, belt, 8, 1);
    if (!back) f('#ffd98a', 8, belt, 2, 1);
    if (down) {
      // 衣摆一直垂到小腿
      f(T[2], 4, end, 10, 3);
      f(T[3], 5, end, 2, 3);
      f(T[1], 11, end, 3, 3);
      f(T[0], 8, end + 1, 1, 2);
      f(T[1], 4, end + 2, 10, 1);
    }
  } else if (k === 'leather') {
    // 皮面反光是几道硬硬的亮条
    const G = '#8f8ab4';
    open(8, 10);
    if (!back) {
      f(T[3], 6, Y, 2, 2);
      f(T[3], 10, Y, 2, 2);
      f(G, 6, Y, 1, 1);
      f('#dfe4f0', 7, Y + 2, 1, n - 4); // 拉链
      f('#dfe4f0', 10, Y + 3, 1, 1);
      f('#dfe4f0', 11, Y + 4, 1, 1);
    } else {
      f(T[0], 6, Y + 1, 6, 1);
      f(F.y, 7, Y + 2, 4, 2);
      f(T[1], 8, Y + 3, 1, 1);
      f(T[1], 10, Y + 3, 1, 1);
      f(F.y, 8, Y + 4, 2, 1);
    }
    f(G, 3, Y + 1, 1, 2);
    f(G, 13, Y + 1, 1, 1);
    f(T[0], 5, end - 1, 8, 1);
    f('#c8ccdc', 9, end - 1, 1, 1);
    if (/stud/.test(F.x)) for (const x of [4, 6, 11, 13]) f('#f4f6ff', x, Y, 1, 1);
  } else if (k === 'suka') {
    // 缎面拼色夹克，背后绣一朵花
    f(I[2], 5, Y, 8, 1);
    f(F.c, 5, end, 8, 1);
    f(I[3], 5, end - 1, 8, 1);
    f(T[4], 6, Y + 2, 1, 2);
    if (back) {
      f(F.c, 7, Y + 2, 4, 2);
      f(F.c, 8, Y + 1, 2, 4);
      f('#ffe08a', 8, Y + 2, 2, 2);
    } else {
      f('#ffe08a', 8, Y + 1, 1, n - 3);
      f(F.c, 10, Y + 2, 1, 1);
      f(F.c, 6, Y + 2, 1, 1);
    }
  } else if (k === 'denim') {
    open(8, 10);
    f(T[4], 6, Y, 2, 1);
    f(T[3], 10, Y, 2, 1);
    f('#f0c078', 6, Y + 2, back ? 6 : 2, 1);
    if (!back) f('#f0c078', 10, Y + 2, 2, 1);
    f(T[0], 5, end, 8, 1);
    f(T[4], 3, end - 3, 1, 1);
  } else if (k === 'knit') {
    for (let y = Y + 1; y < end; y += 2) for (let x = 5; x < 13; x += 2) f(T[x > 10 ? 2 : 4], x, y, 1, 1);
    f(I[2], 5, Y + 2, 8, 1);
    for (let x = 6; x < 12; x += 2) f(T[1], x, Y + 2, 1, 1);
    f(T[3], 6, Y - 1, 6, 1);
    f(T[1], 6, Y, 6, 1);
    f(T[1], 5, end, 8, 1);
  } else if (k === 'puff') {
    for (let y = Y + 2; y < end; y += 2) {
      f(T[1], 2, y, 3, 1);
      f(T[1], 6, y, 6, 1);
      f(T[0], 11, y, 2, 1);
      f(T[1], 13, y, 3, 1);
    }
    f(T[4], 6, Y + 1, 2, 1);
    f(T[3], 5, Y - 1, 8, 1);
    f(T[1], 5, Y, 8, 1);
    if (!back) f(I[3], 8, Y, 1, n);
  } else if (k === 'haori') {
    // 羽织：宽袖，白色家纹，里面是交领和服
    if (!back) {
      f(I[3], 7, Y, 4, 2);
      f(T[0], 8, Y, 1, 1);
      f(SKIN_TONE.s, 9, Y, 1, 1);
      f(paintOf('#8a8498')[2], 7, Y + 2, 4, n - 2);
      f('#e0584e', 7, Y + 4, 4, 1);
      f('#fff4e0', 8, Y + 3, 2, 1);
      f(T[4], 6, Y, 1, n);
      f(T[3], 11, Y, 1, n);
    } else {
      f('#fff4e0', 8, Y + 1, 2, 2);
      f(T[1], 8, Y + 4, 1, n - 4);
    }
    f(T[4], 3, Y + 4, 1, 1);
    f(T[4], 14, Y + 3, 1, 1);
    if (down) (f(T[1], 5, end + 1, 2, 1), f(T[1], 11, end + 1, 2, 1));
  } else if (k === 'suit') {
    if (!back) {
      f(I[4], 8, Y, 2, 3);
      f(F.c, 8, Y + 1, 1, 3);
      f(T[3], 7, Y, 1, 3);
      f(T[0], 10, Y, 1, 3);
      f(F.c, 11, Y + 2, 1, 1);
    } else f(T[1], 8, Y + 3, 1, n - 3);
  } else if (k === 'lolita') {
    f(I[4], 6, Y, 6, 1);
    f(I[4], 3 - fat, Y + 2, 3, 1);
    f(I[4], 13, Y + 2, 3, 1);
    if (!back) {
      f(I[3], 8, Y + 1, 2, 3);
      f(F.c, 7, Y + 1, 1, 1);
      f(F.c, 10, Y + 1, 1, 1);
      f(F.c, 8, Y + 1, 2, 1);
    } else {
      f(F.c, 7, end - 1, 4, 1);
      f(F.c, 8, end, 2, 1);
    }
    f(T[0], 5, end - 1, 1, 1);
  } else if (k === 'clerk') {
    // 便利店制服：白底蓝条，领口别着名牌
    for (const x of [6, 9, 11]) f(F.O, x, Y + 1, 1, n - 1);
    f(F.O, 5, Y, 8, 1);
    f(F.O, 3, Y + 1, 2, 1);
    f(F.O, 13, Y + 1, 2, 1);
    if (!back) (f('#ffffff', 10, Y + 2, 2, 1), f(F.y, 8, Y, 2, 1));
  } else if (k === 'cardigan') {
    open(8, 10);
    f(T[4], 7, Y, 1, n - 1);
    f(T[0], 6, end - 1, 2, 1);
    f('#ffe0a0', 10, Y + 2, 1, 1);
    f('#ffe0a0', 10, Y + 4, 1, 1);
  } else if (k === 'tee') {
    f(I[3], 7, Y + 2, 4, 2);
    f(F.c, 8, Y + 2, 2, 1);
  }
  // 围巾和颈圈
  if (/scarf/.test(F.x)) {
    const C = paintOf(F.c);
    f(C[2], 5, Y - 1, 8, 2);
    f(C[3], 5, Y - 1, 5, 1);
    f(C[1], 10, Y, 3, 1);
    if (!back) (f(C[2], 10, Y + 1, 2, 3), f(C[4], 10, Y + 3, 2, 1));
  }
  if (/choker/.test(F.x) && !back) (f('#241c30', 7, Y - 1, 5, 1), f('#f4f6ff', 9, Y - 1, 1, 1));
}

const legTone = (F) => paintOf(F.p);
function paintLegs(f, F, pose, back) {
  const T = legTone(F),
    S = paintOf(F.w),
    k = F.b,
    skirt = k === 'skirt' || k === 'tier',
    leg = (x, up, w = 4) => {
      const bare = skirt || k === 'short',
        y = 21;
      f(bare ? SKIN_TONE.s : T[2], x, y, w - 1, 2 - up);
      f(bare ? SKIN_TONE.S : T[1], x + w - 1, y, 1, 2 - up);
      if (k === 'short') f(T[2], x, y, w, 1);
      if (skirt) f('#fff8f4', x, y + 1 - up, w, 1);
      if (k === 'ripped') (f(SKIN_TONE.s, x + 1, y, 1, 1), f(T[4], x + 2, y + 1 - up, 1, 1));
      if (k === 'plaid') for (let i = 0; i < w; i++) f(i & 1 ? '#2e2030' : T[3], x + i, y + ((i >> 1) & 1 ? 0 : 1 - up), 1, 1);
      f(S[2], x, y + 2 - up, w + (back ? 0 : 1), 1);
      f(S[4], x, y + 2 - up, 1, 1);
      if (/leather/.test(F.t)) f(S[2], x, y + 1 - up, w, 1); // 长靴
    };
  if (pose === 'a') (leg(4, 0), leg(9, 1));
  else if (pose === 'b') (leg(6, 1), leg(9, 0));
  else (leg(5, 0), leg(9, 0));
  if (pose === 'stand' && !skirt) f(T[0], 8, 21, 1, 2);
  if (k === 'wide') (f(T[2], 4, 21, 9, 1), f(T[1], 9, 21, 5, 1), f(T[3], 5, 21, 1, 2));
  if (skirt) {
    f(T[2], 4, 19, 10, 3);
    f(T[3], 5, 19, 3, 2);
    f(T[1], 11, 19, 3, 3);
    for (let x = 6; x < 13; x += 3) f(T[0], x, 20, 1, 2);
    if (k === 'tier') (f('#fff4f8', 3, 21, 12, 1), f('#fff4f8', 5, 19, 8, 1));
  }
}
// 坐着：腿往前伸
function paintLap(f, F) {
  const T = legTone(F),
    skirt = F.b === 'skirt' || F.b === 'tier',
    S = paintOf(F.w);
  f(T[3], 3, 19, 10, 1);
  f(T[2], 3, 20, 10, 1);
  f(T[1], 7, 20, 3, 1);
  if (skirt || F.b === 'short') (f(SKIN_TONE.s, 11, 19, 3, 1), f(SKIN_TONE.S, 11, 20, 3, 1));
  else (f(T[2], 12, 19, 2, 1), f(T[1], 12, 20, 2, 1));
  if (F.b === 'tier') f('#fff4f8', 10, 19, 1, 2);
  if (F.b === 'plaid') for (let x = 3; x < 13; x += 2) f('#2e2030', x, 19 + ((x >> 1) & 1), 1, 1);
  if (F.b === 'ripped') f(SKIN_TONE.s, 10, 19, 1, 1);
  if (F.t === 'trench') (f(paintOf(F.o)[2], 3, 19, 6, 2), f(paintOf(F.o)[1], 8, 19, 1, 2));
  f(S[3], 14, 19, 2, 1);
  f(S[2], 14, 20, 2, 1);
}

function paintFace(f, F, blink) {
  const { a, s, S, b } = SKIN_TONE;
  f(s, 4, 5, 11, 7);
  f(s, 5, 12, 9, 1);
  f(a, 7, 7, 6, 2);
  f(S, 6, 13, 6, 1);
  f(S, 4, 11, 1, 1);
  const iris = F.e || '#5e3a56';
  for (const x of [7, 12]) {
    if (blink) {
      f('#3a2238', x, 10, 2, 1);
      continue;
    }
    f('#2e1c34', x, 9, 2, 2);
    f(iris, x + 1, 10, 1, 1);
  }
  f(b, 5, 11, 2, 1);
  f(b, 13, 11, 2, 1);
  f('#c8605c', 10, 12, 1, 1);
}

const humanCache = new Map();
// pose: stand / a / b / sit / chair；back 背面；flip 朝左；blink 闭眼
function humanSprite(outfit, pose, back, flip, blink) {
  const id = [outfit, pose, back, flip, blink].join();
  let c = humanCache.get(id);
  if (c) return c;
  const F = fitOf(outfit),
    H = paintOf(F.h),
    C = paintOf(F.c || '#e8604f'),
    chair = pose === 'chair',
    sit = pose === 'sit',
    rear = back || chair,
    g = canvas(17, chair ? 23 : sit ? (back ? 21 : 22) : 25),
    f = (col, x, y, w, h) => {
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    };
  if (flip) {
    g.translate(17, 0);
    g.scale(-1, 1);
  }
  const down = !sit && !chair;
  if (down) paintLegs(f, F, pose, rear);
  else if (sit && !rear) paintLap(f, F);
  else {
    f(legTone(F)[2], 4, chair ? 21 : 19, 10, 1);
    f(legTone(F)[1], 9, chair ? 21 : 19, 5, 1);
  }
  paintTop(f, F, rear, sit ? 5 : 7, down, pose === 'a' ? 1 : pose === 'b' ? -1 : 0);
  // 裙子盖在上衣外面
  if (down && (F.b === 'skirt' || F.b === 'tier') && F.t !== 'trench') paintLegs(f, F, pose, rear);
  if (rear) f(SKIN_TONE.S, 6, 12, 6, 2);
  else paintFace(f, F, blink);
  const key = { l: H[4], H: H[3], h: H[2], j: H[1], c: C[2], C: C[3], d: C[1], r: C[2], w: '#fff8f0' },
    rows = rear ? backHair(F.f) : HAIR_ART[F.f];
  rows.forEach((r, y) => [...r].forEach((ch, x) => ch !== '.' && y < g.canvas.height - 1 && f(key[ch], x, y, 1, 1)));
  if (!rear) {
    if (/glasses/.test(F.x)) {
      // 细框眼镜：只画下沿和两侧，镜片留一点反光
      for (const x of [6, 11]) {
        f('#b06a50', x, 11, 4, 1);
        f('#b06a50', x === 6 ? 6 : 14, 9, 1, 2);
        f('#fff8ee', x + 3, 8, 1, 1);
      }
      f('#b06a50', 10, 9, 1, 1);
    }
    if (/ring/.test(F.x)) f('#ffe08a', 4, 11, 1, 1);
    if (/stud/.test(F.x)) (f('#f4f6ff', 4, 10, 1, 1), f('#f4f6ff', 13, 7, 1, 1));
  }
  if (/phones/.test(F.x)) {
    f('#f4f0fa', 1, 8, 2, 4);
    f('#e0584e', 1, 9, 1, 2);
    if (rear) (f('#f4f0fa', 14, 8, 2, 4), f('#e0584e', 15, 9, 1, 2));
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  tintLine(g, 0.3);
  humanCache.set(id, (c = g.canvas));
  return c;
}

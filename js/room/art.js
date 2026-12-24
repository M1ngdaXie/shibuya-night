// 房间里的像素角色：Q 版小人、三花猫、表情气泡。用字符画定义，换配色即换装

function sprite(rows, pal, flip = false) {
  const w = Math.max(...rows.map((r) => r.length)),
    g = canvas(w, rows.length);
  rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (!pal[c]) return;
      g.fillStyle = pal[c];
      g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
    }),
  );
  return g.canvas;
}

// ---------- 小人 ----------
const HEAD_FRONT = [
  '....kkkkkkkk.....',
  '..kkhhhhhhhhkk...',
  '.khhhHHHhhhhhhk..',
  '.khhHHHhhhhhhhhk.',
  'khhhHhhhhhhhhhhk.',
  'khhhhhhhhhhhhhhhk',
  'khhhhhhhhsshhhshk',
  'khhhhhhhssssshssk',
  'khhhhhssssssssssk',
  'khhhhssesssseessk'.replace('eess', 'esss'),
  'khhhsssessssesssk',
  '.khhssbsssssssbk.',
  '.khhhsssssmssssk.',
  '..khhhsssssssskk.',
  '...kkkkkkkkkkk...',
];
const HEAD_BACK = [
  '....kkkkkkkk.....',
  '..kkhhhhhhhhkk...',
  '.khhhhHHHhhhhhk..',
  '.khhhHHHHHhhhhhk.',
  'khhhhHHhhhhhhhhk.',
  'khhhhhhhhhhhhhhhk',
  'khhhhhhhhhhhhhhhk',
  'khhhhhhhhhhhhhhhk',
  'khhhhhhhhhhhhhhhk',
  'khhhhhhhhhhhhhhsk',
  'khhhhhhhhhhhhhssk',
  '.khhhhhhhhhhhhsk.',
  '.khhhhhhhhhhhhk..',
  '..khhhjhhhjhhk...',
  '...kkkkkkkkkk....',
];
const TORSO = [
  '.....kooooook....',
  '....koooooooook..',
  '...kooooyyooook..',
  '...koOooyyooOok..',
  '...koOoooooooOk..',
  '...ksOoooooooOsk.',
  '....kOOOOOOOOk...',
];
const TORSO_BACK = TORSO.map((r) => r.replace('yy', 'OO'));
const LEGS = {
  stand: ['....kppppppppk...', '....kppkkkpppk...', '....kwwk.kwwk....', '....kkkk.kkkkk...'],
  a: ['....kppppppppk...', '...kpppkkppppk...', '..kwwkk..kppk....', '..kkk....kwwwk...'],
  b: ['....kppppppppk...', '....kppppkpppk...', '.....kppk.kwwk...', '.....kwwwk.kk....'],
};
const SIT = [
  '.....kooooook....',
  '....koooyyoook...',
  '...koOooyyooOok..',
  '...koOoooooooOk..',
  '...kksOooooOsskk.',
  '..kpppppppppppppk',
  '..kppppPpppppPwwk',
  '...kkkkkkkkkkkkk.',
];
const SIT_BACK = [
  '.....kooooook....',
  '....koooooooook..',
  '...koOoooooooOok.',
  '...koOoooooooOok.',
  '...kkOOOOOOOOOkk.',
  '...kppppppppppk..',
  '...kkkkkkkkkkkk..',
];
// 坐在椅子上的背影
const CHAIR_BACK = [...TORSO_BACK, '...kppppppppppk..', '...kkkkkkkkkkkk..'];
const OUTFITS = [
  { h: '#6b4030', H: '#96603f', j: '#54301f', o: '#e8b04a', O: '#c98b34', y: '#fff4d8', p: '#4e5f86', P: '#3d4b6e' },
  { h: '#2f2738', H: '#5a4a68', j: '#221b2a', o: '#7fa88a', O: '#5f866d', y: '#fff4d8', p: '#8a6a52', P: '#6e5340' },
  { h: '#c98a4a', H: '#eab36e', j: '#a66d36', o: '#d9705f', O: '#b35247', y: '#ffe0b0', p: '#46506e', P: '#363e58' },
  { h: '#4a3a5e', H: '#75608f', j: '#382b48', o: '#efe6d8', O: '#cbbda8', y: '#d9705f', p: '#7a4f5e', P: '#5f3c49' },
];
const HUMAN = { k: '#4a2f2a', s: '#ffdcbc', b: '#ff9d8a', e: '#3a2430', m: '#c9695a', w: '#fffaf0' };

const humanCache = new Map();
// pose: stand / a / b / sit；back 背面；flip 朝左；blink 闭眼
function humanSprite(outfit, pose, back, flip, blink) {
  const id = [outfit, pose, back, flip, blink].join();
  let c = humanCache.get(id);
  if (c) return c;
  let head = back ? HEAD_BACK : HEAD_FRONT;
  if (blink) head = head.map((r, i) => (i === 9 ? r.replace(/e/g, 's') : r));
  const body =
    pose === 'chair'
      ? CHAIR_BACK
      : pose === 'sit'
        ? back
          ? SIT_BACK
          : SIT
        : [...(back ? TORSO_BACK : TORSO), ...LEGS[pose]];
  c = sprite([...head.slice(0, 14), ...body], { ...HUMAN, ...OUTFITS[outfit] }, flip);
  humanCache.set(id, c);
  return c;
}

// ---------- 三花猫 ----------
const CAT_PAL = {
  k: '#5a3d38',
  w: '#fff8ec',
  W: '#e6d8c6',
  o: '#f0a04b',
  O: '#cf7f33',
  b: '#4a4048',
  p: '#ff9aa0',
  e: '#3f5a34',
  c: '#5a3d38',
};
const CAT_ART = {
  sit: [
    '..k......k.....',
    '.kbk....kok....',
    '.kbpkkkkpok....',
    'kbbbbwwoooook..',
    'kbbbwwwwooook..',
    'kbbewwwwewook..',
    'kwbewwwwewwwk..',
    'kwpwwppwwwpwk..',
    '.kwwwwwwwwwk...',
    '..kWwwwwwwk....',
    '..koowwwwwwk...',
    '.koooowwwwwk...',
    '.kooobwwwwwwk..',
    'koobbbwwwwwwkkk',
    'kobbbwwkwwwwkbk',
    'kkwwwwkwwwwkbk.',
    '.kkkkkkkkkkkk..',
  ],
  walk1: [
    '..............k...k..',
    '.............kbk.kok.',
    '.kk..........kbpkpok.',
    'kbbk........kbbbwoook',
    'kobkkkkkkkkkkbbwwwook',
    '.kkwwwoooowwwbewwwewk',
    '..kwwoooooowwwwwppwk.',
    '..kwwwooobbbwwwwwkk..',
    '..kwwwwwbbbbbwwwk....',
    '..kWwwwwwbbwwwWwk....',
    '..kwwkWWWWWWkwwk.....',
    '.kwwk.kwk.kwwk.kwk...',
    '.kkk..kkk.kkk..kkk...',
  ],
  walk2: [
    '..............k...k..',
    '.............kbk.kok.',
    'kkk..........kbpkpok.',
    'kbbk........kbbbwoook',
    '.kokkkkkkkkkkbbwwwook',
    '.kkwwwoooowwwbewwwewk',
    '..kwwoooooowwwwwppwk.',
    '..kwwwooobbbwwwwwkk..',
    '..kwwwwwbbbbbwwwk....',
    '..kWwwwwwbbwwwWwk....',
    '...kwwkWWWWWkwwk.....',
    '...kwkkwk.kwkkwk.....',
    '...kkkkkk.kkkkkk.....',
  ],
  loaf: [
    '..k......k......',
    '.kbk....kok.....',
    '.kbpkkkkpok.....',
    'kbbbbwwoooookk..',
    'kbbbwwwwooookook',
    'kbbewwwwewookoOk',
    'kwbewwwwewwwkbOk',
    'kwpwwppwwwpwkbbk',
    '.kwwwwwwwwwkbbbk',
    'kwwWwwwwwWwwwbbk',
    'kwwwwwwwwwwwwwWk',
    '.kkkkkkkkkkkkkk.',
  ],
  // 被炉里只露出一个头和两只前爪
  peek: [
    '..k......k...',
    '.kbk....kok..',
    '.kbpkkkkpok..',
    'kbbbbwwooook.',
    'kbbbwwwwoook.',
    'kbbewwwwewok.',
    'kwbewwwwewwk.',
    'kwpwwppwwwpk.',
    '.kwwwwwwwwk..',
    '.kwwkkkkwwk..',
    '..kk....kk...',
  ],
  sleep: [
    '.....kkkkkkkk.....',
    '...kkwwooooookk...',
    '..kwwwooooooowwk..',
    '.kwwwbbooooowwwkk.',
    '.kwbbbbbwwwwkbkkok',
    'kwwbbbbbwwwkbbwook',
    'kwwwbbbwwwwkwwwwwk',
    'kWwwwwwwwwwkccwcck',
    '.kWWwwwwwwWWkwpwk.',
    '..kkkkkkkkkkkkkk..',
  ],
};
const catCache = new Map();
function catSprite(pose, flip, shut) {
  const id = pose + flip + shut;
  let c = catCache.get(id);
  if (!c) {
    c = sprite(CAT_ART[pose], shut ? { ...CAT_PAL, e: CAT_PAL.c } : CAT_PAL, flip);
    catCache.set(id, c);
  }
  return c;
}

// ---------- 气泡 ----------
const EMOTE = {
  heart: sprite(['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#ff5f7e', R: '#ffc2cc' }),
  note: sprite(['..nnnn', '..n..n', '..n..n', '.nn.nn', 'nnnnnn', '.n..n.'], { n: '#ffd98a' }),
  bang: sprite(['rr', 'rr', 'rr', 'rr', '..', 'rr'], { r: '#ffd23f' }),
  z: sprite(['zzzz', '..z.', '.z..', 'zzzz'], { z: '#bfe0ff' }),
  dots: sprite(['d.d.d', 'd.d.d'], { d: '#fff4e0' }),
};

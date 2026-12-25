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

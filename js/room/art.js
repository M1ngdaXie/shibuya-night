// 房间里的像素角色：Q 版小人、表情气泡。用字符画定义，换配色即换装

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

// ---------- 气泡 ----------
const EMOTE = {
  heart: sprite(['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#ff5f7e', R: '#ffc2cc' }),
  note: sprite(['..nnnn', '..n..n', '..n..n', '.nn.nn', 'nnnnnn', '.n..n.'], { n: '#ffd98a' }),
  bang: sprite(['rr', 'rr', 'rr', 'rr', '..', 'rr'], { r: '#ffd23f' }),
  z: sprite(['zzzz', '..z.', '.z..', 'zzzz'], { z: '#bfe0ff' }),
  dots: sprite(['d.d.d', 'd.d.d'], { d: '#fff4e0' }),
};

// 从便利店带回家的东西：零食堆在被炉上，扭蛋摆在窗台上
const ON_TABLE = [
  [33, 14],
  [5, 15],
  [27, 5],
  [12, 17],
  [21, 20],
  [34, 21],
  [11, 4],
];
function drawStash(g, i, ox, oy) {
  if (i.id !== 'table' || !bag.list.length) return;
  use(g, i.x - i.y + ox, ((i.x + i.y) >> 1) + oy);
  const list = bag.list.slice(-ON_TABLE.length);
  list
    .map((id, n) => [ON_TABLE[n], id])
    .sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1])
    .forEach(([[x, y], id]) => {
      if (id === 'oden') return cyl(x, y, 14, 5, 2.4, ['#fffaf0', '#d9402f', '#a82c24'], '#e8a85a');
      const [k, a, b, c] = GOODS[id];
      if (['bottle', 'can', 'carton'].includes(k)) {
        cyl(x, y, 14, k === 'can' ? 5 : 8, 1.5, [b, a, a], k === 'bottle' ? c : '#e8edf4');
      } else if (['cup', 'bowl', 'pudding', 'tin'].includes(k))
        cyl(
          x,
          y,
          14,
          k === 'tin' ? 2 : k === 'pudding' ? 3 : 5,
          2.3,
          ['#ffffff', a, b],
          k === 'tin' ? '#dfe6f0' : '#fffaf0',
        );
      else if (k === 'mag')
        (flat(x - 4, y - 5, x + 4, y + 5, 14, a),
          flat(x - 3, y - 4, x + 3, y - 2, 14, b),
          flat(x - 2, y, x + 2, y + 3, 14, c));
      else if (k === 'onigiri') {
        const [s, q] = at(x, y, 14);
        for (let n = 0; n < 6; n++)
          ((P.g.fillStyle = '#ffffff'), P.g.fillRect(s - 1 - (n >> 1), q - 6 + n, 2 + (n >> 1) * 2, 1));
        P.g.fillStyle = '#2a3438';
        P.g.fillRect(s - 1, q - 3, 3, 3);
      } else if (k === 'bagged') q3(x - 3, y - 2, 6, 4, 14, 6, a, a, b);
      else q3(x - 3, y - 2, 6, 5, 14, 3, a, b, c);
    });
}
// 坐到过海边，墙上就钉着那张车票
function drawTicket(g, ox, oy) {
  if (!bag.rides) return;
  use(g, ox, oy);
  onR(37, 63, 12, 7, '#f4c878');
  onR(37, 63, 12, 1, '#d9a050');
  onR(39, 66, 4, 1, '#8a5a30');
  onR(39, 64, 7, 1, '#8a5a30');
  onR(46, 66, 2, 2, '#e8823a');
  onR(43, 69, 1, 1, '#e8304a');
}
function drawFigs(g, ox, oy) {
  bag.figs.forEach((n, i) => {
    const y = WIN.y + 9 + i * 9.4,
      im = figSprite(n);
    // 窗台在 x=3、高 34 的地方。缩到一半大小
    g.drawImage(im, 0, 0, 16, 18, Math.round(3 - y + ox - 5), Math.round((3 + y) / 2 - WIN.z + 2 + oy - 11), 10, 11);
  });
}

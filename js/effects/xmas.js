// 圣诞：12 月 20 到 26 日自动下雪、挂彩灯、小花戴帽子。终端里输入 xmas 可以随时开关
const XMAS_KEY = 'tokyo-xmas';
let xmasSet = 'auto';
try {
  xmasSet = localStorage.getItem(XMAS_KEY) || 'auto';
} catch {}
const xmasDay = (() => {
  const d = new Date();
  return d.getMonth() === 11 && d.getDate() >= 20 && d.getDate() <= 26;
})();
const xmas = () => xmasSet === 'on' || (xmasSet !== 'off' && xmasDay);
function setXmas(v) {
  xmasSet = v;
  try {
    localStorage.setItem(XMAS_KEY, v);
  } catch {}
  itemCache.clear();
  setRain();
}
const FAIRY = ['#ff5a5f', '#ffd84f', '#5fe08a', '#5fb8ff', '#ff9ad0'];
// 雪花：慢慢飘，左右晃
function drawSnow(g, rain, v) {
  const n = 60 + rain * 900,
    t = st.t,
    { w, h } = v,
    { x: vx, y: vy } = v;
  g.fillStyle = '#ffffff';
  for (let i = 0; i < n; i++) {
    const near = hash(i, 5) > 0.72,
      sp = near ? 34 : 17 + hash(i, 6) * 9,
      x = mod(hash(i, 1) * 1400 + Math.sin(t * 0.7 + i) * 9 - t * rain * 16 - vx, 1400),
      y = mod(hash(i, 2) * 1100 + t * sp - vy, 1100);
    if (x > w || y > h) continue;
    g.globalAlpha = near ? 0.9 : 0.55;
    g.fillRect(x | 0, y | 0, near ? 2 : 1, near ? 2 : 1);
  }
  g.globalAlpha = 1;
}
// 圣诞帽，盖在猫头上
const HAT = sprite(['......ww.', '....rrww.', '...rrrr..', '..rrrrR..', '.rrrrrRR.', 'wwwwwwwww', '.wwwwwww.'], {
  r: '#e8303f',
  R: '#b8202f',
  w: '#ffffff',
});
// im.hat 是两只耳朵中间的位置；k 是放大几倍
function drawCatHat(g, im, left, top, k = 1) {
  if (!xmas() || !im.hat) return;
  const [x, y] = im.hat;
  g.drawImage(HAT, Math.round(left + (x - 4) * k), Math.round(top + (y - 5) * k), HAT.width * k, HAT.height * k);
}

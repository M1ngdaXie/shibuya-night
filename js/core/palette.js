// 公用配色

// 静态城市：地面、建筑、倒影和光晕。全部在启动时画好，之后每帧只贴图。
// t 顶面和亮边，l 左墙，r 右墙，e 高光线，d 缝隙和阴影
const PAL = [
  { t: '#4a4386', l: '#343068', r: '#25204f', e: '#6a62a8', d: '#1d1840' },
  { t: '#42508e', l: '#2f3b74', r: '#202956', e: '#6276b4', d: '#182046' },
  { t: '#5a4180', l: '#452f66', r: '#30204e', e: '#8462a4', d: '#24163e' },
  { t: '#3c5c7e', l: '#294764', r: '#1c314a', e: '#5e88a4', d: '#14253c' },
  { t: '#6c4060', l: '#56324e', r: '#3d213a', e: '#965c7e', d: '#2c162e' },
  { t: '#5c5272', l: '#463e5c', r: '#332c48', e: '#84789c', d: '#261f3a' },
];

const WARM = ['#ffd58a', '#ffbf6b', '#ffe7b0', '#f29e5c'],
  COOL = ['#a8e4ff', '#7cc4f0', '#d7f3ff'];

const NEON = ['#ff4f9a', '#3fe0ff', '#ffd23f', '#a46bff', '#ff6b4a', '#4dffb8'];

// 彩色轮廓：取旁边像素的颜色压暗、偏紫，比统一的黑线柔和
const AROUND = [
  [0, -1],
  [1, 0],
  [-1, 0],
  [0, 1],
];
function tintData(s, w, h, k) {
  const o = new Uint8ClampedArray(s);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (s[i + 3] > 120) continue;
      let best = -1,
        low = 999;
      for (const [dx, dy] of AROUND) {
        const X = x + dx,
          Y = y + dy,
          n = (Y * w + X) * 4;
        if (X < 0 || Y < 0 || X >= w || Y >= h || s[n + 3] <= 200) continue;
        const l = s[n] + s[n + 1] + s[n + 2];
        if (l < low) ((low = l), (best = n));
      }
      if (best < 0) continue;
      o[i] = s[best] * k + 42 * (1 - k);
      o[i + 1] = s[best + 1] * k * 0.85 + 18 * (1 - k);
      o[i + 2] = s[best + 2] * k + 52 * (1 - k);
      o[i + 3] = 255;
    }
  s.set(o);
}
function tintLine(g, k = 0.34) {
  const { width: w, height: h } = g.canvas,
    im = g.getImageData(0, 0, w, h);
  tintData(im.data, w, h, k);
  g.putImageData(im, 0, 0);
}

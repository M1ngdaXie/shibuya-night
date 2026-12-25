// 公用配色

// 静态城市：地面、建筑、倒影和光晕。全部在启动时画好，之后每帧只贴图。
const PAL = [
  { t: '#413a75', l: '#2e2959', r: '#221d47' },
  { t: '#3a4478', l: '#28315c', r: '#1c2348' },
  { t: '#4d3a70', l: '#3a2958', r: '#291c44' },
  { t: '#35506f', l: '#243a58', r: '#192943' },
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

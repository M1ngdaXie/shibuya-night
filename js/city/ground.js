// 路口地面：斑马线、标线、人行道、积水

function zebra(x, y) {
  const ax = Math.abs(x),
    ay = Math.abs(y);
  if (ax < R && ay > R && ay < R + 24) return mod(x, 10) < 5;
  if (ay < R && ax > R && ax < R + 24) return mod(y, 10) < 5;
  if (ax < R && ay < R) {
    if (Math.abs(x - y) < 19 && mod(x + y, 16) < 8) return true;
    if (Math.abs(x + y) < 19 && mod(x - y, 16) < 8) return true;
  }
  return false;
}

function paintGround() {
  const im = layer.ground.createImageData(WW, WH),
    mk = layer.mask.createImageData(WW, WH);
  for (let py = 0, k = 0; py < WH; py++)
    for (let px = 0; px < WW; px++, k += 4) {
      const s = px - CX,
        q = (py - CY) * 2,
        x = (q + s) / 2,
        y = (q - s) / 2,
        ax = Math.abs(x),
        ay = Math.abs(y);
      const h = hash(px, py),
        pud = noise(px / 26, py / 13) * 0.7 + noise(px / 9, py / 5) * 0.3;
      let c, m;
      if (ax < R || ay < R) {
        // 马路
        const n = noise(px / 30, py / 15) * 9 + (h > 0.93 ? 7 : h < 0.06 ? -5 : 0);
        c = [33 + n, 32 + n, 56 + n];
        m = 0.5 + pud * 0.75;
        const inBox = ax < R + 24 && ay < R + 24;
        if (zebra(x, y)) {
          const w = h < 0.07 ? 120 : 186 + n;
          c = [w, w - 4, w + 28];
          m *= 0.55;
        } else if (!inBox) {
          const along = ax < R ? y : x,
            off = ax < R ? x : y,
            al = Math.abs(along);
          if (Math.abs(off) < 1.6 && Math.abs(off) > 0.4) c = [196, 150, 70];
          else if (Math.abs(Math.abs(off) - 42) < 0.8 && mod(along, 24) < 12) c = [140, 138, 170];
          // 停止线只画在来车一侧（靠左行驶）
          const inbound = ax < R ? (y < 0 ? x > 0 : x < 0) : x < 0 ? y < 0 : y > 0;
          if (al > R + 29 && al < R + 33 && inbound) c = [190, 188, 214];
        }
      } else {
        // 人行道与广场
        const e = Math.min(ax, ay) - R;
        const tile = (Math.floor(x / 6) + Math.floor(y / 6)) & 1,
          n = (tile ? 5 : 0) + (h > 0.95 ? 8 : 0);
        c = [66 + n, 60 + n, 94 + n];
        m = 0.3 + pud * 0.5;
        if (e < 2) c = [118, 112, 150];
        else if (e > 6 && e < 9 && ax < 240 && ay < 240) c = [150, 118, 62]; // 盲道
      }
      im.data[k] = c[0];
      im.data[k + 1] = c[1];
      im.data[k + 2] = c[2];
      im.data[k + 3] = 255;
      mk.data[k + 3] = clamp(m, 0, 1) * 255;
    }
  layer.ground.putImageData(im, 0, 0);
  layer.mask.putImageData(mk, 0, 0);
}

// 警车追逐的画面：警灯、路障、引导箭头、被捕进度

const siren = (t, k = 0) => (t * 3.4 + k) % 1 < 0.5;

const copG = mkGlow(110, 70, '#ff2038'),
  copW = mkGlow(60, 36, '#ff5a6a');

function copGlow(g, x, y, k, ox, oy) {
  const s = Math.round(x - y) + ox,
    q = Math.round((x + y) / 2) + oy;
  g.globalAlpha = siren(st.t, k) ? 0.85 : 0.3;
  g.drawImage(copG, s - 55, q - 38);
  g.drawImage(copW, s - 30, q - 30);
  g.globalAlpha = 1;
}

// 路障：横停的警车、三角锥，以及标出缺口的绿色箭头
function addRoadblock() {
  const { g, ox, oy, mid } = scene,
    b = heat.block;
  if (!b) return;
  const th = headAt(b.t);
  LANES.forEach((l, i) => {
    if (b.gap.includes(i)) return;
    const [x, y] = pos(b.t + (b.hit ? 26 + i * 9 : 0), l);
    mid.push({
      d: x + y,
      f() {
        drawCarAt(
          g,
          'police',
          COP,
          siren(st.t, i * 0.3),
          x,
          y,
          th + Math.PI / 2 + (b.hit ? i * 0.8 - 0.9 : i & 1 ? 0.16 : -0.12),
          ox,
          oy,
        );
      },
    });
    for (const k of [-9, 0, 9]) {
      const [a, c] = pos(b.t - 42, l + k);
      mid.push({
        d: a + c,
        f() {
          if (b.hit) return;
          const s = Math.round(a - c) + ox,
            q = Math.round((a + c) / 2) + oy;
          g.fillStyle = '#ff6a2a';
          g.fillRect(s - 2, q - 1, 5, 2);
          g.fillRect(s - 1, q - 5, 3, 4);
          g.fillStyle = '#fff';
          g.fillRect(s - 1, q - 4, 3, 1);
          g.fillStyle = '#ff6a2a';
          g.fillRect(s, q - 7, 1, 2);
        },
      });
    }
  });
}

// 地面上的绿色引导箭头
function gapArrows(g) {
  const b = heat.block;
  if (!b || b.done) return;
  const mid = b.gap.reduce((a, i) => a + LANES[i], 0) / b.gap.length;
  g.fillStyle = '#4dffb8';
  for (let n = 0; n < 15; n++) {
    const t = b.t + 20 - n * 44;
    if (t < hw.t + 20) continue;
    g.globalAlpha = 0.35 + 0.6 * ((st.t * 3 + n * 0.22) % 1 < 0.4);
    for (let k = -9; k <= 9; k++)
      for (let j = 0; j < 9; j += 1.5) {
        const [s, q] = roadPoint(t - Math.abs(k) * 1.6 - j, mid + k);
        g.fillRect(s, q, 2, 2);
      }
  }
  g.globalAlpha = 1;
}

// 被捕进度条、画面边缘的警灯
function copOver(g, ox, oy) {
  const h = heat;
  if (!h.on || game.state === 'over') return;
  const live = h.cops.filter((c) => !c.dead),
    near = live.length ? Math.min(...live.map((c) => Math.abs(c.t - hw.t))) : 999;
  if (near < 260) {
    const k = (1 - near / 260) * (siren(st.t) ? 0.55 : 0.2),
      w = view.w,
      H = view.h;
    g.fillStyle = '#ff2038';
    for (let i = 0; i < 10; i++) {
      g.globalAlpha = k * (1 - i / 10) * 0.6;
      g.fillRect(i * 2, 0, 2, H);
      g.fillRect(0, H - i * 2 - 2, w, 2);
    }
    g.globalAlpha = 1;
  }
  if (h.bust > 0.02) {
    const s = Math.round(game.x - game.y) + ox,
      y = Math.round((game.x + game.y) / 2) + oy + 14;
    g.fillStyle = '#120c26';
    g.fillRect(s - 21, y - 1, 42, 6);
    g.fillStyle = siren(st.t) ? '#ff2038' : '#ff7a8a';
    g.fillRect(s - 20, y, 40 * h.bust, 4);
  }
}

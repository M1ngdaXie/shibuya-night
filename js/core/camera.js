// 画布、镜头与缩放

const cv = $('c'),
  G = cv.getContext('2d');

const wetC = canvas(1, 1),
  mirC = canvas(1, 1); // 倒影临时画布

const view = { x: 0, y: 0, w: 1, h: 1 }; // 可见区域（场景像素）

const cam = { x: CX, y: CY - 78, k: 3, vx: 0, vy: 0 }; // k：一个像素画点占几个屏幕像素

const st = { rain: 0.5, target: 0.5, wet: 0.6, t: 0 };

let dpr = 1,
  minK = 1;

function resize(first) {
  dpr = window.devicePixelRatio || 1;
  const W = innerWidth * dpr,
    H = innerHeight * dpr;
  const far = game.map === 'hw'; // 高速上看得更远
  const inRoom = game.map === 'room';
  minK = Math.max(1, Math.ceil(far ? Math.max(W / (WW - 2), H / (WH * 2 - 2)) : Math.max(W / (WW - 2), H / (WH - 2))));
  if (inRoom) minK = Math.max(1, Math.ceil(Math.max(W / (TOWN.w - 8), H / (TOWN.h - 8))));
  const fit = Math.min(W / 352, H / 285);
  if (first && inRoom && room.at === 'park') cam.k = Math.max(1, Math.round(room.wide ? Math.min(W / 640, H / 480) : park.run ? Math.min(W / 400, H / 300) : Math.min(W / 330, H / 260)));
  else if (first && inRoom)
    cam.k = Math.max(1, Math.round(room.wide ? fit - 0.2 : Math.max(fit * 1.3, Math.min(W / 230, H / 230))));
  else if (first) cam.k = Math.round(far ? Math.min(H / 400, W / 430) : Math.min(H / 400, W / 300));
  cam.k = clamp(cam.k, minK, Math.max(minK + 5, 8));
  view.w = Math.ceil(W / cam.k) + 1;
  view.h = Math.ceil(H / cam.k) + 1;
  for (const c of [cv, wetC.canvas, mirC.canvas, lightC.canvas]) {
    c.width = view.w;
    c.height = view.h;
  }
  G.imageSmoothingEnabled = mirC.imageSmoothingEnabled = wetC.imageSmoothingEnabled = false;
  cv.style.width = (view.w * cam.k) / dpr + 'px';
  cv.style.height = (view.h * cam.k) / dpr + 'px';
}

function place() {
  if (game.map === 'room' && room.at === 'park') ((cam.x = clamp(cam.x, -300, 400)), (cam.y = clamp(cam.y, -110, 370)));
  else if (game.map === 'room') ((cam.x = clamp(cam.x, -170, 190)), (cam.y = clamp(cam.y, -90, 170)));
  else if (game.map !== 'hw')
    ((cam.x = clamp(cam.x, view.w / 2, WW - view.w / 2)), (cam.y = clamp(cam.y, view.h / 2, WH - view.h / 2)));
  const free = game.map !== 'city',
    fx = free ? cam.x - view.w / 2 : clamp(cam.x - view.w / 2, 0, WW - view.w),
    fy = free ? cam.y - view.h / 2 : clamp(cam.y - view.h / 2, 0, WH - view.h);
  view.x = Math.floor(fx);
  view.y = Math.floor(fy);
  // 不足一个像素的部分用位移补上，拖动才顺滑
  cv.style.transform = `translate(${-Math.round((fx - view.x) * cam.k) / dpr}px,${-Math.round((fy - view.y) * cam.k) / dpr}px)`;
}

function zoom(d, px = innerWidth / 2, py = innerHeight / 2) {
  const k = clamp(cam.k + d, minK, Math.max(minK + 5, 8));
  if (k === cam.k) return;
  const ox = (px - innerWidth / 2) * dpr,
    oy = (py - innerHeight / 2) * dpr;
  cam.x += ox / cam.k - ox / k;
  cam.y += oy / cam.k - oy / k;
  cam.k = k;
  resize();
}

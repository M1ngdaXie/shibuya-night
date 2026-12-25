// 主循环与启动

const PLACE_RENDER = { home: renderRoom, lift: renderLift, base: renderBase, shop: renderShop, tram() {} };
const render = () => (game.map === 'hw' ? renderHw() : game.map === 'room' ? PLACE_RENDER[room.at]() : renderCity());

function step(dt) {
  st.t += dt;
  st.rain += (st.target - st.rain) * Math.min(1, dt * 2.2);
  if (st.rain < 0.004) st.rain = 0;
  const w = Math.min(1, st.rain * 2.2);
  st.wet += clamp(w - st.wet, -dt / 14, dt / 4); // 湿得快，干得慢
  stepCity(dt);
  if (game.map === 'room') {
    stepRoom(dt);
    stepRain(dt, st.rain, view);
    return;
  }
  if (game.map !== 'hw') {
    stepSignal(dt);
    stepCars(dt, st.wet);
    stepPeople(dt, st.rain);
  }
  stepGame(dt, st.wet);
  stepDrift(dt, st.wet);
  stepRain(dt, st.rain, view);
}

// 街景里拖动后的惯性，以及方向键平移
function driftCamera(dt) {
  if (room.on) followRoom(dt);
  if (!ptr.size) {
    cam.x += cam.vx * dt;
    cam.y += cam.vy * dt;
    const f = Math.exp(-dt * 5);
    cam.vx *= f;
    cam.vy *= f;
  }
  const s = 220 * dt;
  if (keys.has('ArrowLeft')) cam.x -= s;
  if (keys.has('ArrowRight')) cam.x += s;
  if (keys.has('ArrowUp')) cam.y -= s;
  if (keys.has('ArrowDown')) cam.y += s;
}

function updateButtons(walking) {
  const soon = sig.phase === 'walk' || (sig.phase === 'clear' && sig.next === 'walk'),
    go = walking ? '通行中' : soon ? '马上…' : '放行',
    dr = drift.on && !rush.on ? '漂移中' : drift.want ? '来了…' : '漂移';
  if ($('go').textContent !== go) $('go').textContent = go;
  if ($('dr').textContent !== dr) $('dr').textContent = dr;
  $('go').disabled = go !== '放行';
  $('dr').disabled = !!drift.want || drift.on || sig.phase === 'drift';
  $('mob').disabled = rush.on || drift.on || sig.phase === 'drift';
}

let last = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (rushCam(dt));
  else if (!game.on) driftCamera(dt);
  else if (game.map === 'city') followCam(dt);
  step(dt * rush.rate);
  if (game.map === 'hw') camHw(dt);
  place();
  if (os.open) stepOS(dt);
  else render();
  hud();
  const walking = sig.phase === 'walk' && sig.t > 0;
  sound.update(st.rain, walking && sig.t < 9 && game.map === 'city');
  updateButtons(walking);
  showSound();
  showLevel();
  requestAnimationFrame(frame);
}

buildCity();

initGame();

initRoom();

initOS();

initBase();

initShop();

for (const c of COUPES)
  for (let i = 0; i < ANG; i += 12) for (const b of [true, false]) carSprite('coupe', c, b, (i / ANG) * Math.PI * 2);

resize(true);

setRain();

// 打开网页就在家里
enterRoom();

requestAnimationFrame(frame);

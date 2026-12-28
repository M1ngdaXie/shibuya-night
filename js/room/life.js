// 小人和猫：寻路、走动、坐下、跳上跳下，还有猫自己的主意
const CELL = 4,
  AREA = { w: ROOM.w, d: ROOM.d }; // 现在这个地方有多大
let GW = Math.floor(ROOM.w / CELL),
  GD = Math.floor(ROOM.d / CELL);
function setArea(w, d) {
  Object.assign(AREA, { w, d });
  GW = Math.floor(w / CELL);
  GD = Math.floor(d / CELL);
}
const room = {
  on: false,
  items: [],
  state: {},
  edit: false,
  drag: null,
  order: [],
  emotes: [],
  outfit: 0,
  t: 0,
  puffT: 0,
};
const me = { x: 90, y: 132, z: 0, dir: 1, path: [], act: null, seat: null, then: null, step: 0, busy: 0, blink: 0 };
const cat = {
  x: 126,
  y: 126,
  z: 0,
  dir: 0,
  path: [],
  pose: 'sit',
  on: null,
  then: null,
  wait: 2,
  step: 0,
  jump: null,
  pets: 0,
  petT: 0,
  shut: 0,
};

const item = (id) => room.items.find((i) => i.id === id);
const free = (cx, cy, grid) => cx >= 0 && cy >= 0 && cx < GW && cy < GD && !grid[cy * GW + cx];
function makeGrid(pad) {
  const g = new Uint8Array(GW * GD);
  for (const i of room.items) {
    if (i.id === 'shelf' && secret.k > 0) continue;
    const p = i.def.soft ? -4 : pad;
    if (i.def.soft && i.id !== 'futon') continue;
    // 只扫这件东西附近的格子
    const X0 = Math.max(0, Math.floor((i.x - p) / CELL)),
      X1 = Math.min(GW - 1, Math.ceil((i.x + i.def.w + p) / CELL)),
      Y0 = Math.max(0, Math.floor((i.y - p) / CELL)),
      Y1 = Math.min(GD - 1, Math.ceil((i.y + i.def.d + p) / CELL));
    for (let cy = Y0; cy <= Y1; cy++)
      for (let cx = X0; cx <= X1; cx++) {
        const x = (cx + 0.5) * CELL,
          y = (cy + 0.5) * CELL;
        if (x > i.x - p && x < i.x + i.def.w + p && y > i.y - p && y < i.y + i.def.d + p) g[cy * GW + cx] = 1;
      }
  }
  if (room.at === 'park') parkGrid(g);
  for (let cx = 0; cx < GW; cx++) g[cx] = 1;
  for (let cy = 0; cy < GD; cy++) g[cy * GW] = 1;
  return g;
}
function nearestFree(x, y, grid) {
  let best = null,
    bd = 1e9;
  for (let cy = 0; cy < GD; cy++)
    for (let cx = 0; cx < GW; cx++) {
      if (!free(cx, cy, grid)) continue;
      const d = Math.hypot((cx + 0.5) * CELL - x, (cy + 0.5) * CELL - y);
      if (d < bd) ((bd = d), (best = [cx, cy]));
    }
  return best;
}
// 广度优先寻路，8 个方向；到不了就走到最近的地方
function findPath(x0, y0, x1, y1, pad) {
  const grid = makeGrid(pad),
    a = nearestFree(x0, y0, grid);
  if (!a) return [];
  const from = new Int32Array(GW * GD).fill(-1),
    id = (c) => c[1] * GW + c[0],
    list = [a];
  from[id(a)] = id(a);
  let best = a,
    bd = 1e9;
  for (let k = 0; k < list.length; k++) {
    const [cx, cy] = list[k],
      d = Math.hypot((cx + 0.5) * CELL - x1, (cy + 0.5) * CELL - y1);
    if (d < bd) ((bd = d), (best = list[k]));
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const n = [cx + dx, cy + dy];
      if (!free(n[0], n[1], grid) || from[id(n)] >= 0) continue;
      if (dx && dy && (!free(cx + dx, cy, grid) || !free(cx, cy + dy, grid))) continue;
      from[id(n)] = id(list[k]);
      list.push(n);
    }
  }
  const path = [];
  for (let c = id(best); c !== id(a); c = from[c])
    path.unshift([((c % GW) + 0.5) * CELL, (Math.floor(c / GW) + 0.5) * CELL]);
  if (!path.length) path.push([(a[0] + 0.5) * CELL, (a[1] + 0.5) * CELL]);
  // 拉直：能直走就不拐弯
  const clear = (p, r) => {
    const n = Math.ceil(Math.hypot(r[0] - p[0], r[1] - p[1]) / 2);
    for (let i = 0; i <= n; i++)
      if (
        !free(
          Math.floor((p[0] + ((r[0] - p[0]) * i) / n) / CELL),
          Math.floor((p[1] + ((r[1] - p[1]) * i) / n) / CELL),
          grid,
        )
      )
        return false;
    return true;
  };
  const out = [];
  let p = [x0, y0],
    i = 0;
  while (i < path.length) {
    let j = path.length - 1;
    while (j > i && !clear(p, path[j])) j--;
    out.push(path[j]);
    p = path[j];
    i = j + 1;
  }
  return out;
}
function walk(o, v, dt) {
  const p = o.path[0];
  if (!p) return true;
  const dx = p[0] - o.x,
    dy = p[1] - o.y,
    d = Math.hypot(dx, dy);
  if (d <= v * dt) {
    [o.x, o.y] = p;
    o.path.shift();
  } else {
    o.x += (dx / d) * v * dt;
    o.y += (dy / d) * v * dt;
    if (d > 1.5) o.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3;
  }
  o.step += dt * v * 0.16;
  return !o.path.length;
}
function emote(k, who, n = 1) {
  if (room.quiet) return;
  for (let i = 0; i < n; i++) room.emotes.push({ k, who, t: -i * 0.22, dx: rnd(-6, 6) });
}

// ---------- 小人 ----------
function standUp() {
  if (me.seat) {
    if (me.seat.id === 'futon') room.state.sleep = false;
    const s = me.seat,
      c = nearestFree(s.x + s.def.w / 2, s.y + s.def.d + 5, makeGrid(3));
    me.seat = null;
    if (c) [me.x, me.y] = [(c[0] + 0.5) * CELL, (c[1] + 0.5) * CELL];
    me.z = 0;
  }
  if (me.act === 'pc' && cat.on?.id !== 'desk') room.state.pc = false;
  if (me.act === 'tea') room.state.tea = false;
  me.act = null;
  me.busy = 0;
}
function goTo(x, y, then) {
  standUp();
  me.path = findPath(me.x, me.y, x, y, 3);
  me.then = then;
}
function sit(i, act, dir) {
  me.seat = i;
  me.x = i.x + i.def.w / 2;
  me.y = i.y + i.def.d / 2;
  me.z = i.def.top;
  me.dir = dir;
  me.act = act;
  me.busy = 0;
}
const besides = (i) => {
  const s = i.def.stand || [i.def.w / 2, i.def.d + 6, 3];
  return [i.x + s[0], i.y + s[1], s[2]];
};
function useItem(i) {
  const s = room.state,
    [x, y, dir] = besides(i),
    then = (fn) => goTo(x, y, () => ((me.dir = dir), fn()));
  if (i.def.tap) return i.def.tap(i, then);
  const id = i.def.use && item(i.def.use) ? i.def.use : i.id;
  if (i.id === 'desk' || i.id === 'chair') {
    const c = item('chair');
    goTo(c.x + c.def.w / 2, c.y + c.def.d + 5, () => {
      sit(c, 'pc', 3);
      s.pc = true;
      bootOS();
    });
  } else if (i.id === 'table' || id === 'zabu') {
    const z = item('zabu');
    goTo(z.x + z.def.w / 2, z.y + z.def.d + 4, () => {
      sit(z, 'tea', 3);
      s.tea = true;
      const snack = takeFromBag(edible);
      note(snack ? `窝进被炉，拆开从便利店带回来的${goodName(snack)}` : '窝进被炉，泡了杯热茶，剥个橘子');
      if (Math.random() < 0.6) catGo('zabu2');
    });
  } else if (i.id === 'zabu2')
    goTo(i.x + 9, i.y + 20, () => {
      sit(i, 'read', 0);
      note('窝在坐垫上看漫画');
    });
  else if (i.id === 'futon')
    goTo(i.x - 4, i.y + 20, () => {
      if (cat.on === i) note('你躺下了，小花不肯让位');
      else note('钻进被窝……再躺五分钟');
      sit(i, 'sleep', 1);
      me.x = i.x + 21;
      me.y = i.y + 12;
      s.sleep = true;
      if (cat.on !== i && Math.random() < 0.8) setTimeout(() => room.on && me.act === 'sleep' && catGo('futon'), 3500);
    });
  else if (i.id === 'lamp')
    then(() => {
      s.lamp = !s.lamp;
      click();
      note(s.lamp ? '纸灯亮了，屋里暖起来' : '关了灯，窗外的霓虹映进来');
    });
  else if (i.id === 'tv')
    then(() => {
      s.tv = !s.tv;
      click();
      note(s.tv ? '老电视吱的一声亮了' : '电视关了');
    });
  else if (i.id === 'record')
    then(() => {
      s.music = !s.music;
      click();
      if (s.music && !soundLive()) $('snd').onclick();
      note(s.music ? '放上一张旧唱片' : '唱针抬起来，只剩雨声');
      if (s.music) emote('note', me, 2);
    });
  else if (i.id === 'bowl')
    then(() => {
      s.food = 1;
      const can = takeFromBag((k) => ['tuna', 'chicken', 'churu'].includes(k));
      note(can ? `打开${goodName(can)}！小花从房间那头冲了过来` : '倒了猫粮。小花听见了');
      if (can) emote('heart', cat, 3);
      sound.mew();
      emote('bang', cat);
      catGo('bowl');
    });
  else if (i.id === 'fridge')
    then(openCat);
  else if (i.id === 'shelf') useShelf();
  else if (i.id === 'plant') then(() => note('给龟背竹浇了水，又长新叶了'));
  else if (i.id === 'box')
    then(() => (cat.on === i ? note('小花：这是我的箱子') : (note('快递箱舍不得扔，小花喜欢'), catGo('box'))));
  else if (i.id === 'stove')
    then(() => (note(pick(['煤油炉暖烘烘的，水快开了', '把手伸过去烤一会儿'])), Math.random() < 0.7 && catGo('zabu')));
  else if (i.id === 'guitar')
    then(() => {
      note('随手拨了两下弦');
      emote('note', me, 3);
      sound.strum?.();
    });
  else if (i.id === 'kitchen')
    then(() => note(pick(['锅里煮着乌冬，咕嘟咕嘟', '碗先泡着，等会儿洗', '下雨天适合喝热汤'])));
  else if (i.id === 'tower')
    then(() => (cat.on === i ? note('小花在最高处巡视领地') : (note('拍了拍猫爬架'), catGo('tower'))));
  else if (i.id === 'pi')
    then(() => {
      const next = { breath: 'rainbow', rainbow: 'blink', blink: 'off', off: 'breath' };
      pi.mode = next[pi.mode] || 'breath';
      click();
      note(
        {
          breath: `树莓派，${piTemp().toFixed(1)}°C，呼吸灯`,
          rainbow: '树莓派切到彩虹灯',
          blink: '灯开始一闪一闪',
          off: 'LED 关了。电脑终端里也能控制它',
        }[pi.mode],
      );
    });
  else if (i.id === 'basket') then(() => note(pick(['明天一定洗', '这件还能再穿一天'])));
  else if (i.id.startsWith('books')) then(() => note('说好这周看完的'));
}
function stepMe(dt) {
  me.blink = (me.blink + dt) % 3.7;
  if (me.path.length) {
    if (walk(me, 44, dt) && me.then) {
      const f = me.then;
      me.then = null;
      f();
    }
    return;
  }
  if (me.then) {
    const f = me.then;
    me.then = null;
    f();
  }
  if (!me.act) return;
  me.busy += dt;
  if (me.act === 'pc' && me.busy > 7 && cat.on?.id !== 'desk' && !cat.then && Math.random() < dt * 0.25) {
    catGo('desk');
  }
  if (me.act === 'sleep' && me.busy % 2.4 < dt) emote('z', me);
}

// ---------- 猫 ----------
const HOME_LIKES = ['zabu', 'zabu2', 'futon', 'box', 'desk', 'tv', 'table', 'tower'];
// 小花在哪，就惦记哪里的地方
const catLikes = () => (cat.at === 'base' ? HIDE_LIKES : cat.at === 'shop' ? SHOP_LIKES : cat.at === 'park' ? (park.lv === 'top' ? TOP_LIKES : PARK_LIKES) : HOME_LIKES);
function catGo(id) {
  const i = item(id);
  if (!i || cat.jump) return;
  if (id !== 'bowl' && me.seat === i && id !== 'futon') return;
  leaveSpot();
  const [x, y] = [i.x + i.def.w / 2, i.y + i.def.d / 2];
  cat.path = findPath(cat.x, cat.y, x, y, 1);
  cat.pose = 'walk';
  cat.then = () => {
    if (id === 'bowl') {
      cat.pose = 'loaf';
      cat.act = 'eat';
      cat.wait = 5;
      cat.dir = 2;
      return;
    }
    if (id === 'table' && Math.random() < 0.65) {
      // 不上桌，钻进被炉里
      cat.on = i;
      Object.assign(cat, { pose: 'peek', x: i.x + 34, y: i.y + 37, z: 0, dir: 0, wait: rnd(14, 26) });
      note('小花钻进被炉，只露出一个头');
      return;
    }
    const [sx, sy, sz] = i.def.spots.cat;
    hop(i.x + sx, i.y + sy, sz, i);
  };
}
function hop(x, y, z, on) {
  cat.jump = { x0: cat.x, y0: cat.y, z0: cat.z, x, y, z, t: 0, on, h: Math.max(6, Math.abs(z - cat.z) * 0.45) };
  cat.dir = Math.abs(x - cat.x) > Math.abs(y - cat.y) ? (x > cat.x ? 0 : 2) : y > cat.y ? 1 : 3;
  cat.pose = 'walk';
}
function leaveSpot() {
  cat.act = null;
  // 从货梯里出来先走到门口
  if (cat.y < 2) cat.y = 6;
  if (!cat.on) return;
  const c = nearestFree(cat.x, cat.y + 6, makeGrid(1));
  cat.on = null;
  cat.z = 0;
  if (c) [cat.x, cat.y] = [(c[0] + 0.5) * CELL, (c[1] + 0.5) * CELL];
}
function landed(i) {
  cat.on = i;
  cat.wait = rnd(9, 20);
  if (i.id === 'desk') {
    cat.pose = 'loaf';
    room.state.pc = true;
    room.state.typed = '';
    note(me.act === 'pc' ? '小花踩上了键盘：fjjjjjk;;;' : '小花占领了键盘');
    if (me.act === 'pc') emote('dots', me);
  } else if (i.id === 'box') {
    cat.pose = 'sit';
    note('小花钻进箱子，很满意');
  } else {
    cat.pose = pick(['sleep', 'sleep', 'loaf', 'lie']);
    if (i.id === 'futon' && me.act === 'sleep') {
      cat.pose = 'sleep';
      note('小花在你脚边团成一团');
    } else if (i.id === 'tv') note('老电视顶上最暖和');
    else if (i.def.raw) note(pick(['小花跳上引擎盖，还是热的，满意', '车主看了看小花，决定今晚不走了']));
  }
}
// 盯着书架，用爪子扒那条缝。这时候摸摸它，它就会替你按到机关
function catScratch() {
  const i = item('shelf');
  leaveSpot();
  cat.path = findPath(cat.x, cat.y, i.x + 12, i.y + 19, 1);
  cat.pose = 'walk';
  cat.then = () => {
    cat.pose = 'sit';
    cat.act = 'scratch';
    cat.dir = 0;
    cat.wait = 16;
    emote('dots', cat);
    note('小花盯着书架，伸爪子去扒后面那条缝');
    clack(0.1, 0.2);
    clack(0.35, 0.2);
  };
}
function petCat() {
  if (cat.act === 'scratch') {
    cat.act = null;
    note('小花的爪子按到了什么……');
    return openSecret('cat');
  }
  cat.pets++;
  cat.petT = 2.5;
  cat.shut = 1.2;
  sound.meow?.(cat.pets);
  if (cat.pets > 5) {
    cat.pets = 0;
    emote('bang', cat);
    note('摸够了。小花走开了');
    catGo(pick(catLikes().filter((k) => item(k) !== cat.on)));
    return;
  }
  emote('heart', cat, cat.pets > 2 ? 3 : 1);
  if (cat.pets === 1) note(myCoat.smudge && Math.random() < 0.4 ? pick(['帮小花擦了擦鼻子。擦不掉，是长的', '小花嘴边沾着东西……哦，那是毛', '“又偷吃了？”小花：没有，天生的']) : '小花眯起眼睛，呼噜呼噜');
  if (cat.on) cat.wait = Math.max(cat.wait, 5);
}
function stepCat(dt) {
  cat.shut = Math.max(0, cat.shut - dt);
  if ((cat.petT -= dt) < -4) cat.pets = 0;
  if (cat.jump) {
    const j = cat.jump;
    j.t = Math.min(1, j.t + dt * 2.6);
    cat.x = j.x0 + (j.x - j.x0) * j.t;
    cat.y = j.y0 + (j.y - j.y0) * j.t;
    cat.z = j.z0 + (j.z - j.z0) * j.t + Math.sin(j.t * Math.PI) * j.h;
    if (j.t === 1) {
      cat.jump = null;
      cat.z = j.z;
      landed(j.on);
    }
    return;
  }
  if (cat.path.length || cat.then) {
    if (walk(cat, 36, dt) && cat.then) {
      const f = cat.then;
      cat.then = null;
      f();
    }
    return;
  }
  if (cat.pose.startsWith('walk')) {
    cat.pose = 'sit';
    // 坐下来多半会转过身，把脸露出来
    if (cat.dir > 1 && Math.random() < 0.75) cat.dir = 3 - cat.dir;
  }
  if (cat.act === 'scratch' && room.t % 1.7 < dt) emote('dots', cat);
  if (cat.act === 'eat' && cat.wait < 0.3 && room.state.food) {
    room.state.food = 0;
    emote('heart', cat, 2);
  }
  if (cat.pose === 'sleep' && room.t % 2.6 < dt) emote('z', cat);
  if ((cat.wait -= dt) > 0) return;
  // 睡醒先伸个懒腰
  if (cat.pose === 'sleep' && cat.on?.id !== 'desk') {
    Object.assign(cat, { pose: 'stretch', wait: 1.5 });
    return;
  }
  const r = Math.random();
  // 小花知道书架后面有东西
  if (cat.at === 'home' && !secret.open && secret.t < 0 && Math.random() < (secret.found ? 0.04 : 0.16)) catScratch();
  else if (r < 0.62) catGo(pick(catLikes().filter((k) => item(k) !== cat.on && item(k) !== me.seat)));
  else if (r < 0.85) {
    leaveSpot();
    cat.path = findPath(cat.x, cat.y, rnd(20, AREA.w - 10), rnd(40, AREA.d - 8), 1);
    cat.pose = 'walk';
    cat.wait = rnd(2, 5);
  } else {
    cat.pose = cat.pose === 'peek' ? 'peek' : cat.on ? pick(['loaf', 'sleep', 'lie']) : pick(['sit', 'groom', 'lie']);
    if (cat.pose !== 'sleep') sound.mew(0.6);
    if (cat.on?.id === 'box') cat.pose = 'sit';
    cat.wait = rnd(5, 10);
  }
}

// 计分板、提示、菜单与触屏按键

// 浮在最上层的外卖图标、箭头和得分
function drawOver(g, ox, oy) {
  const q = game;
  if (!q.on) return;
  const cx = Math.round(q.x - q.y) + ox,
    cy = Math.round((q.x + q.y) / 2) + oy;
  if (q.map === 'city' && q.state !== 'over') {
    const t = q.target,
      s = (t.x - t.y + ox) | 0,
      y = ((t.x + t.y) / 2 + oy) | 0,
      im = iconC[t.k],
      b = Math.round(Math.sin(st.t * 4) * 2);
    g.fillStyle = '#ffd23f';
    for (let i = 0; i < 4; i++) g.fillRect(s - 3 + i, y - 9 + b + i, 7 - i * 2, 1);
    g.drawImage(im, s - 8, y - 12 - im.height + b);
    const d = Math.atan2(y - cy, s - cx);
    if (Math.hypot(s - cx, y - cy) > 60) {
      g.fillStyle = '#ffd23f';
      for (let i = 0; i < 6; i++) {
        const r = 34 - i,
          w = i;
        for (let j = -w; j <= w; j++)
          g.fillRect(
            Math.round(cx + Math.cos(d) * r - Math.sin(d) * j),
            Math.round(cy - 4 + Math.sin(d) * r + Math.cos(d) * j),
            1,
            1,
          );
      }
    }
  }
  if (q.combo > 8) {
    const m = multi();
    text(g, String(Math.round(q.combo)), cx, cy - 34, 1, '#fff');
    if (m > 1) text(g, 'X' + m, cx, cy - 47, 2, m > 5 ? '#ff4f9a' : m > 3 ? '#ffd23f' : '#3fe0ff');
  }
  for (const p of q.pops)
    text(g, p.s, Math.round(p.x - p.y) + ox, (Math.round((p.x + p.y) / 2) + oy - 24 - p.t * 26) | 0, 2, p.c);
}

// ---------- 界面 ----------
let hudKey = '';

function hud() {
  const q = game,
    H = q.map === 'hw',
    k = [q.on, q.map, q.state, Math.ceil(q.time), q.score | 0, H && Math.round(hw.v * 0.78), heat.lv, heat.on].join();
  if (k === hudKey) return;
  hudKey = k;
  document.body.classList.toggle('driving', q.on);
  $('time').textContent = Math.ceil(q.time);
  $('time').classList.toggle('low', q.time < 10);
  document.body.classList.toggle('onhw', H);
  if (H) {
    $('kmh').textContent = Math.round(hw.v * 0.78);
    $('ht').textContent = hw.duel ? `对手：${hw.duel.r.who}` : '首都高夜奔';
  } else $('ht').textContent = park.run ? '地下漂移场' : '漂移送外卖';
  document.body.classList.toggle('inrun', !!park.run);
  $('heat').hidden = !(H && heat.on && q.state === 'play');
  $('heat').textContent = '通缉 ' + '★'.repeat(heat.lv) + '☆'.repeat(5 - heat.lv);
  $('score').textContent = q.score | 0;
  $('best').textContent = q.best;
  $('hint').hidden = q.state !== 'ready';
  $('over').hidden = q.state !== 'over';
  $('back').textContent = park.run ? '回场边' : room.toGame === 'park' ? '回车库' : room.toGame ? '回去' : '回到街景';
  $('other').hidden = !!hw.duel || !!park.run;
  document.body.classList.toggle('duel', !!hw.duel);
  if (q.state === 'over' && hw.duel) {
    const D = hw.duel,
      m = Math.abs(Math.round((D.t - hw.t) * 0.22));
    $('rs').textContent = D.win ? '赢了' : '输了';
    $('rn').textContent = D.win ? `领先${D.r.who} ${m} 米冲线` : D.late ? '时间到了，没能跑完' : `${D.r.who}快了你 ${m} 米`;
  } else if (q.state === 'over') {
    $('rs').textContent = q.score;
    const did = H ? `跑了 ${((q.dist * 0.78) / 3600).toFixed(1)} 公里，通过 ${q.n} 个检查点` : park.run ? `贴墙过了 ${q.n} 个圈` : `送出 ${q.n} 份外卖`;
    $('rn').textContent =
      (H && q.busted ? '被捕了！' : '') +
      (q.record ? '新纪录！' : '') +
      did +
      (H && heat.down ? `，干掉 ${heat.down} 辆警车` : '') +
      (q.record ? '' : `，最高分 ${q.best}`);
  }
}

let toastT = 0;

function toast(s, c = '') {
  const e = $('toast');
  e.textContent = s;
  e.className = c;
  void e.offsetWidth;
  e.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => e.classList.remove('on'), 1900);
}

let busy = false;

function fade(fn) {
  if (busy) return;
  busy = true;
  $('fade').classList.add('on');
  setTimeout(() => {
    keys.clear();
    fn();
    $('fade').classList.remove('on');
    busy = false;
  }, 320);
}

function initGame() {
  const menu = (v) => {
    $('menu').hidden = !v;
    document.body.classList.toggle('menu', v);
    if (v) {
      $('b1').textContent = bests.city;
      $('b2').textContent = bests.hw;
      $('m2').focus({ preventScroll: true });
    }
  };
  $('me').onclick = () => menu(true);
  $('mx').onclick = () => {
    menu(false);
    room.toGame = false;
  };
  for (const [id, m] of [
    ['m1', 'city'],
    ['m2', 'hw'],
  ])
    $(id).onclick = () => {
      document.activeElement?.blur();
      fade(() => {
        menu(false);
        if (room.on) exitRoom();
        enterGame(m);
      });
    };
  $('other').onclick = () => {
    const m = game.map === 'hw' ? 'city' : 'hw';
    document.activeElement?.blur();
    fade(() => {
      leaveGame();
      enterGame(m);
    });
  };
  // 从房间里的电脑进的游戏，退出后回到房间
  $('quit').onclick = $('back').onclick = () =>
    fade(() => {
      if (park.run) return endRun();
      leaveGame();
      if (room.toGame === 'park') backToPark();
      else if (room.toGame === 'base') backToBase();
      else if (room.toGame) backToDesk();
      room.toGame = false;
    });
  $('again').onclick = () => {
    document.activeElement?.blur();
    fade(resetRound);
  };
  $('swap').onclick = () => {
    setCar(game.car + 1);
    savePark();
    toast(drift.c.name);
    $('swap').blur();
  };
  for (const [id, k] of [
    ['tl', 'l'],
    ['tr', 'r'],
    ['tb', 'b'],
  ]) {
    const e = $(id);
    e.addEventListener('pointerdown', (v) => {
      v.preventDefault();
      e.setPointerCapture(v.pointerId);
      touch[k] = 1;
    });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, () => (touch[k] = 0));
    e.addEventListener('contextmenu', (v) => v.preventDefault());
  }
}

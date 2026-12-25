// 控制台的操作面板：上面是实时监控，下面是开关
const LOOK = {
  cross: { n: '路口', x: 0, y: 0 },
  n: { n: '大屏幕', x: 0, y: -203 },
  w: { n: '西街', x: -230, y: -64 },
  e: { n: '东街', x: 230, y: -64 },
};
const ctl = { open: false, look: 'cross', x: 0, y: 0, g: null };
function openConsole() {
  $('ctrl').hidden = false;
  ctl.open = true;
  ctl.g ||= $('ctcam').getContext('2d');
  $('ctsign').value = cityText.sign;
  $('ctmsg').value = cityText.msg;
  SCREENS[0].ch = 0;
  Object.assign(ctl, { x: LOOK[ctl.look].x, y: LOOK[ctl.look].y });
  showConsole();
}
function closeConsole() {
  $('ctrl').hidden = true;
  ctl.open = false;
}
function lookAt(k) {
  ctl.look = k;
  showConsole();
}
// 按钮永远照实际状态显示
function showConsole() {
  for (const b of $('ctlook').children) b.setAttribute('aria-pressed', b.dataset.k === ctl.look);
  for (const b of $('ctpow').children) {
    const k = b.dataset.k;
    if (!k) b.textContent = allDark() ? '全部来电' : '全区停电';
    else b.setAttribute('aria-pressed', power[k].on);
  }
  for (const b of $('ctsig').children) b.setAttribute('aria-pressed', b.dataset.k === forced);
}
// 每隔一会儿拍一张。镜头转过去时有一点惯性
function shootConsole() {
  if (!ctl.open) return;
  const l = LOOK[ctl.look],
    { width: w, height: h } = ctl.g.canvas;
  ctl.x += (l.x - ctl.x) * 0.35;
  ctl.y += (l.y - ctl.y) * 0.35;
  ctl.g.imageSmoothingEnabled = false;
  const vw = Math.min(w, view.w),
    vh = Math.min(h, view.h);
  shoot(ctl.g, CX + ctl.x, CY + ctl.y, vw, vh, renderCity);
  const f = put(ctl.g);
  f('rgba(255,255,255,.06)', 0, mod(base.t * 40, h), w, 3);
  if (base.t % 1 < 0.6) f('#ff3b4e', w - 9, 5, 4, 4);
  showConsole();
}
function thunk(on) {
  clack(0, 0.9);
  if (on) rumble(1.2, 220, 0.5, 0.5);
  else {
    rumble(0.9, 130, 1.4, 0.01);
    rumble(0.25, 900, 0.3, 0.005, 'bandpass', 0.05);
  }
}
const ctSay = (s) => ($('ctnote').textContent = s);
function flipPower(k) {
  if (k) {
    const on = !power[k].on;
    setPower(k, on);
    thunk(on);
    lookAt(k === 'lamps' ? 'cross' : k);
    ctSay(`${ZONES[k]}${on ? '来电了' : '断电了'}`);
    return;
  }
  const on = allDark();
  // 一区一区地灭，一区一区地亮
  Object.keys(power).forEach((z, i) =>
    setTimeout(() => {
      setPower(z, on);
      thunk(on);
    }, i * 380),
  );
  lookAt('n');
  ctSay(on ? '涩谷重新亮起来了' : '整个涩谷黑了，只剩车灯。四分钟后会有人来抢修');
}
// 招牌只认像素字库里有的字母和数字
const signText = (s) =>
  [...s.normalize('NFKC').toUpperCase()]
    .filter((c) => ABC[c])
    .slice(0, 7)
    .join('')
    .trim();
function applyText() {
  const raw = $('ctsign').value.trim(),
    s = signText(raw);
  cityText.sign = s;
  cityText.msg = $('ctmsg').value.trim().slice(0, 40);
  $('ctsign').value = s;
  saveCity();
  lookAt('n');
  thunk(true);
  ctSay(
    raw && !s
      ? '楼顶招牌只有字母和数字的灯管，中文请写到大屏幕上'
      : s || cityText.msg
        ? '换上去了。抬头就能看见'
        : '恢复成原来的样子了',
  );
}
function initConsole() {
  const fill = (id, list, fn) => {
    for (const [k, n] of list) {
      const b = document.createElement('button');
      b.textContent = n;
      b.dataset.k = k;
      b.onclick = () => fn(k);
      $(id).append(b);
    }
  };
  fill(
    'ctlook',
    Object.entries(LOOK).map(([k, v]) => [k, v.n]),
    (k) => {
      clack(0, 0.3);
      lookAt(k);
    },
  );
  fill('ctpow', [...Object.entries(ZONES), ['', '全区停电']], flipPower);
  fill('ctsig', Object.entries(SIGNALS), (k) => {
    clack(0, 0.5);
    forceSignal(k);
    lookAt('cross');
    ctSay(
      {
        auto: '信号灯恢复自动',
        walk: '四面绿灯，行人随便走',
        x: '清空路口后，只放东西向的车',
        y: '清空路口后，只放南北向的车',
        stop: '清空路口后，所有人都得等着',
      }[k],
    );
  });
  $('ctset').onclick = applyText;
  for (const id of ['ctsign', 'ctmsg'])
    $(id).onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) applyText();
    };
  $('ctreset').onclick = () => {
    $('ctsign').value = $('ctmsg').value = '';
    applyText();
  };
  $('ctdrift').onclick = () => {
    clack(0, 0.5);
    forceSignal('auto');
    requestDrift();
    lookAt('cross');
    ctSay('正在清空路口，漂移车马上到');
  };
  $('ctbolt').onclick = () => {
    strike(rnd(0, 0.4));
    ctSay('轰隆');
  };
  const goOut = (then) =>
    fade(() => {
      closeConsole();
      base.out = true;
      base.withCat = cat.at === 'base';
      exitRoom();
      $('home').textContent = '回基地';
      then();
    });
  $('ctgo').onclick = () => goOut(() => toast('这就是你在底下改的涩谷', 'note'));
  $('ctfilm').onclick = () => goOut(startFilm);
  $('ctclose').onclick = closeConsole;
  addEventListener('keydown', (e) => e.key === 'Escape' && closeConsole());
}

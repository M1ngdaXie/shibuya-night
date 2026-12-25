// 桌面程序：赛车入口、涩谷实况、记事本、雨声混音、回收站

APPS.hw = { n: '首都高夜奔', icon: 'race', run: () => launchGame('hw') };
APPS.city = { n: '漂移送外卖', icon: 'drift', run: () => launchGame('city') };
APPS.mines = { n: '别踩猫尾巴', icon: 'mines', w: 340, open: openMines };
APPS.snake = { n: '寿司列车', icon: 'snake', w: 372, open: openSnake };
APPS.term = { n: '终端', icon: 'term', w: 600, open: openTerm };
APPS.paint = { n: '画图', icon: 'paint', w: 420, open: openPaint };
APPS.note = { n: '日记本', icon: 'note', w: 380, open: openNote };
APPS.rain = { n: '雨声', icon: 'rain', w: 340, open: openMixer };
APPS.street = {
  n: '涩谷实况',
  icon: 'street',
  run: () =>
    fade(() => {
      closeOS();
      exitRoom();
    }),
};
APPS.trash = { n: '回收站', icon: 'trash', w: 320, open: openTrash };

function openNote(body, win) {
  const t = el('textarea'),
    d = new Date();
  t.id = 'diary';
  t.setAttribute('aria-label', '日记内容');
  t.value = store.get('diary', `${d.getMonth() + 1} 月 ${d.getDate()} 日，雨\n\n今天哪儿也没去。\n小花睡了一整天。\n`);
  t.oninput = () => store.set('diary', t.value);
  win.type = (s) => {
    t.value += s;
    t.oninput();
    t.scrollTop = t.scrollHeight;
  };
  body.append(t, el('p', 'hint', '写了就自动保存。小心猫。'));
}

function openMixer(body) {
  const row = (name, get, set) => {
    const l = el('label', 'mix'),
      i = el('input'),
      v = el('span', 'val');
    i.type = 'range';
    i.min = 0;
    i.max = 100;
    i.value = Math.round(get() * 100);
    const show = () => (v.textContent = i.value);
    i.oninput = () => {
      set(i.value / 100);
      show();
      try {
        localStorage.setItem(MIX_KEY, JSON.stringify(mix));
      } catch {}
    };
    show();
    l.append(el('span', 'name', name), i, v);
    body.append(l);
  };
  row(
    '雨量',
    () => st.target,
    (x) => {
      $('rain').value = x * 100;
      setRain();
    },
  );
  for (const [k, n] of [
    ['rain', '雨声'],
    ['thunder', '雷声'],
    ['music', '唱片'],
  ])
    row(
      n,
      () => mix[k],
      (x) => (mix[k] = x),
    );
  const b = el('div', 'btns'),
    boom = el('button', '', '来一道雷'),
    win = el('button'),
    rec = el('button'),
    label = () => {
      win.textContent = room.state.window ? '关窗' : '开窗';
      rec.textContent = room.state.music ? '停唱片' : '放唱片';
    };
  boom.onclick = () => strike(rnd(0, 0.45));
  win.onclick = () => {
    room.state.window = !room.state.window;
    label();
    saveRoom();
  };
  rec.onclick = () => {
    room.state.music = !room.state.music;
    label();
  };
  label();
  b.append(boom, win, rec);
  body.append(b);
}

function openTrash(body) {
  const files = [
    ['减肥计划_最终版_真的最终.txt', '第一天：明天开始。'],
    ['早起打卡表.xls', '打卡次数：0'],
    ['小花不许上桌的规定.doc', '本规定已被小花坐在上面，看不清了。'],
    ['奇怪的收据.pdf', '货梯保养费，楼层 2F 到 B7。可是这栋楼没有地下室啊？终端里好像还有个藏起来的文件。'],
    ['半根葱.jpg', '冰箱里那根。舍不得扔。'],
  ];
  const ul = el('div', 'files'),
    p = el('p', 'hint', '点一个文件看看');
  for (const [n, s] of files) {
    const b = el('button', '', n);
    b.onclick = () => (p.textContent = s);
    ul.append(b);
  }
  body.append(ul, p);
}

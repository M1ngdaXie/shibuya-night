// 终端：真的能敲命令，控制房间、小花和树莓派
const SWITCHES = { blue: '青轴，清脆', brown: '茶轴，折中', red: '红轴，安静' };
let switchKind = SWITCHES[store.get('switch', 'brown')] ? store.get('switch', 'brown') : 'brown';
// 机械键盘：一下短促的敲击，青轴多一声脆响
function keyClick(big) {
  if (!sound.on) return;
  const a = sound.ctx,
    t = a.currentTime,
    hit = (freq, len, vol, at) => {
      const s = a.createBufferSource(),
        f = a.createBiquadFilter(),
        g = a.createGain();
      s.buffer = sound.noise;
      f.type = 'bandpass';
      f.frequency.value = freq * rnd(0.92, 1.08);
      f.Q.value = 1.4;
      g.gain.setValueAtTime(vol, t + at);
      g.gain.exponentialRampToValueAtTime(0.001, t + at + len);
      s.connect(f).connect(g).connect(sound.out);
      s.start(t + at, rnd(3), len + 0.02);
    };
  const loud = { blue: 0.5, brown: 0.4, red: 0.28 }[switchKind];
  hit(big ? 380 : 620, big ? 0.05 : 0.032, loud * 1.5, 0);
  if (switchKind !== 'red') hit(switchKind === 'blue' ? 3400 : 1900, 0.012, loud, 0);
  hit(1100, 0.018, loud * 0.4, 0.06); // 回弹
}

const catDoing = () =>
  cat.act === 'eat'
    ? '吃饭'
    : cat.pose === 'peek'
      ? '烤火'
      : cat.pose === 'sleep'
        ? '睡觉'
        : cat.pose === 'loaf'
          ? '趴着'
          : cat.pose.startsWith('walk')
            ? '巡逻'
            : { groom: '舔毛', stretch: '伸懒腰', lie: '摊着' }[cat.pose] || '发呆';
const placeOf = () => (cat.on ? cat.on.def.n : '地上');

function openTerm(body, win) {
  const out = el('div', 'tout'),
    line = el('div', 'tin'),
    ps = el('label', 'ps'),
    inp = el('input'),
    chips = el('div', 'chips'),
    hist = store.get('history', []);
  body.classList.add('term');
  body.dataset.theme = store.get('theme', 'green');
  inp.id = 'cmd';
  ps.htmlFor = 'cmd';
  for (const [k, v] of Object.entries({
    autocomplete: 'off',
    autocapitalize: 'off',
    autocorrect: 'off',
    spellcheck: 'false',
    enterkeyhint: 'go',
    placeholder: '在这里打字，按回车',
  }))
    inp.setAttribute(k, v);
  const go = el('button', 'go', '↵');
  go.setAttribute('aria-label', '执行');
  go.type = 'button';
  line.append(ps, inp, go);
  win.input = inp;
  // 按这些按钮时，光标留在输入框里
  for (const e of [chips, go]) e.onmousedown = (m) => m.preventDefault();
  body.append(out, line, chips);
  let host = 'room',
    at = hist.length,
    job = null, // 正在播放的动画
    trap = null; // vim 之类占住输入的程序
  const user = () => (host === 'pi' ? 'pi@raspberrypi:~ $' : 'me@tokyo-room:~$');
  const say = (text = '', cls = '') => {
    const p = el('pre', cls, text);
    out.append(p);
    while (out.children.length > 400) out.firstChild.remove();
    out.scrollTop = out.scrollHeight;
    return p;
  };
  const prompt = () => (ps.textContent = trap ? trap.ps : user());
  const need = (s) => say('用法：' + s, 'dim');
  const onoff = (v, now) => (v === 'on' || v === '开' ? true : v === 'off' || v === '关' ? false : !now);

  // ---------- 文件 ----------
  const FILES = {
    '日记.txt': () => store.get('diary', '（还没写过日记）'),
    '待办.md': () => '- [x] 买猫粮\n- [ ] 洗衣服\n- [ ] 写完那个游戏\n- [ ] 睡觉',
    '画.png': () => {
      showArt();
      return null;
    },
    小花: () => {
      petCat();
      if (sound.on && cat.pets !== 1) sound.mew();
      return ` /\\_/\\\n( ${catDoing() === '睡觉' ? '-.-' : 'o.o'} )  喵。\n > ^ <   ${catDoing()}，在${placeOf()}`;
    },
  };
  const SECRET = {
    '.secret': () =>
      '被你找到了。没写进 help 的命令：\nsl、matrix、vim、coffee、42\n还有一条要管理员权限：让雨停下来。提示：sudo rm -rf 什么？',
    '.door': () =>
      '货梯保养记录\n  2F 正常\n  1F 正常\n  B7 正常\n备注：门卡在书架后面，忘了怎么开就念那句老话。\n阿里巴巴念的那句。open 什么来着？',
  };
  // 把墙上的画用彩色方块打印出来
  function showArt() {
    const d = artC.getImageData(0, 0, 32, 24).data;
    for (let y = 0; y < 24; y += 2) {
      const p = say('', 'art');
      for (let x = 0; x < 32; x++) {
        const c = (yy) => `rgb(${[0, 1, 2].map((i) => d[(yy * 32 + x) * 4 + i]).join()})`,
          s = el('span', '', '▀');
        s.style.color = c(y);
        s.style.background = c(y + 1);
        p.append(s);
      }
    }
  }

  // ---------- 命令 ----------
  const CMD = {
    help: [
      '显示这份说明',
      () => {
        for (const [k, [d]] of Object.entries(CMD)) if (d) say(k.padEnd(9) + d);
        say('Tab 补全，↑↓ 翻历史，Ctrl+C 中断。还有几条没写在这里', 'dim');
      },
    ],
    ls: [
      '看看有什么。ls 房间',
      ([a, b]) => {
        const all = [a, b].includes('-a');
        if ([a, b].includes('房间')) return say([...room.items.map((i) => i.def.n), '树莓派'].join('  '));
        say([...(all ? Object.keys(SECRET) : []), ...Object.keys(FILES), '房间/'].join('  '), 'hi');
      },
    ],
    cat: [
      '看文件。cat 小花',
      ([f]) => {
        if (!f) return need('cat 日记.txt');
        const r = FILES[f] || SECRET[f];
        if (!r) return say(`cat: ${f}: 没有这个文件`, 'err');
        const s = r();
        if (s != null) say(s);
      },
    ],
    feed: [
      '喂小花',
      () => {
        room.state.food = 1;
        catGo('bowl');
        sound.mew();
        say('自动喂食器：咔啦咔啦……小花跑过来了');
      },
    ],
    top: [
      '小花的系统监视器',
      () => {
        const load = { 睡觉: 98, 趴着: 71, 烤火: 99, 吃饭: 88, 巡逻: 54, 发呆: 33 },
          d = catDoing(),
          bar = (n) => '█'.repeat(Math.round(n / 5)).padEnd(20, '░'),
          mem = room.state.food ? 92 : 61;
        say(
          `困意  ${bar(load[d])} ${load[d]}%\n猫粮  ${bar(mem)} ${mem}%\n\n  PID  进程      占用\n    1  喵.service  0.1%\n    7  ${d}        ${load[d]}%\n    9  掉毛       100%`,
        );
        say('试试 kill ' + d, 'dim');
      },
    ],
    kill: [
      '结束进程。kill 睡觉',
      ([p]) => {
        if (!p) return need('kill 睡觉');
        if (p === '掉毛' || p === '9') return say('kill: 掉毛: 不允许的操作', 'err');
        if (p !== catDoing() && p !== '7') return say(`kill: ${p}: 没有这个进程`, 'err');
        sound.mew();
        emote('bang', cat);
        catGo(pick(HOME_LIKES.filter((k) => item(k) !== cat.on)));
        say(`已结束“${catDoing()}”。小花很不高兴，换了个地方`);
      },
    ],
    led: [
      '控制树莓派的灯。led red',
      ([c]) => {
        const MODES = { off: 'off', blink: 'blink', rainbow: 'rainbow', breath: 'breath' };
        if (MODES[c]) pi.mode = MODES[c];
        else if (PI_COLORS[c]) {
          pi.col = PI_COLORS[c];
          pi.mode = 'solid';
        } else return need('led ' + [...Object.keys(PI_COLORS), ...Object.keys(MODES)].join(' | '));
        const p = say('● ● ●  树莓派的灯已更新，关机就能在显示器旁边看到');
        p.style.color = pi.mode === 'off' ? '#8a8a8a' : pi.mode === 'rainbow' ? '#ff6ab0' : pi.col;
      },
    ],
    morse: [
      '让灯发电报。morse sos',
      (a) => {
        const code = piMorse(a.join(' '));
        if (!code) return need('morse hello（只支持英文和数字）');
        say(code, 'hi');
      },
    ],
    temp: ['树莓派的温度', () => say(`temp=${piTemp().toFixed(1)}'C`)],
    rain: [
      '调雨量，0 到 100。rain 80',
      ([n]) => {
        const v = parseInt(n, 10);
        if (!(v >= 0 && v <= 100)) return need('rain 80');
        $('rain').value = v;
        setRain();
        say(v ? `雨量 ${v}，${$('name').textContent}` : '雨停了');
      },
    ],
    thunder: [
      '来一道雷',
      () => {
        strike(rnd(0, 0.45));
        say('⚡');
      },
    ],
    lamp: [
      '开关纸灯。lamp off',
      ([v]) => {
        room.state.lamp = onoff(v, room.state.lamp);
        saveRoom();
        say(room.state.lamp ? '纸灯亮了' : '纸灯关了');
      },
    ],
    music: [
      '开关唱片',
      ([v]) => {
        room.state.music = onoff(v, room.state.music);
        say(room.state.music ? '♪ 正在播放：雨夜六叠' : '音乐停了');
      },
    ],
    play: [
      '玩游戏。play hw',
      ([g]) => {
        const G = { hw: 'hw', city: 'city', mines: 'mines', snake: 'snake' };
        if (!G[g]) return need('play hw | city | mines | snake');
        openApp(G[g]);
      },
    ],
    ssh: [
      '连到别的机器。ssh pi、ssh shibuya',
      ([h]) => {
        if (/^(pi@?.*|raspberrypi)$/.test(h || '')) {
          host = 'pi';
          return say(`Linux raspberrypi 6.12 aarch64\n上次登录：刚才，来自小花的爪子\n输入 exit 返回`);
        }
        if (h === 'shibuya') {
          say('正在连接涩谷路口摄像头……');
          return APPS.street.run();
        }
        need('ssh pi | ssh shibuya');
      },
    ],
    neofetch: [
      '系统信息',
      () => {
        const up = Math.floor(performance.now() / 60000),
          L =
            host === 'pi'
              ? [
                  '  .~~.  .~~.',
                  " '. \\ ' ' / .'",
                  '  .~ .~~~. ~.',
                  " : .~.'~'.~. :",
                  '~ (   ) (   ) ~',
                  "( : '~'.~.'~' : )",
                  " '~ (   ) ~'",
                  "    '~~~'",
                ]
              : ['   /\\_/\\', '  ( o.o )', '   > ^ <', '  /     \\', ' (  | |  )', '  \\_|_|_/', '', ''],
          R = [
            user().split(':')[0],
            '-----------------',
            host === 'pi' ? '系统   Raspberry Pi OS' : '系统   HanaOS 雨夜版',
            `机器   ${host === 'pi' ? '显示器旁边的小黑盒' : '六叠间的旧电脑'}`,
            `开机   ${up} 分钟`,
            `键盘   ${SWITCHES[switchKind]}`,
            `天气   ${$('name').textContent}`,
            `占用   小花（${catDoing()}）`,
          ];
        say(L.map((l, i) => l.padEnd(20) + (R[i] || '')).join('\n'), 'hi');
      },
    ],
    keyboard: [
      '换键盘轴体。keyboard blue',
      ([k]) => {
        if (!SWITCHES[k]) return need('keyboard blue | brown | red');
        switchKind = k;
        store.set('switch', k);
        keyClick(true);
        say('换成' + SWITCHES[k]);
      },
    ],
    theme: [
      '换配色。theme amber',
      ([k]) => {
        if (!['green', 'amber', 'paper'].includes(k)) return need('theme green | amber | paper');
        body.dataset.theme = k;
        store.set('theme', k);
      },
    ],
    clear: ['清屏', () => (out.textContent = '')],
    exit: [
      '退出',
      () => {
        if (host === 'pi') {
          host = 'room';
          return say('连接已断开');
        }
        closeWin(win);
      },
    ],

    // ---------- 没写进 help 的 ----------
    sudo: [
      '',
      (a) => {
        const s = a.join(' ');
        if (/^rm\s+-(rf|fr)\s+雨$/.test(s)) {
          CMD.rain[1](['0']);
          return say('已删除：雨。想它了就 rain 60', 'hi');
        }
        if (/^rm\s+-(rf|fr)\s+(\/|小花|房间)/.test(s)) {
          sound.mew();
          return say('小花按住了你的手。权限不足', 'err');
        }
        if (/拉面|ramen/.test(s)) return say('好的。楼下老板说，十分钟后来取');
        say('me 不在 sudoers 文件里。此事将报告给小花', 'err');
      },
    ],
    open: [
      '',
      (a) => {
        if (!/^(sesame|芝麻)$/i.test(a.join(''))) return say('open: 要念对那句话才行', 'err');
        if (room.at !== 'home') return say('你已经在下面了');
        say('身份确认：小花的铲屎官\n正在松开门闩……\n去看看书架', 'hi');
        setTimeout(() => {
          if (!os.open) return;
          closeOS();
          standUp();
          openSecret('term');
        }, 1500);
      },
    ],
    xmas: [
      '',
      ([a]) => {
        setXmas(/^(on|off|auto)$/.test(a) ? a : xmas() ? 'off' : 'on');
        say(xmas() ? '下雪了。给小花也戴了帽子' : '收起彩灯，雨又下起来了', 'hi');
      },
    ],
    rm: ['', () => say('舍不得。试试 sudo', 'err')],
    pwd: ['', () => say(host === 'pi' ? '/home/pi' : '/tokyo/shibuya/2F/room')],
    whoami: ['', () => say(host === 'pi' ? 'pi' : '小花的铲屎官')],
    date: ['', () => say(new Date().toLocaleString('zh-CN'))],
    echo: ['', (a) => say(a.join(' '))],
    history: ['', () => say(hist.map((h, i) => String(i + 1).padStart(4) + '  ' + h).join('\n'))],
    42: ['', () => say('生命、宇宙以及一切的答案。\n但小花的答案是罐头。')],
    coffee: ['', () => say("418 I'm a teapot\n矮桌上只有茶壶", 'err')],
    vim: [
      '',
      () => {
        say('~\n~\n~\n~          VIM，雨夜版\n~\n你进来了。现在试试怎么出去', 'dim');
        trap = {
          ps: ':',
          run(s) {
            if (/^:?(q!?|wq|x)$/.test(s)) {
              trap = null;
              return say('你逃出来了。很多人没做到', 'hi');
            }
            say(pick(['E492: 不是编辑器的命令', '小花也不知道怎么退出', '提示：Esc，然后……']), 'err');
          },
        };
      },
    ],
    sl: [
      '',
      () => {
        const T = [
            '      ====        ________',
            '  _D _|  |_______/        \\__',
            '   |(_)---  |   H\\________/ |',
            '   /     |  |   H  |  |     |',
            '  |      |  |   H  |__-------',
            '  | ________|___H__/__|_____/',
            '  |/ |   |-----------I_____I ',
            '__/ =| o |=-~~\\  /~~\\  /~~\\ ',
          ],
          p = say(' ');
        let x = 46;
        job = {
          end: () => p.remove(),
          step(dt) {
            x -= dt * 26;
            const n = Math.round(x);
            p.textContent = T.map((l) => (n >= 0 ? ' '.repeat(n) + l : l.slice(-n)).slice(0, 48)).join('\n');
            out.scrollTop = out.scrollHeight;
            return x > -30;
          },
        };
      },
    ],
    matrix: [
      '',
      () => {
        const W = 46,
          H = 13,
          p = say(' '),
          K = Object.keys(KANA).join('') + '雨猫喵01',
          col = Array.from({ length: W / 2 }, () => rnd(-H, H));
        let t = 0,
          w = 0;
        job = {
          end: () => p.remove(),
          step(dt) {
            t += dt;
            if ((w -= dt) > 0) return true;
            w = 0.07;
            const rows = Array.from({ length: H }, () => Array(W / 2).fill('　'));
            col.forEach((y, i) => {
              for (let k = 0; k < 6; k++) if (rows[Math.floor(y) - k]) rows[Math.floor(y) - k][i] = pick([...K]);
              col[i] = y > H + 6 ? rnd(-8, 0) : y + 0.8;
            });
            p.textContent = rows.map((r) => r.join('')).join('\n');
            out.scrollTop = out.scrollHeight;
            return t < 9;
          },
        };
      },
    ],
  };
  const ALIAS = {
    '?': 'help',
    dir: 'ls',
    cls: 'clear',
    quit: 'exit',
    logout: 'exit',
    htop: 'top',
    vi: 'vim',
    nano: 'vim',
    cmatrix: 'matrix',
    vcgencmd: 'temp',
    cal: 'date',
    喵: 'cat',
    sesame: 'open',
  };

  // 敲错时猜一下想打什么
  const dist = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    return d[a.length][b.length];
  };
  const stopJob = () => {
    job?.end();
    job = null;
  };
  function run(line) {
    stopJob();
    say(ps.textContent + ' ' + line, 'cmd');
    const s = line.trim();
    if (trap) {
      trap.run(s);
      return prompt();
    }
    if (!s) return;
    if (hist.at(-1) !== s) hist.push(s);
    if (hist.length > 60) hist.shift();
    store.set('history', hist);
    at = hist.length;
    const [name, ...args] = s.split(/\s+/),
      low = name.toLowerCase(),
      key = Object.hasOwn(ALIAS, low) ? ALIAS[low] : low;
    if (Object.hasOwn(CMD, key)) CMD[key][1](name === '喵' ? ['小花'] : low === 'sesame' ? ['sesame'] : args);
    else {
      const near = Object.keys(CMD).filter((k) => CMD[k][0] && dist(k, low) <= (low.length > 3 ? 2 : 1))[0];
      say(`${name}: 找不到命令${near ? `，是不是想打 ${near}？` : '。输入 help 看看'}`, 'err');
    }
    prompt();
  }
  function complete() {
    const parts = inp.value.split(/\s+/),
      last = parts.at(-1),
      pool =
        parts.length < 2
          ? Object.keys(CMD).filter((k) => CMD[k][0])
          : {
              cat: Object.keys(FILES),
              led: [...Object.keys(PI_COLORS), 'off', 'blink', 'rainbow', 'breath'],
              ssh: ['pi', 'shibuya'],
              play: ['hw', 'city', 'mines', 'snake'],
              theme: ['green', 'amber', 'paper'],
              keyboard: Object.keys(SWITCHES),
              ls: ['房间', '-a'],
              kill: [catDoing()],
            }[parts[0]] || [],
      hit = pool.filter((k) => k.startsWith(last));
    if (hit.length === 1) inp.value = [...parts.slice(0, -1), hit[0]].join(' ') + ' ';
    else if (hit.length > 1) say(hit.join('  '), 'dim');
  }

  // 不用表单提交：有些预览窗口会禁止表单，回车就没反应了
  const enter = () => {
    const v = inp.value;
    inp.value = '';
    run(v);
  };
  inp.onkeydown = (e) => {
    if (e.isComposing || e.keyCode === 229) return; // 正在用输入法选字
    keyClick(e.key === 'Enter' || e.key === ' ');
    if (e.key === 'Enter') {
      e.preventDefault();
      enter();
    } else if (e.key === 'Tab' && !e.shiftKey && inp.value) {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = clamp(at + (e.key === 'ArrowUp' ? -1 : 1), 0, hist.length);
      inp.value = hist[at] || '';
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      CMD.clear[1]();
    } else if (e.ctrlKey && e.key === 'c' && !getSelection().toString()) {
      e.preventDefault();
      say(ps.textContent + ' ' + inp.value + '^C', 'cmd');
      inp.value = '';
      stopJob();
    }
  };
  go.onclick = () => {
    keyClick(true);
    enter();
  };
  // 点输出区就能继续打字；正在选文字时不打断
  out.onclick = () => {
    if (!getSelection().toString()) inp.focus();
  };
  for (const c of ['help', 'cat 小花', 'neofetch', 'led rainbow', 'morse sos', 'top']) {
    const b = el('button', '', c);
    b.type = 'button';
    b.onclick = () => {
      keyClick(true);
      run(c);
    };
    chips.append(b);
  }
  win.step = (dt) => {
    if (job && !job.step(dt)) stopJob();
  };
  win.type = (s) => {
    run(s);
    say('（小花踩到了键盘）', 'dim');
  };
  win.close = stopJob;
  say('HanaOS 雨夜版。输入 help 看看能做什么', 'hi');
  prompt();
  if (matchMedia('(pointer: fine)').matches) setTimeout(() => inp.focus(), 60);
}

// 加密机：外表是老式转子机，里面是浏览器自带的 AES-256-GCM。
// 钥匙先用 PBKDF2 磨 60 万遍再用。全部在本机完成，不发送、不保存任何内容。
const SEAL = 'HANA1.',
  ROUNDS = 600000,
  SITE = 'https://m1ngdaxie.github.io/shibuya-night/';
const b64 = {
  to: (u) =>
    btoa(Array.from(u, (c) => String.fromCharCode(c)).join(''))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, ''),
  from: (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
};
// 同一把钥匙，全角半角、首尾空格、大小写写法不同时，只统一前两样
const tidyKey = (k) => k.normalize('NFKC').trim();
async function grindKey(key, salt) {
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(tidyKey(key)), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS },
    raw,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}
async function sealText(text, key) {
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12)),
    k = await grindKey(key, salt),
    ct = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(SEAL) },
        k,
        new TextEncoder().encode(text),
      ),
    ),
    all = new Uint8Array(28 + ct.length);
  all.set(salt);
  all.set(iv, 16);
  all.set(ct, 28);
  return SEAL + b64.to(all);
}
// 从一段话或整条链接里找出密文
const findSeal = (s) => s.replace(/\s+/g, '').match(/HANA1\.[\w-]+/)?.[0] || '';
async function openText(sealed, key) {
  const s = findSeal(sealed);
  if (!s) throw new Error('format');
  let all;
  try {
    all = b64.from(s.slice(SEAL.length));
  } catch {
    throw new Error('format');
  }
  if (all.length < 45) throw new Error('format');
  const k = await grindKey(key, all.slice(0, 16)),
    pt = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: all.slice(16, 28), additionalData: new TextEncoder().encode(SEAL) },
      k,
      all.slice(28),
    );
  return new TextDecoder().decode(pt);
}
// 随机钥匙：20 个不容易看错的字符，正好 100 位随机
// 店员小票的口令是“金枪鱼”。猜对了意思就算对，不为难人写成中文还是英文
const openGuess = (text, key) =>
  openText(text, key).catch((e) => {
    if (/tuna|金枪鱼|金槍魚|吞拿|鲔|鮪|ツナ|まぐろ|マグロ/i.test(key)) return openText(text, '金枪鱼');
    throw e;
  });
function randomKey() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
    r = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(r, (v, i) => (i && i % 5 === 0 ? '-' : '') + A[v & 31]).join('');
}

// ---------- 机器的画面 ----------
const ENIGMA = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'];
const machine = { spin: 0, rot: [7, 0, 13, 0], lamp: '', t: 0, tape: '', last: 0, live: false, mode: 'seal' };
function drawMachine() {
  const g = $('ccan').getContext('2d'),
    m = machine,
    f = put(g),
    word = (s, x, y, k, c) => glyphs(s, k, (u, v, w, h) => f(c, x + u, y + v, w, h));
  g.imageSmoothingEnabled = false;
  // 木盒和面板
  f('#4a2c20', 0, 0, 200, 112);
  f('#7a4c30', 2, 2, 196, 108);
  for (let y = 5; y < 110; y += 7) f('#6c4229', 2, y + (hash(y, 3) > 0.5 ? 1 : 0), 196, 1);
  f('#1a1a22', 8, 7, 184, 98);
  f('#2a2a36', 9, 8, 182, 96);
  f('#3a3a48', 9, 8, 182, 1);
  for (const [x, y] of [
    [12, 11],
    [186, 11],
    [12, 100],
    [186, 100],
  ]) {
    f('#8a8a98', x, y, 3, 3);
    f('#4a4a58', x, y + 1, 3, 1);
  }
  // 四个转子
  for (let i = 0; i < 4; i++) {
    const x = 48 + i * 28,
      p = m.rot[i],
      n = Math.floor(p),
      off = Math.round((p - n) * 12);
    f('#0e0e14', x - 3, 13, 26, 30);
    f('#c8b078', x, 15, 14, 26);
    g.save();
    g.beginPath();
    g.rect(x, 15, 14, 26);
    g.clip();
    for (let k = -2; k <= 2; k++) {
      const y = 23 + k * 12 + off,
        c = String.fromCharCode(65 + mod(n - k, 26));
      f('#a88f58', x, y - 4, 14, 1);
      word(c, x + 4, y - 1, 2, '#2a2018');
    }
    g.restore();
    f('rgba(20,14,20,.55)', x, 15, 14, 5);
    f('rgba(20,14,20,.55)', x, 36, 14, 5);
    f('rgba(255,250,220,.25)', x, 26, 14, 1);
    // 齿轮边
    f('#7a7a88', x + 15, 15, 5, 26);
    for (let y = 0; y < 26; y += 4) f('#3f3f4c', x + 15, 15 + mod(y + Math.floor(p * 6), 26), 5, 2);
  }
  f('#d9405a', 43, 27, 3, 2);
  f('#d9405a', 154, 27, 3, 2);
  // 灯板：每亮一个字母就是一个密文字符
  ENIGMA.forEach((r, j) =>
    [...r].forEach((c, i) => {
      const x = 24 + i * 17 + (j === 1 ? 8 : 0),
        y = 49 + j * 13,
        on = c === m.lamp;
      f('#0e0e14', x, y, 12, 11);
      f(on ? '#ffd86a' : '#3a3424', x + 1, y, 10, 11);
      f(on ? '#fff4c0' : '#443c28', x + 2, y + 1, 8, 9);
      word(c, x + 5, y + 3, 1, on ? '#5a3a10' : '#8a7c58');
      if (on) {
        g.globalAlpha = 0.25;
        f('#ffd86a', x - 3, y - 3, 18, 17);
        g.globalAlpha = 1;
      }
    }),
  );
  // 纸带
  f('#0e0e14', 22, 90, 156, 12);
  f('#f0e6cc', 24, 91, 152, 10);
  f('#d8cba8', 24, 100, 152, 1);
  word(m.tape.slice(-37), 26, 94, 1, '#3a2a28');
}
// 转起来，直到真正的计算完成，并且至少转够一秒多
function tickMachine(now) {
  const m = machine;
  if ($('cipher').hidden) return void (m.live = false);
  const dt = Math.min(0.05, (now - m.last) / 1000 || 0);
  m.last = now;
  m.t += dt;
  if (m.spin) {
    const was = Math.floor(m.rot[3]);
    m.rot[3] += dt * 16;
    m.rot[2] += dt * 5;
    m.rot[1] += dt * 1.7;
    m.rot[0] += dt * 0.5;
    if (Math.floor(m.rot[3]) !== was) {
      m.lamp = String.fromCharCode(65 + ((Math.random() * 26) | 0));
      m.tape += m.lamp + ((m.tape.length + 1) % 6 === 5 ? ' ' : '');
      clack(0, 0.12);
    }
  } else
    for (let i = 0; i < 4; i++) {
      // 停在整格上
      const to = Math.round(m.rot[i]);
      m.rot[i] += (to - m.rot[i]) * Math.min(1, dt * 12);
    }
  drawMachine();
  requestAnimationFrame(tickMachine);
}

// ---------- 界面 ----------
function setCipherMode(mode) {
  machine.mode = mode;
  for (const [id, m] of [
    ['cseal', 'seal'],
    ['copen', 'open'],
    ['cmail', 'mail'],
  ])
    $(id).setAttribute('aria-pressed', m === mode);
  $('cin').placeholder = {
    seal: '写点只想让一个人看到的话',
    open: '把密文或整条链接粘贴到这里',
    mail: '给住在这里的人写封信，写完只有屋主打得开，连你自己也不行',
  }[mode];
  $('cin').value = '';
  $('crand').hidden = mode !== 'seal';
  $('ckey').parentNode.hidden = mode === 'mail';
  $('crun').textContent = { seal: '加密', open: '解密', mail: '封上火漆' }[mode];
  clearCipher();
}
function clearCipher() {
  $('cres').hidden = true;
  $('cout').value = '';
  $('cmsg').textContent = '';
  machine.tape = '';
  machine.lamp = '';
}
function openCipher(sealed = '') {
  $('cipher').hidden = false;
  setCipherMode(sealed ? 'open' : 'seal');
  $('ckey').value = '';
  if (sealed) {
    $('cin').value = sealed;
    $('cmsg').textContent = '收到一封密信。输入对方告诉你的钥匙，就能打开';
  }
  if (!machine.live) {
    machine.live = true;
    machine.last = performance.now();
    requestAnimationFrame(tickMachine);
  }
}
function closeCipher() {
  // 关掉就忘掉，钥匙和内容都不留
  for (const k of ['cin', 'ckey', 'cout']) $(k).value = '';
  $('cipher').hidden = true;
}
async function runCipher() {
  if (machine.spin) return;
  const seal = machine.mode === 'seal',
    mail = machine.mode === 'mail',
    text = $('cin').value,
    key = $('ckey').value,
    say = (s) => ($('cmsg').textContent = s);
  clearCipher();
  if (!text.trim()) return say(seal || mail ? '先写点什么' : '先把密文粘贴进来');
  if (!mail && !tidyKey(key)) return say('还缺一把钥匙');
  if (!globalThis.crypto?.subtle) return say('这个窗口不支持加密，请用浏览器打开公开网址');
  if (mail && Date.now() / 1000 > OWNER.until) return say('屋主的公钥到期了，等换了新的再来');
  machine.spin = 1;
  $('crun').disabled = true;
  say('转子在转……');
  const wait = new Promise((r) => setTimeout(r, 1500));
  let out = null,
    why = '';
  try {
    out = await (mail ? pgpSeal(text) : seal ? sealText(text, key) : openGuess(text, key));
  } catch (e) {
    why = mail
      ? '这个浏览器太旧，封不了信，更新一下再试'
      : e.message === 'format'
        ? '这不像是这台机器打出来的密文，看看有没有漏掉一截'
        : '打不开。钥匙不对，或者密文被改动过';
  }
  await wait;
  machine.spin = 0;
  $('crun').disabled = false;
  if ($('cipher').hidden) return;
  // 读过小克的信，他会知道
  if (!seal && !mail && out?.startsWith('你家书架后面那扇门') && !bag.read) ((bag.read = 1), saveBag());
  if (out == null) {
    beep(196, 0.3, 0.08);
    return say(why);
  }
  machine.lamp = '';
  if (seal || mail)
    machine.tape = out
      .slice(mail ? 30 : SEAL.length)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 37);
  beep(988, 0.12, 0.06);
  $('cout').value = out;
  $('cres').hidden = false;
  $('clink').hidden = !seal;
  $('cres').scrollIntoView({ block: 'center' });
  if (mail) return say('封好了，标准 PGP 格式。复制下来，用你平时的方式发给屋主');
  say(
    seal
      ? tidyKey(key).length < 12
        ? '好了。不过这把钥匙有点短，容易被猜中，重要的话请用“随机钥匙”'
        : '好了。密文随便怎么发都行，钥匙要用另一种方式告诉对方'
      : '解开了',
  );
}
async function copyOut(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    $('cmsg').textContent = done;
  } catch {
    $('cout').value = text;
    $('cout').focus();
    $('cout').select();
    $('cmsg').textContent = '这里不能自动复制，已经选中了，请手动复制';
  }
}
function initCipher() {
  $('cseal').onclick = () => setCipherMode('seal');
  $('cmail').hidden = !OWNER;
  $('cmail').onclick = () => setCipherMode('mail');
  $('copen').onclick = () => setCipherMode('open');
  $('crand').onclick = () => {
    $('ckey').value = randomKey();
    clack(0, 0.4);
    $('cmsg').textContent = '记下这把钥匙。丢了就再也打不开，我也帮不了你';
  };
  $('crun').onclick = runCipher;
  $('ckey').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) runCipher();
  };
  $('ccopy').onclick = () => copyOut($('cout').value, '复制好了');
  $('clink').onclick = () => {
    const at = /^https?:$/.test(location.protocol) ? location.href.split('#')[0] : SITE;
    copyOut(at + '#m=' + findSeal($('cout').value), '链接复制好了。对方打开就会站在这台机器前，只差钥匙');
  };
  $('cclose').onclick = closeCipher;
  addEventListener('keydown', (e) => e.key === 'Escape' && !$('cipher').hidden && closeCipher());
  // 从密信链接进来：直接到地下，站在机器前。# 后面的内容浏览器不会发给服务器
  const mail = location.hash.startsWith('#m=') && findSeal(location.hash);
  if (mail) {
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
    setTimeout(() => {
      if (!room.on) return;
      cat.at = 'lift';
      arriveBase();
      const [x, y, dir] = besides(item('cipher'));
      Object.assign(me, { x, y, dir, path: [], then: null });
      Object.assign(cam, roomCamTarget());
      openCipher(mail);
    }, 400);
  }
}

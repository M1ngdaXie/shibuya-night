// 地点：小屋、货梯、地下基地。小人和猫的走路、坐下、点击在哪里都是同一套
const base = {
  items: [],
  t: 0,
  ready: false,
  neon: true,
  train: { wait: 7, x: -1, v: 0, dir: 1, on: false },
  shake: 0,
  gate: 0, // 基地这头的电梯栅栏，0 开 1 关
  catIn: -1, // 小花还要多久自己坐电梯下来
  main: 0,
  hack: 0,
};
const BASE = { w: ROOM.w, d: ROOM.d, h: 112 };
room.at = me.at = cat.at = 'home';
const here = (o) => o.at === room.at;

function setPlace(at) {
  $('down').textContent = at === 'base' ? '上楼' : at !== 'park' ? '地下' : park.lv === 'top' ? '下车库' : '上地面';
  room.at = at;
  at === 'park' ? setArea(...park.size) : setArea(ROOM.w, ROOM.d);
  room.items = at === 'base' ? base.items : at === 'shop' ? shop.items : at === 'park' ? park.items : room.home;
}
// 人在地下时，楼上照样过日子：临时切回小屋，跑完再切回来，不弹提示也不出声
function upstairs(fn) {
  const at = room.at;
  setPlace('home');
  room.quiet = true;
  try {
    fn();
  } finally {
    setPlace(at);
    room.quiet = false;
  }
}

// 一阵噪声：货梯、书架、列车都靠它。只用噪声，不用音调
function rumble(len, freq, vol, attack = 0.1, type = 'lowpass', at = 0) {
  if (!sound.on || room.quiet) return;
  const a = sound.ctx,
    t = a.currentTime + at,
    s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  s.buffer = sound.noise;
  s.loop = true;
  f.type = type;
  f.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, t + Math.max(attack, len * 0.6));
  g.gain.linearRampToValueAtTime(0, t + len);
  s.connect(f).connect(g).connect(sound.out);
  s.start(t, rnd(3));
  s.stop(t + len + 0.05);
}
const clack = (at = 0, vol = 0.5) => rumble(0.07, 1500, vol, 0.002, 'bandpass', at);

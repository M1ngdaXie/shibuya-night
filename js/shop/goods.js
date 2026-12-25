// 便利店的商品：每样写明怎么画、叫什么、说句什么。买走的东西记在 bag 里，会带回家
const GOOD_W = 18,
  GOOD_H = 28;
const art = (g) => (c, x, y, w, h) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
// 包装的画法，底边都落在第 27 行。a 主色 b 副色 c 点缀
const PACK = {
  bottle(f, a, b, c) {
    f(c, 7, 1, 4, 3);
    f('#ffffff', 7, 4, 4, 1);
    f(a, 6, 5, 6, 3);
    f(a, 5, 7, 8, 20);
    f(b, 5, 12, 8, 9);
    f(c, 6, 15, 6, 3);
    f('rgba(255,255,255,.55)', 6, 7, 1, 19);
    f('rgba(20,10,50,.22)', 11, 7, 2, 20);
  },
  can(f, a, b, c) {
    f('#dfe6f0', 5, 11, 8, 2);
    f('#aab4c8', 6, 10, 6, 1);
    f(a, 5, 13, 8, 13);
    f(b, 5, 17, 8, 5);
    f(c, 7, 18, 4, 3);
    f('rgba(255,255,255,.55)', 6, 13, 1, 13);
    f('rgba(20,10,50,.22)', 11, 13, 2, 13);
    f('#aab4c8', 5, 26, 8, 1);
  },
  carton(f, a, b, c) {
    f('#ffffff', 6, 6, 6, 2);
    f(a, 5, 8, 8, 3);
    f('#fffaf4', 4, 11, 10, 16);
    f(a, 4, 11, 10, 6);
    f(b, 6, 18, 6, 5);
    f(c, 7, 19, 2, 2);
    f('rgba(20,10,50,.16)', 11, 8, 3, 19);
  },
  onigiri(f, a, b, c) {
    for (let i = 0; i < 13; i++) f('#ffffff', 8 - i * 0.56, 14 + i, 2 + i * 1.12, 1);
    f('#2a3438', 6, 20, 6, 7);
    f(a, 7, 16, 4, 4);
    f(b, 8, 17, 2, 2);
    f(c, 3, 25, 3, 1);
    f('rgba(160,190,220,.7)', 12, 21, 2, 6);
    f('rgba(255,255,255,.8)', 6, 18, 1, 5);
  },
  sando(f, a, b, c) {
    for (let i = 0; i < 14; i++) f('#fff4dc', 2, 13 + i, 2 + i, 1);
    for (let i = 0; i < 11; i++) f(a, 3, 16 + i, 1 + i * 0.9, 1);
    for (let i = 0; i < 9; i++) f(b, 3, 18 + i, 1 + i * 0.6, 1);
    f('#e8c890', 2, 13, 1, 14);
    f(c, 2, 24, 13, 2);
    f('rgba(255,255,255,.6)', 5, 18, 1, 3);
  },
  bento(f, a, b, c) {
    f('#1f1a2a', 1, 17, 16, 10);
    f('#fffaf0', 2, 18, 7, 6);
    f('#e8364f', 5, 20, 2, 2);
    f(a, 10, 18, 6, 3);
    f(b, 10, 21, 3, 3);
    f(c, 13, 21, 3, 3);
    f('#3a3248', 2, 24, 14, 2);
    f('#ffd23f', 11, 24, 4, 2);
    f('rgba(255,255,255,.35)', 3, 18, 1, 6);
  },
  bowl(f, a, b, c) {
    f(b, 1, 16, 16, 2);
    f('#ffffff', 3, 15, 12, 1);
    for (let i = 0; i < 9; i++) f(a, 2 + i * 0.35, 18 + i, 14 - i * 0.7, 1);
    f(c, 5, 20, 8, 3);
    f('rgba(255,255,255,.5)', 4, 19, 1, 6);
    f('rgba(20,10,50,.2)', 12, 18, 3, 8);
  },
  cup(f, a, b, c) {
    f('#ffffff', 3, 9, 12, 2);
    f('#d8dce6', 3, 11, 12, 1);
    for (let i = 0; i < 15; i++) f(a, 4 + i * 0.14, 12 + i, 10 - i * 0.28, 1);
    f(b, 4, 15, 10, 6);
    f(c, 6, 16, 6, 3);
    f('#ffffff', 7, 19, 4, 1);
    f('rgba(255,255,255,.5)', 5, 12, 1, 14);
    f('rgba(20,10,50,.18)', 11, 12, 2, 15);
  },
  pudding(f, a, b, c) {
    f('#ffffff', 3, 16, 12, 2);
    f(c, 5, 16, 8, 1);
    for (let i = 0; i < 9; i++) f(i > 5 ? b : a, 4 + i * 0.25, 18 + i, 10 - i * 0.5, 1);
    f('rgba(255,255,255,.7)', 5, 18, 1, 7);
  },
  bagged(f, a, b, c) {
    for (let x = 2; x < 16; x += 2) f(a, x, 5, 1, 1);
    f(a, 2, 6, 14, 20);
    f('rgba(255,255,255,.4)', 2, 6, 14, 2);
    f(b, 3, 10, 12, 6);
    f(c, 5, 18, 5, 4);
    f(c, 9, 20, 4, 4);
    f('rgba(255,255,255,.45)', 3, 9, 1, 15);
    f('rgba(20,10,50,.18)', 13, 6, 3, 20);
    for (let x = 2; x < 16; x += 2) f(a, x, 26, 1, 1);
  },
  boxed(f, a, b, c) {
    f(a, 3, 10, 12, 17);
    f(b, 3, 13, 12, 5);
    f(c, 5, 20, 3, 5);
    f(c, 10, 20, 3, 5);
    f('rgba(255,255,255,.4)', 3, 10, 12, 1);
    f('rgba(20,10,50,.18)', 13, 10, 2, 17);
  },
  flat(f, a, b, c) {
    f(a, 1, 14, 16, 13);
    f('rgba(255,255,255,.4)', 1, 14, 16, 2);
    f(b, 2, 17, 9, 4);
    f(c, 11, 19, 5, 6);
    f('rgba(20,10,50,.15)', 1, 25, 16, 2);
  },
  tin(f, a, b, c) {
    f('#dfe6f0', 2, 17, 14, 2);
    f('#8a94a8', 7, 16, 4, 1);
    f(a, 2, 19, 14, 7);
    f(b, 6, 20, 6, 5);
    f(c, 7, 21, 1, 1);
    f(c, 10, 21, 1, 1);
    f(b, 6, 19, 1, 1);
    f(b, 11, 19, 1, 1);
    f('#aab4c8', 2, 26, 14, 1);
    f('rgba(255,255,255,.5)', 3, 19, 1, 7);
  },
  stick(f, a, b, c) {
    f(a, 6, 7, 6, 14);
    f('rgba(255,255,255,.5)', 7, 8, 1, 11);
    f(b, 6, 7, 6, 4);
    f(c, 9, 13, 2, 2);
    f('#e8c890', 8, 21, 2, 6);
  },
  mag(f, a, b, c) {
    f('#e8e0d0', 3, 4, 13, 23);
    f(a, 2, 4, 13, 23);
    f(b, 3, 5, 11, 4);
    f('#ffffff', 4, 6, 7, 2);
    f(c, 5, 12, 7, 9);
    f(b, 6, 14, 5, 5);
    f('#ffffff', 3, 23, 8, 1);
    f('#ffffff', 3, 25, 5, 1);
  },
  tall(f, a, b, c) {
    f(c, 8, 3, 2, 5);
    f(c, 6, 3, 3, 1);
    for (let i = 0; i < 17; i++) f(i & 1 ? a : b, 6 + (i > 11 ? 1 : 0), 8 + i, i > 11 ? 4 : 6, 1);
    f('#dfe6f0', 8, 25, 2, 2);
  },
};
// eat: 1 能在窗边吃 2 要先泡
const GOODS = {
  greentea: ['bottle', '#8fb84a', '#f4f8e0', '#3f7a3a', '绿茶', '微苦，回甘。深夜的朋友', 1],
  barley: ['bottle', '#b8763a', '#fff0d0', '#d9503f', '麦茶', '没有咖啡因，但你还是不会睡', 1],
  cola: ['bottle', '#4a2420', '#e8303f', '#ffffff', '可乐', '写代码专用燃料', 1],
  ramune: ['bottle', '#a8e8f0', '#4fb8e8', '#2f7ab8', '弹珠汽水', '摇一摇，弹珠叮当响', 1],
  coffee: ['can', '#3a2a28', '#e8c070', '#ffffff', '热罐装咖啡', '揣在口袋里能暖手', 1],
  beer: ['can', '#f4c03f', '#ffffff', '#d9402f', '啤酒', '泡沫是下班的形状', 1],
  sour: ['can', '#f8f070', '#ffffff', '#7fc040', '柠檬沙瓦', '酸得眯起一只眼', 1],
  berry: ['carton', '#ff9ab8', '#ffd0dc', '#e8405f', '草莓牛奶', '粉红色的味道', 1],
  milk: ['carton', '#5fa8e8', '#d8ecff', '#ffffff', '牛奶', '小花也想喝，但它不能喝', 1],

  salmon: ['onigiri', '#ff9a6a', '#ffffff', '#ff7a4a', '三文鱼饭团', '一二三，照着数字撕开', 1],
  plum: ['onigiri', '#e8506f', '#ffd0d8', '#c83050', '梅子饭团', '酸！但是停不下来', 1],
  mentai: ['onigiri', '#ff6a5a', '#ffe0b0', '#e8402f', '明太子饭团', '最后一个，被你抢到了', 1],
  egg: ['sando', '#ffd84f', '#ffeca0', '#ffb84a', '鸡蛋三明治', '软得像枕头', 1],
  katsu: ['sando', '#c98a3f', '#8a4a24', '#e8402f', '猪排三明治', '明天一定会赢', 1],
  karaage: ['bento', '#d98a3a', '#7fb84a', '#ffd84f', '炸鸡便当', '半夜十二点贴了半价', 1],
  soba: ['bento', '#8a6a58', '#4a3a38', '#7fb84a', '荞麦凉面', '吸溜一声，全店都听见', 1],
  pudding: ['pudding', '#ffdc7a', '#8a4a20', '#e8a03f', '焦糖布丁', '倒扣在盘子里，会晃', 1],
  cake: ['pudding', '#fff4ea', '#ff9ab0', '#e8304a', '草莓蛋糕', '一个人也要吃蛋糕', 1],

  shoyu: ['cup', '#fff4e0', '#d9402f', '#ffd23f', '酱油杯面', '去窗边泡，最好吃', 2],
  seafood: ['cup', '#f4faff', '#3f8fd0', '#ff9ab0', '海鲜杯面', '里面真的有小章鱼', 2],
  curry: ['cup', '#fff0d0', '#c9802f', '#7a3a18', '咖喱杯面', '穿白衬衫的人请小心', 2],
  spicy: ['cup', '#3a1420', '#e8202f', '#ffb03f', '地狱辣杯面', '包装上写着：后果自负', 2],
  udon: ['bowl', '#8a3a24', '#f4e0b0', '#ffb84a', '油豆腐乌冬', '那片油豆腐要最后吃', 2],
  chips: ['bagged', '#ffc83f', '#e8402f', '#fff0b0', '薯片', '打开就是空气，再往下是薯片', 1],
  shrimp: ['bagged', '#e8404a', '#ffffff', '#ffb08a', '虾条', '咔滋咔滋，停不下来', 1],
  nori: ['bagged', '#3a6a4a', '#fff4d0', '#e8d090', '海苔仙贝', '一定会掉渣在键盘里', 1],
  choco: ['boxed', '#c8283a', '#fff0e0', '#6a3420', '巧克力棒', '适合两个人分，也适合不分', 1],

  tuna: ['tin', '#3f7fc8', '#fff4e4', '#3a2430', '金枪鱼猫罐头', '小花最爱的口味，没有之一', 0],
  chicken: ['tin', '#e8a03f', '#fff4e4', '#3a2430', '鸡肉猫罐头', '小花第二爱的口味', 0],
  churu: ['boxed', '#ff8aa8', '#ffffff', '#ffd070', '猫条', '在猫的世界里，这是硬通货', 0],
  umbrella: ['tall', '#e8f4ff', '#b8d8f0', '#ffffff', '透明雨伞', '全东京最常被拿错的东西', 0],
  battery: ['flat', '#2f3444', '#ffb03f', '#c8ccd8', '五号电池', '对讲机快没电了吧', 0],
  warmer: ['flat', '#ff8a4a', '#ffffff', '#ffe0b0', '暖宝宝', '贴在键盘下面，手不冷', 0],
  bandage: ['boxed', '#f4faf4', '#4fb88a', '#e8506f', '创可贴', '有猫的人都需要', 0],
  socks: ['flat', '#5f8ad0', '#ffffff', '#ffd84f', '条纹袜子', '便利店的袜子意外地好穿', 0],
  tape: ['flat', '#8a8f9c', '#ffffff', '#4a4e5a', '电工胶带', '没有它修不好的东西', 0],

  comic: ['mag', '#e8402f', '#ffd23f', '#3a4a8a', '周刊漫画', '等了一周，三分钟看完', 0],
  catmag: ['mag', '#7fc8a8', '#ffffff', '#f0a04b', '猫咪月刊', '封面猫长得有点像小花', 0],
  carmag: ['mag', '#2a2f4a', '#ff6a2f', '#e8e8f0', '湾岸赛车志', '本期特辑：涩谷路口的三台车', 0],
  hack: ['mag', '#1a1f1f', '#4dffb8', '#2f5a4a', '电波与黑客', '第 7 期：B7 的秘密', 0],
  travel: ['mag', '#5fb8e8', '#ffffff', '#ff8a5f', '温泉旅行', '看看就当去过了', 0],
  gravure: ['mag', '#ffb8c8', '#ffffff', '#8a5fb8', '甜点手帖', '半夜不要翻开', 0],

  soda: ['stick', '#7fd8f0', '#a8ecff', '#ffffff', '苏打冰棍', '木棍上写着：再来一根！', 1],
  redbean: ['stick', '#9a5a5a', '#b87a78', '#5a2a30', '红豆雪糕', '硬得可以敲钉子', 1],
  mochi: ['pudding', '#ffffff', '#f4ecf8', '#ff9ab8', '麻薯冰淇淋', '一盒两个，分给谁好呢', 1],
  vanilla: ['pudding', '#fff8e0', '#d9a860', '#8a5a30', '香草冰淇淋', '下雨天吃冰，懂的都懂', 1],
  matcha: ['pudding', '#a8c86a', '#6a8a3a', '#ffffff', '抹茶冰淇淋', '绿得很认真', 1],
  corn: ['stick', '#ffb84a', '#fff4d0', '#d9802f', '芒果冰棒', '冬天的夏天', 1],
};
// 每个货架上摆什么，一行三样
const RACKS = {
  drinks: {
    n: '冷藏饮料',
    bg: '#dff2ff',
    row: ['greentea', 'barley', 'cola', 'ramune', 'berry', 'milk', 'coffee', 'beer', 'sour'],
  },
  fresh: {
    n: '便当和饭团',
    bg: '#fff6e6',
    row: ['salmon', 'plum', 'mentai', 'egg', 'katsu', 'pudding', 'karaage', 'soba', 'cake'],
  },
  snack: {
    n: '泡面和零食',
    bg: '#fff0dc',
    row: ['shoyu', 'seafood', 'curry', 'spicy', 'udon', 'choco', 'chips', 'shrimp', 'nori'],
  },
  daily: {
    n: '日用品和猫粮',
    bg: '#eef4f4',
    row: ['tuna', 'chicken', 'churu', 'umbrella', 'battery', 'warmer', 'bandage', 'socks', 'tape'],
  },
  mags: { n: '杂志架', bg: '#e6e0f4', row: ['comic', 'catmag', 'carmag', 'hack', 'travel', 'gravure'] },
  ice: { n: '冰柜', bg: '#d8f0ff', row: ['soda', 'redbean', 'corn', 'mochi', 'vanilla', 'matcha'] },
};
// 关东煮
const ODEN = [
  ['萝卜', 'daikon', '炖了七个小时，筷子一碰就断'],
  ['鸡蛋', 'egg', '蛋黄把汤染成金色'],
  ['竹轮', 'chikuwa', '从洞里能看见店员'],
  ['魔芋', 'konjac', '怎么夹都会滑走'],
  ['福袋', 'purse', '里面是一块年糕'],
  ['牛筋串', 'beef', '慢慢嚼，不着急'],
  ['鱼饼', 'hanpen', '白白软软，像一小块云'],
  ['海带结', 'kelp', '打了结，心事也打了结'],
];
// 扭蛋：地下室、街上和家里见过的东西
const FIGS = [
  ['招财小花', '举着左爪，据说招的是罐头'],
  ['白衣怪盗', '月光下的披风。他留了张卡片'],
  ['忍者', '蹲在屋檐上，一动不动'],
  ['漂移小车', '往后一拉会自己甩尾'],
  ['树莓派', '小黑盒，指示灯居然会亮'],
  ['饭团君', '便利店吉祥物，表情很坚定'],
  ['章鱼烧', '头上顶着一片木鱼花'],
  ['金色小花', '隐藏款！店员看了一眼，点了点头'],
];

const goodC = new Map();
function goodSprite(id) {
  let c = goodC.get(id);
  if (c) return c;
  const g = canvas(GOOD_W, GOOD_H);
  if (id === 'oden') {
    const f = art(g);
    for (let i = 0; i < 13; i++) f(i < 2 ? '#e8edf4' : '#fffaf0', 3 + i * 0.2, 14 + i, 12 - i * 0.4, 1);
    f('#e8a85a', 4, 14, 10, 2);
    f('#d9402f', 4, 19, 10, 4);
    f('#fff0c0', 7, 20, 4, 2);
    f('#f4ead0', 4, 11, 5, 4);
    f('#e0b080', 9, 10, 4, 5);
    f('#c98a4a', 11, 5, 1, 9);
  } else {
    const [k, a, b, c2] = GOODS[id];
    PACK[k](art(g), a, b, c2);
  }
  edge(g, [40, 26, 54, 235]);
  goodC.set(id, (c = g.canvas));
  return c;
}
// 给小图标加一圈深色边
function edge(g, col) {
  const { width: w, height: h } = g.canvas,
    a = g.getImageData(0, 0, w, h),
    b = g.createImageData(w, h);
  b.data.set(a.data);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a.data[(y * w + x) * 4 + 3] > 90;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)))
        b.data.set(col, (y * w + x) * 4);
  g.putImageData(b, 0, 0);
}
const goodName = (id) => (id === 'oden' ? '关东煮' : GOODS[id][4]);
const edible = (id) => id === 'oden' || !!GOODS[id][6];
const isCup = (id) => id !== 'oden' && GOODS[id][6] === 2;

// ---------- 袋子：带回家的东西 ----------
const BAG_KEY = 'tokyo-bag',
  BAG_MAX = 30;
const bag = { list: [], figs: [], visits: 0, read: 0 };
try {
  const d = JSON.parse(localStorage.getItem(BAG_KEY)) || {};
  bag.list = (d.list || []).filter((k) => k === 'oden' || GOODS[k]).slice(-BAG_MAX);
  bag.figs = (d.figs || []).filter((n) => FIGS[n]);
  bag.visits = +d.visits || 0;
  bag.rides = +d.rides || 0;
  bag.read = +d.read || 0; /* 小克的信：1 刚读过 2 萝卜也吃了 */
} catch {}
function saveBag() {
  try {
    localStorage.setItem(BAG_KEY, JSON.stringify(bag));
  } catch {}
}
function takeFromBag(ok) {
  const i = bag.list.findIndex(ok);
  if (i < 0) return null;
  const [id] = bag.list.splice(i, 1);
  saveBag();
  return id;
}

// 扭蛋小人，16x18
const figC = new Map();
function figSprite(n) {
  let c = figC.get(n);
  if (c) return c;
  const g = canvas(16, 18),
    f = art(g);
  if (n === 0 || n === 7) {
    const w = n ? '#ffd84f' : '#fff8ec',
      o = n ? '#ffb82f' : '#f0a04b',
      k = n ? '#e89a1f' : '#4a4048';
    f(k, 3, 3, 2, 2);
    f(o, 10, 3, 2, 2);
    f(w, 3, 5, 9, 6);
    f(k, 3, 5, 3, 3);
    f(o, 9, 5, 3, 3);
    f('#3a2430', 5, 7, 1, 2);
    f('#3a2430', 9, 7, 1, 2);
    f('#ff8a9a', 7, 9, 1, 1);
    f(w, 3, 11, 10, 6);
    f('#e8304a', 4, 11, 8, 1);
    f('#ffd23f', 7, 12, 2, 2);
    f(w, 12, 4, 2, 6);
    f(o, 10, 14, 3, 3);
  } else if (n === 1) {
    f('#fdfdff', 3, 3, 9, 3);
    f('#4f7ad0', 3, 5, 9, 1);
    f('#fdfdff', 1, 6, 13, 1);
    f('#ffdcbc', 5, 7, 5, 3);
    f('#cfe4ff', 8, 7, 2, 2);
    f('#fdfdff', 3, 10, 9, 7);
    f('#d8def0', 1, 11, 2, 6);
    f('#d8def0', 12, 11, 2, 6);
    f('#4f7ad0', 6, 10, 3, 5);
    f('#e8405f', 7, 10, 1, 4);
  } else if (n === 2) {
    f('#2f3a5a', 4, 3, 8, 7);
    f('#ffdcbc', 5, 6, 6, 2);
    f('#1a1420', 6, 6, 1, 2);
    f('#1a1420', 9, 6, 1, 2);
    f('#c8ccd8', 4, 4, 8, 1);
    f('#e8402f', 11, 9, 4, 2);
    f('#2f3a5a', 3, 10, 9, 5);
    f('#1f2840', 2, 15, 11, 2);
    f('#c8ccd8', 13, 3, 1, 8);
  } else if (n === 3) {
    f('#ff7a2f', 1, 10, 14, 4);
    f('#ff7a2f', 4, 7, 7, 3);
    f('#8fd8f0', 5, 8, 2, 2);
    f('#8fd8f0', 8, 8, 2, 2);
    f('#3a2a50', 1, 12, 14, 1);
    f('#1a1420', 3, 13, 3, 3);
    f('#1a1420', 10, 13, 3, 3);
    f('#fff4c0', 14, 10, 1, 2);
    f('#3a2a50', 0, 7, 2, 1);
  } else if (n === 4) {
    f('#2a2a34', 2, 8, 12, 8);
    f('#4a4a58', 2, 8, 12, 2);
    f('#e8305f', 6, 11, 3, 3);
    f('#5fd07a', 6, 10, 1, 1);
    f('#5fd07a', 8, 10, 1, 1);
    f('#4dffb8', 12, 14, 1, 1);
  } else if (n === 5) {
    for (let i = 0; i < 12; i++) f('#ffffff', 7 - i * 0.5, 4 + i, 2 + i, 1);
    f('#2a3438', 5, 12, 6, 4);
    f('#3a2430', 5, 9, 1, 2);
    f('#3a2430', 10, 9, 1, 2);
    f('#ffb0b8', 4, 11, 1, 1);
    f('#ffb0b8', 11, 11, 1, 1);
    f('#3a2430', 5, 16, 2, 2);
    f('#3a2430', 9, 16, 2, 2);
  } else {
    for (let y = -5; y <= 5; y++) {
      const w = Math.sqrt(30 - y * y);
      f(y > 1 ? '#c97a34' : '#e8a04a', 8 - w, 11 + y, w * 2, 1);
    }
    f('#6a2f1c', 4, 6, 8, 3);
    f('#f4e0b0', 6, 4, 5, 2);
    f('#5a9a4a', 5, 7, 1, 1);
    f('#5a9a4a', 10, 7, 1, 1);
    f('#3a2430', 6, 11, 1, 2);
    f('#3a2430', 10, 11, 1, 2);
    f('#e8505f', 8, 13, 1, 1);
  }
  edge(g, [44, 28, 48, 240]);
  figC.set(n, (c = g.canvas));
  return c;
}

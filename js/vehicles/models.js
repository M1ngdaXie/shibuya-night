// 体素汽车的外形与配色

// 体素汽车：用公式描述车身，再从任意角度投影成像素图，所以漂移时能平滑转身
const CARLEN = { coupe: 30, sedan: 30, taxi: 30, police: 30, van: 27, bus: 54, truck: 44 };

const CARTOP = { coupe: 11, sedan: 11, taxi: 13, police: 13, van: 14, bus: 18, truck: 19 };

// a 车身，b 副色，n 底盘霓虹
const COUPES = [
  { a: '#ff7a1f', b: '#17142b', n: '#ff4f9a' },
  { a: '#7a3fe0', b: '#4dffb8', n: '#4dffb8' },
  { a: '#e8ecff', b: '#d6263f', n: '#3fe0ff', st: 1 },
  { a: '#1fa8e8', b: '#e8ecff', n: '#3fe0ff', st: 1 },
  { a: '#d6263f', b: '#17142b', n: '#ff3b4e' },
  { a: '#2b2d4a', b: '#ff4f9a', n: '#ff4f9a', st: 1 },
  { a: '#ffd21f', b: '#17142b', n: '#a46bff' },
  { a: '#2fbf7a', b: '#e8ecff', n: '#4dffb8' },
];

const SEDANS = [
  { a: '#e4e2f2', b: '#8a86b4' },
  { a: '#4a4d72', b: '#2a294c' },
  { a: '#7f8bb0', b: '#4e5a84' },
  { a: '#8a2f4a', b: '#4a1c30' },
];

const TAXIS = [
  { a: '#ffc93a', b: '#1f6f4a' },
  { a: '#26284a', b: '#ffd23f' },
];

const VANS = [
  { a: '#f0eef8', b: '#ff7a4f' },
  { a: '#8fd0c4', b: '#f0eef8' },
  { a: '#f2b8c6', b: '#f0eef8' },
];

const BUS = { a: '#e2f0e4', b: '#2b8f72' },
  TRUCK = { a: '#3a3f8f', b: '#ffd23f', n: '#a46bff' };

const GLASS = '#1a2148',
  GLINT = '#5f7fc0',
  TIRE = '#0c0a18',
  RIM = '#c9cde6',
  DARK = '#191630';

// 公交车
function busVoxel(p) {
  const { c, brake, W, u, z, av, nose, rear } = p,
    top = CARTOP.bus;
  if (z < 3) return DARK;
  if (z >= top) return null;
  if (z >= top - 1) return av < 4 && u < 8 && u > -10 ? '#b9c9c4' : c.a;
  if (nose) {
    if (z > 4 && z < 6.5 && av > 4.5) return '!#fff6d0';
    if (z > 14 && av < 6) return '!#ffb03f';
    if (z > 7 && z <= 14) return av > 7 ? c.a : GLASS;
  }
  if (rear) {
    if (z > 4 && z < 7 && av > 5.5) return brake ? '!#ff3b4e' : '#a32440';
    if (z > 10 && z < 15 && av < 6) return GLASS;
  }
  if (z > 8.5 && z < 14 && av > W - 1 && !nose && !rear) return Math.abs(u % 8) < 1 ? c.a : '!#ffe3a0';
  return z < 6 ? c.b : z < 7.5 ? '#ff8a5c' : c.a;
}

// 满身彩灯的装饰卡车
function truckVoxel(p) {
  const { c, brake, L, W, u, v, z, av, nose, rear } = p,
    top = CARTOP.truck;
  if (z < 3) return DARK;
  if (u > L - 11) {
    if (z >= 15)
      return z < 18 && u > L - 9 && u < L - 6 && av < 7 ? (Math.floor(v) & 1 ? '!#ff4f9a' : '!#3fe0ff') : null;
    if (nose) {
      if (z > 4 && z < 7 && av > 4) return '!#fff6d0';
      if (z > 3 && z < 8) return Math.floor(z) & 1 ? '#e8ecff' : '#8a8cab';
      if (z > 9 && z < 14 && av < 7) return GLASS;
    }
    if (av > W - 1 && z > 9 && z < 13 && u > L - 7) return GLASS;
    return z < 5 ? '#e8ecff' : c.a;
  }
  if (u > L - 12.5) return z < 5 ? DARK : null;
  if (z >= top - 1) return z < top ? '#5a5fb8' : null;
  if (rear) {
    if (z < 6 && av > 3) return brake ? '!#ff3b4e' : '!#c02a48';
    return Math.floor(v) === 0 ? DARK : '#4a4fa8';
  }
  if (av > W - 1) {
    if (z < 5) return Math.floor(u / 2) & 1 ? '!#ffd23f' : '!#ff4f9a';
    if (z > 16.5) return Math.floor(u / 2) & 1 ? '!#3fe0ff' : '#23265e';
    const d = Math.hypot(u + 5, z - 11);
    if (d < 4) return '!#ff5f4e'; // 车厢上的旭日与浪
    if (z < 8 + Math.sin(u * 0.7) * 1.5) return '#5fc8f0';
    return '#2a2d72';
  }
  return '#4a4fa8';
}

// 面包车
function vanVoxel(p) {
  const { c, brake, L, W, u, z, au, av, nose, rear } = p;
  if (z >= 14) return null;
  if (u > 8 && z > 6 + (L - u) * 1.8) return null;
  if (z < 2.5) return DARK;
  if (nose) {
    if (z > 3 && z < 5.5 && av > 3.5) return '!#fff6d0';
    return z < 3.5 ? DARK : c.a;
  }
  if (rear) {
    if (z > 4 && z < 8 && av > 5.3) return brake ? '!#ff3b4e' : '#a32440';
    if (z > 8 && z < 12 && av < 5.5) return GLASS;
    if (z > 3 && z < 5 && av < 2) return '#f4f0c0';
  }
  if (z > 7.5 && z < 12) {
    if (u > 8) return av > 5.8 ? c.a : GLASS;
    if (av > W - 1) return au > 11 || Math.abs(u - 2) < 0.8 || Math.abs(u + 6) < 0.8 ? c.a : GLASS;
  }
  return z < 5 ? c.b : c.a;
}

// 轿车、跑车、出租车、警车
function carVoxel(p) {
  const { t, c, brake, L, W, u, v, z, au, av, nose, rear } = p;
  const sport = t === 'coupe',
    belt = sport ? 5.4 : 6;
  if (au > L - 2 && av > W - 1.4) return null; // 圆角
  if (z < 2) return DARK;
  if (z < belt) {
    if (t === 'police' && z < 4.2 && !nose && !rear)
      return av > W - 1 && z > 2.6 && z < 3.6 && au < 6 ? '#e8ecff' : c.b;
    if (u > 6 && z > belt - 0.9 - (u - 6) * 0.1 && u > L - 3) return null;
    if (nose) {
      if (z > 2.9 && av > 3) return '!#fff8dc';
      return z < 3.6 && av < 3 ? DARK : c.a;
    }
    if (rear) {
      if (z > 2.9 && z < 5 && av > 2.4) return brake ? '!#ff3b4e' : '#c02a48';
      if (av < 2) return '#f4f0c0';
      return c.a;
    }
    if (av > W - 1) {
      if (sport && !c.st && z > 2.4 && z < 3.6 && au < 6) return c.b; // 侧裙线
      if (t === 'taxi' && z > 3 && z < 4.4) return c.b;
      if (Math.abs(u - 2.5) < 0.5 && z > 3) return DARK;
    }
    if (z > belt - 1.6) {
      // 引擎盖与后备箱
      if (sport && c.st && av < 2 && av > 0.6) return c.b;
      if (sport && c.hood && u > 5 && av < 4.6) return c.b; // 深色引擎盖
    }
    return c.a;
  }
  if (sport && u < -L + 3.4) {
    // 大尾翼
    if (z >= 8 && z < 9.2) return av > 6 ? DARK : c.a;
    return z < 8 && av > 3.6 && av < 4.7 ? DARK : null;
  }
  const h = z - belt,
    roof = sport ? 3.4 : 4;
  if (h > roof + 1 && t === 'police')
    return z < 13 && Math.abs(u + 2) < 1.8 && av < 5.4 ? (av < 1 ? '#e8ecff' : brake ? '!#ff3048' : '#9a1c34') : null; // brake 在警车上表示警灯亮灭
  if (h > roof + 1) return t === 'taxi' && z < 13 && Math.abs(u + 2) < 1.6 && av < 3 ? '!#aef6ff' : null;
  if (u > (sport ? 6 : 6.5) - h * 1.15 || u < (sport ? -10.5 : -11) + h * 0.7 || av > 6 - h * 0.35) return null;
  if (h > roof) return sport && c.st && av < 2 && av > 0.6 ? c.b : c.a;
  if (Math.abs(u + 2.5) < 0.6 && av > 4) return c.a;
  return Math.abs(u - v * 0.5 - 2 + h) < 0.8 ? GLINT : GLASS;
}

const BODY = { bus: busVoxel, truck: truckVoxel, van: vanVoxel };

// 返回 (u 前后, v 左右, z 高) 处的颜色；'!' 开头表示自发光；null 表示空
function voxel(t, c, brake, u, v, z) {
  const L = CARLEN[t] / 2,
    av = Math.abs(v),
    au = Math.abs(u),
    big = t === 'bus' || t === 'truck',
    W = big ? 8 : 7;
  if (av > W || au > L) return null;
  // 车轮
  const wx = t === 'van' ? 8 : big ? L - 9 : 9,
    rr = big ? 3.4 : 2.9,
    wr = Math.hypot(au - wx, z - rr + 0.4);
  if (av > W - 2.4 && wr < rr)
    return wr < rr - 1.3 ? (t === 'coupe' ? (c.b === '#17142b' ? '#ffd98a' : RIM) : '#8a8cab') : TIRE;
  if (z < 1) return null;
  if (av > W - 2.4 && wr < rr + 0.7) return DARK; // 轮拱
  const nose = u > L - 1.6,
    rear = u < -L + 1.6;
  return (BODY[t] || carVoxel)({ t, c, brake, L, W, u, v, z, au, av, nose, rear });
}

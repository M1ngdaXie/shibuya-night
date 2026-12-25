// 寄给房间主人的信：标准 OpenPGP 格式（RFC 4880 / 6637），用主人的公钥加密，只有主人的私钥能打开。
// 这里只放加密用的那把子钥，不含姓名和邮箱；信封上也不写收件人编号。
const OWNER = {
  point: '760e67cbbc83d406ad3923f47778fc0e4928708b41bffbd8f88aae7693991074',
  fpr: '84a4a0a8bc806bf78a12e334c338d9194dcff7f6',
  oid: '2b060104019755010501',
  hash: 8,
  sym: 7,
  until: 1841222127,
};
const hexed = (h) => Uint8Array.from(h.match(/../g), (x) => parseInt(x, 16)),
  join = (...a) => {
    const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0));
    let i = 0;
    for (const x of a) {
      out.set(x, i);
      i += x.length;
    }
    return out;
  };
// 新式包头：标签加长度
function pgpPacket(tag, body) {
  const n = body.length,
    len =
      n < 192
        ? [n]
        : n < 8384
          ? [((n - 192) >> 8) + 192, (n - 192) & 255]
          : [255, n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  return join([0xc0 | tag, ...len], body);
}
// OpenPGP 用 CFB，浏览器没有，用单块 AES 拼出来
async function aesCfb(key, data) {
  const k = await crypto.subtle.importKey('raw', key, 'AES-CBC', false, ['encrypt']),
    zero = new Uint8Array(16),
    out = new Uint8Array(data.length);
  let last = zero;
  for (let i = 0; i < data.length; i += 16) {
    const pad = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv: zero }, k, last)),
      n = Math.min(16, data.length - i);
    for (let j = 0; j < n; j++) out[i + j] = data[i + j] ^ pad[j];
    last = out.slice(i, i + 16);
  }
  return out;
}
async function pgpSeal(text, to = OWNER) {
  const c = crypto.subtle,
    session = crypto.getRandomValues(new Uint8Array(32)),
    oid = hexed(to.oid);
  // 一次性的钥匙对，和主人的公钥算出共享秘密
  const peer = await c.importKey('raw', hexed(to.point), 'X25519', false, []),
    mine = await c.generateKey('X25519', true, ['deriveBits']),
    shared = new Uint8Array(await c.deriveBits({ name: 'X25519', public: peer }, mine.privateKey, 256)),
    point = new Uint8Array(await c.exportKey('raw', mine.publicKey));
  const hash = { 8: 'SHA-256', 9: 'SHA-384', 10: 'SHA-512' }[to.hash],
    size = { 7: 16, 8: 24, 9: 32 }[to.sym],
    param = join(
      [oid.length],
      oid,
      [18, 3, 1, to.hash, to.sym],
      new TextEncoder().encode('Anonymous Sender    '),
      hexed(to.fpr),
    ),
    kek = new Uint8Array(await c.digest(hash, join([0, 0, 0, 1], shared, param))).slice(0, size);
  // 会话钥匙：算法编号、钥匙、校验和，补齐到 8 的倍数再包起来
  const sum = session.reduce((a, b) => a + b, 0) & 0xffff,
    padded = join([9], session, [sum >> 8, sum & 255], new Uint8Array(5).fill(5)),
    wrapKey = await c.importKey('raw', kek, 'AES-KW', false, ['wrapKey']),
    load = await c.importKey('raw', padded, { name: 'HMAC', hash: 'SHA-256' }, true, ['sign']),
    wrapped = new Uint8Array(await c.wrapKey('raw', load, wrapKey, 'AES-KW'));
  const head = pgpPacket(1, join([3], new Uint8Array(8), [18, 0x01, 0x07, 0x40], point, [wrapped.length], wrapped));
  // 正文，末尾带防篡改校验
  const pre = crypto.getRandomValues(new Uint8Array(16)),
    plain = join(
      pre,
      pre.slice(14),
      pgpPacket(11, join([0x62, 0, 0, 0, 0, 0], new TextEncoder().encode(text))),
      [0xd3, 0x14],
    ),
    mdc = new Uint8Array(await c.digest('SHA-1', plain)),
    all = join(head, pgpPacket(18, join([1], await aesCfb(session, join(plain, mdc)))));
  // 装进文字信封
  let crc = 0xb704ce;
  for (const b of all) {
    crc ^= b << 16;
    for (let i = 0; i < 8; i++) crc = crc & 0x800000 ? (crc << 1) ^ 0x1864cfb : crc << 1;
  }
  const b = (u) => btoa(Array.from(u, (x) => String.fromCharCode(x)).join(''));
  return `-----BEGIN PGP MESSAGE-----\n\n${b(all)
    .match(/.{1,64}/g)
    .join('\n')}\n=${b([(crc >> 16) & 255, (crc >> 8) & 255, crc & 255])}\n-----END PGP MESSAGE-----\n`;
}

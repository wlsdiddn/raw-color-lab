/* 여러 장을 한 파일로 묶는 ZIP (압축 없이 저장, JPEG는 이미 압축돼 있어요) */
(function (g) {
  'use strict';
  let T = null;
  function crc32(u8) {
    if (!T) { T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } }
    let c = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) c = T[(c ^ u8[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function dosTime(d) {
    return { t: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), d: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() };
  }
  /* files: [{ name, data: Uint8Array }] → Blob */
  function makeZip(files) {
    const parts = [], central = [], now = dosTime(new Date());
    let off = 0;
    const used = new Set();
    for (const f of files) {
      let name = f.name, k = 1;
      while (used.has(name)) name = f.name.replace(/(\.[^.]+)?$/, m => '-' + (++k) + m);
      used.add(name);
      const nb = new TextEncoder().encode(name), crc = crc32(f.data), sz = f.data.length;
      const h = new Uint8Array(30 + nb.length), v = new DataView(h.buffer);
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint16(8, 0, true);
      v.setUint16(10, now.t, true); v.setUint16(12, now.d, true); v.setUint32(14, crc, true); v.setUint32(18, sz, true); v.setUint32(22, sz, true);
      v.setUint16(26, nb.length, true); v.setUint16(28, 0, true); h.set(nb, 30);
      parts.push(h, f.data);
      const c = new Uint8Array(46 + nb.length), w = new DataView(c.buffer);
      w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x0800, true); w.setUint16(10, 0, true);
      w.setUint16(12, now.t, true); w.setUint16(14, now.d, true); w.setUint32(16, crc, true); w.setUint32(20, sz, true); w.setUint32(24, sz, true);
      w.setUint16(28, nb.length, true); w.setUint32(42, off, true); c.set(nb, 46);
      central.push(c);
      off += h.length + sz;
    }
    const cs = central.reduce((s, c) => s + c.length, 0);
    const e = new Uint8Array(22), ev = new DataView(e.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, cs, true); ev.setUint32(16, off, true);
    return new Blob(parts.concat(central, [e]), { type: 'application/zip' });
  }
  g.ZIP = { makeZip, crc32 };
})(typeof self !== 'undefined' ? self : this);

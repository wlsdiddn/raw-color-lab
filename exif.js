/* RAW 색감 현상소 — 촬영 정보(EXIF) 읽기·쓰기
   RAW(TIFF 구조: ARW·NEF·DNG·CR2·ORF·RW2·PEF 등)와 JPEG에서 날짜·카메라·렌즈·노출·위치를 읽고,
   저장하는 JPEG에 같은 정보를 다시 써 넣어요. 제조사 전용 정보(MakerNote)는 옮기지 않아요. */
(function (g) {
  'use strict';
  const SZ = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8];
  const IFD0_KEEP = new Set([0x010F, 0x0110, 0x0132, 0x013B, 0x8298]);
  const EXIF_KEEP = new Set([0x829A, 0x829D, 0x8822, 0x8827, 0x8830, 0x9003, 0x9004, 0x9010, 0x9011, 0x9012, 0x9201, 0x9202, 0x9204, 0x9205,
    0x9207, 0x9208, 0x9209, 0x920A, 0x9290, 0x9291, 0x9292, 0xA402, 0xA403, 0xA404, 0xA405, 0xA406, 0xA432, 0xA433, 0xA434]);

  function readTiff(u8, base) {
    const len = u8.length;
    if (base + 8 > len) return null;
    const le = u8[base] === 0x49;
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const u16 = o => base + o + 2 <= len ? dv.getUint16(base + o, le) : 0;
    const u32 = o => base + o + 4 <= len ? dv.getUint32(base + o, le) : 0;
    const seen = new Set();
    function ifd(off) {
      const map = new Map();
      if (!off || off < 8 || seen.has(off) || base + off + 2 > len) return { map, next: 0 };
      seen.add(off);
      const n = u16(off);
      if (n > 600) return { map, next: 0 };
      for (let i = 0; i < n; i++) {
        const e = off + 2 + i * 12;
        if (base + e + 12 > len) break;
        const tag = u16(e), type = u16(e + 2), count = u32(e + 4);
        if (type < 1 || type > 12 || count > 1e6) continue;
        const size = SZ[type] * count;
        const vo = size <= 4 ? e + 8 : u32(e + 8);
        if (base + vo + size > len) { map.set(tag, { type, count, bytes: null, off: vo }); continue; }
        map.set(tag, { type, count, bytes: u8.slice(base + vo, base + vo + size), off: vo });
      }
      return { map, next: u32(off + 2 + n * 12) };
    }
    const num = (e, i = 0) => {
      if (!e || !e.bytes) return 0;
      const d = new DataView(e.bytes.buffer, e.bytes.byteOffset, e.bytes.byteLength), t = e.type;
      if (t === 1 || t === 7) return e.bytes[i];
      if (t === 6) return d.getInt8(i);
      if (t === 3) return d.getUint16(i * 2, le);
      if (t === 8) return d.getInt16(i * 2, le);
      if (t === 4) return d.getUint32(i * 4, le);
      if (t === 9) return d.getInt32(i * 4, le);
      if (t === 5) { const b = d.getUint32(i * 8 + 4, le); return b ? d.getUint32(i * 8, le) / b : 0; }
      if (t === 10) { const b = d.getInt32(i * 8 + 4, le); return b ? d.getInt32(i * 8, le) / b : 0; }
      if (t === 11) return d.getFloat32(i * 4, le);
      if (t === 12) return d.getFloat64(i * 8, le);
      return 0;
    };
    const first = ifd(u32(4));
    if (!first.map.size) return null;
    const ifds = [first.map];
    let nx = first.next, k = 0;
    while (nx && k++ < 4) { const r = ifd(nx); if (!r.map.size) break; ifds.push(r.map); nx = r.next; }
    const sub = [];
    for (const m of ifds) {
      const s = m.get(0x014A);
      if (s && s.bytes) for (let i = 0; i < s.count && i < 8; i++) { const r = ifd(num(s, i)); if (r.map.size) sub.push(r.map); }
    }
    const ex = ifd(num(first.map.get(0x8769))).map;
    const gp = ifd(num(first.map.get(0x8825))).map;
    const previews = [];
    for (const m of ifds.concat(sub)) {
      const o = num(m.get(0x0201)), l = num(m.get(0x0202));
      if (o && l > 1000) previews.push({ off: base + o, len: l, w: num(m.get(0x0100)) });
      const c = num(m.get(0x0103));
      if ((c === 6 || c === 7) && m.get(0x0111) && m.get(0x0111).count === 1) {
        const so = num(m.get(0x0111)), sl = num(m.get(0x0117));
        if (so && sl > 1000) previews.push({ off: base + so, len: sl, w: num(m.get(0x0100)) });
      }
    }
    const str = e => e && e.bytes ? new TextDecoder().decode(e.bytes).replace(/\0[\s\S]*$/, '').trim() : '';
    const info = {
      le, ifd0: first.map, exif: ex, gps: gp, previews,
      make: str(first.map.get(0x010F)), model: str(first.map.get(0x0110)), lens: str(ex.get(0xA434)),
      date: str(ex.get(0x9003)) || str(first.map.get(0x0132)),
      exposure: num(ex.get(0x829A)), fnum: num(ex.get(0x829D)), iso: num(ex.get(0x8827)),
      focal: num(ex.get(0x920A)), focal35: num(ex.get(0xA405)), hasGps: gp.size > 2, orient: num(first.map.get(0x0112)) || 1
    };
    return info;
  }

  /* 파일 앞부분(Uint8Array)에서 읽기 */
  function read(u8) {
    try {
      if (u8[0] === 0xFF && u8[1] === 0xD8) {
        let p = 2;
        while (p + 4 < u8.length && u8[p] === 0xFF) {
          const m = u8[p + 1], l = (u8[p + 2] << 8) | u8[p + 3];
          if (m === 0xE1 && u8[p + 4] === 0x45 && u8[p + 5] === 0x78 && u8[p + 6] === 0x69 && u8[p + 7] === 0x66) return readTiff(u8.subarray(0, Math.min(u8.length, p + 2 + l)), p + 10);
          if (m === 0xDA || m === 0xD9) break;
          p += 2 + l;
        }
        return null;
      }
      const a = u8[0], b = u8[1], c = u8[2], d = u8[3];
      const tiff = (a === 0x49 && b === 0x49 && (c === 0x2A || c === 0x52 || c === 0x55)) || (a === 0x4D && b === 0x4D && d === 0x2A);
      if (tiff) return readTiff(u8, 0);
    } catch (e) { /* 못 읽으면 없음 */ }
    return null;
  }

  /* LibRaw가 알려준 정보로 만든 대체 정보 (CR3·RAF처럼 TIFF가 아닌 RAW) */
  function fromMeta(m) {
    if (!m) return null;
    const p2 = n => String(n).padStart(2, '0');
    let date = '';
    const t = m.timestamp instanceof Date ? m.timestamp : null;
    if (t && !isNaN(t) && t.getFullYear() > 1990) date = t.getFullYear() + ':' + p2(t.getMonth() + 1) + ':' + p2(t.getDate()) + ' ' + p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds());
    return { le: true, ifd0: new Map(), exif: new Map(), gps: new Map(), previews: [], synth: true,
      make: String(m.camera_make || '').trim(), model: String(m.camera_model || '').trim(), lens: String(m.lens || '').trim(), date,
      exposure: +m.shutter || 0, fnum: +m.aperture || 0, iso: +m.iso_speed || 0, focal: +m.focal_len || 0, focal35: 0, hasGps: false, orient: 1 };
  }

  /* ---------- 쓰기 ---------- */
  function enc(le) {
    const parts = [];
    return {
      ascii: s => { const b = new TextEncoder().encode(String(s).replace(/[^\x20-\x7e]/g, '') + '\0'); return { type: 2, count: b.length, bytes: b }; },
      short: v => { const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, v, le); return { type: 3, count: 1, bytes: b }; },
      long: v => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, v >>> 0, le); return { type: 4, count: 1, bytes: b }; },
      rat: v => { const b = new Uint8Array(8), d = new DataView(b.buffer); let den = 1; if (v > 0 && v < 1) { den = Math.round(1 / v); d.setUint32(0, 1, le); d.setUint32(4, den, le); } else { d.setUint32(0, Math.round(v * 1000), le); d.setUint32(4, 1000, le); } return { type: 5, count: 1, bytes: b }; },
      und: s => { const b = new TextEncoder().encode(s); return { type: 7, count: b.length, bytes: b }; },
      parts
    };
  }
  function build(info, w, h, opt) {
    opt = opt || {};
    if (!info) return null;
    const le = info.le !== false, E = enc(le);
    const i0 = new Map(), ex = new Map(), gp = new Map();
    for (const [t, e] of info.ifd0) if (IFD0_KEEP.has(t) && e.bytes) i0.set(t, e);
    for (const [t, e] of info.exif) if (EXIF_KEEP.has(t) && e.bytes) ex.set(t, e);
    if (!opt.noGps) for (const [t, e] of info.gps) if (e.bytes && t <= 0x1F) gp.set(t, e);
    if (info.synth) {
      if (info.make) i0.set(0x010F, E.ascii(info.make));
      if (info.model) i0.set(0x0110, E.ascii(info.model));
      if (info.date) { ex.set(0x9003, E.ascii(info.date)); ex.set(0x9004, E.ascii(info.date)); i0.set(0x0132, E.ascii(info.date)); }
      if (info.exposure) ex.set(0x829A, E.rat(info.exposure));
      if (info.fnum) ex.set(0x829D, E.rat(info.fnum));
      if (info.iso) ex.set(0x8827, E.short(Math.min(65535, Math.round(info.iso))));
      if (info.focal) ex.set(0x920A, E.rat(info.focal));
      if (info.lens) ex.set(0xA434, E.ascii(info.lens));
    }
    i0.set(0x0112, E.short(1));
    i0.set(0x0131, E.ascii('RAW Color Lab'));
    ex.set(0x9000, E.und('0232'));
    ex.set(0xA001, E.short(1));
    ex.set(0xA002, E.long(w));
    ex.set(0xA003, E.long(h));
    i0.set(0x8769, E.long(0));
    if (gp.size) { if (!gp.has(0)) gp.set(0, { type: 1, count: 4, bytes: new Uint8Array([2, 3, 0, 0]) }); i0.set(0x8825, E.long(0)); }
    const blocks = [i0, ex].concat(gp.size ? [gp] : []);
    const ifdSize = m => { let s = 2 + m.size * 12 + 4; for (const e of m.values()) if (e.bytes.length > 4) s += e.bytes.length + (e.bytes.length & 1); return s; };
    const offs = []; let o = 8;
    for (const m of blocks) { offs.push(o); o += ifdSize(m); }
    const total = o;
    if (total > 65000) return null;
    i0.set(0x8769, E.long(offs[1]));
    if (gp.size) i0.set(0x8825, E.long(offs[2]));
    const out = new Uint8Array(total), dv = new DataView(out.buffer);
    out[0] = out[1] = le ? 0x49 : 0x4D; dv.setUint16(2, 42, le); dv.setUint32(4, 8, le);
    blocks.forEach((m, bi) => {
      const start = offs[bi], tags = [...m.keys()].sort((a, b) => a - b);
      let p = start, data = start + 2 + tags.length * 12 + 4;
      dv.setUint16(p, tags.length, le); p += 2;
      for (const t of tags) {
        const e = m.get(t);
        dv.setUint16(p, t, le); dv.setUint16(p + 2, e.type, le); dv.setUint32(p + 4, e.count, le);
        if (e.bytes.length <= 4) out.set(e.bytes, p + 8);
        else { dv.setUint32(p + 8, data, le); out.set(e.bytes, data); data += e.bytes.length + (e.bytes.length & 1); }
        p += 12;
      }
      dv.setUint32(p, 0, le);
    });
    const seg = new Uint8Array(4 + 6 + total);
    seg[0] = 0xFF; seg[1] = 0xE1; const L = 2 + 6 + total; seg[2] = L >> 8; seg[3] = L & 255;
    seg.set([0x45, 0x78, 0x69, 0x66, 0, 0], 4); seg.set(out, 10);
    return seg;
  }
  /* 만든 JPEG에 APP1을 끼워 넣기 (SOI 바로 뒤, JFIF APP0가 있으면 그 뒤) */
  function insert(jpg, seg) {
    if (!seg || jpg[0] !== 0xFF || jpg[1] !== 0xD8) return jpg;
    let p = 2;
    if (jpg[2] === 0xFF && jpg[3] === 0xE0) p = 4 + ((jpg[4] << 8) | jpg[5]);
    const out = new Uint8Array(jpg.length + seg.length);
    out.set(jpg.subarray(0, p), 0); out.set(seg, p); out.set(jpg.subarray(p), p + seg.length);
    return out;
  }
  /* 테두리에 쓸 한 줄 정보 */
  function lines(info) {
    if (!info) return null;
    const mk = info.make.replace(/\s+(CORPORATION|CORP\.?|Co\.?,? ?Ltd\.?|IMAGING|Imaging Corp\.)$/i, '').trim();
    let cam = info.model.toUpperCase().startsWith(mk.toUpperCase()) || !mk ? info.model : mk + ' ' + info.model;
    cam = cam.replace(/^NIKON CORPORATION/i, 'NIKON').replace(/^OLYMPUS.*?\s/i, 'OLYMPUS ');
    const sh = info.exposure ? (info.exposure >= 0.5 ? (+info.exposure.toFixed(1)) + 's' : '1/' + Math.round(1 / info.exposure) + 's') : '';
    const set = [info.focal ? Math.round(info.focal * 10) / 10 + 'mm' : '', info.fnum ? 'f/' + (+info.fnum.toFixed(1)) : '', sh, info.iso ? 'ISO ' + Math.round(info.iso) : ''].filter(Boolean).join('   ');
    const top = [cam, info.lens && !/^-+$/.test(info.lens) ? info.lens : ''].filter(Boolean).join('  ·  ');
    if (!top && !set) return null;
    return [top, set];
  }
  g.EXIF = { read, fromMeta, build, insert, lines };
})(typeof self !== 'undefined' ? self : this);

/* RAW 색감 현상소 — 처리 엔진 (Web Worker)
   입력 버퍼: Uint16 RGB. mode 'raw' = 선형 sRGB(카메라 WB 적용), 'disp' = 표시용 sRGB(감마).
   파이프라인: 채널별 1D 톤 테이블(화이트밸런스·노출·톤) → 3D 색 테이블(채도·HSL·LUT·흑백·색조분리) → 비네팅·그레인 */
'use strict';

const N1 = 16384;           // 1D 테이블 크기 (u16 >> 2)
const N3 = 33;              // 3D 테이블 격자
const BASE_EV = -0.4;        // RAW 기본 밝기 보정
const BASE_G = 1.7, BASE_K = 0.85, BASE_P = 0.4;       // RAW 기본 대비(카메라 JPEG 느낌)
const LOG_EV = -0.2;        // RAW → 장면 선형(18% 회색 = 0.18)
const SH_LO = -12, SH_SPAN = 16; // 로그 셰이퍼: 2^-12 ~ 2^4
const D65 = [0.3127, 0.3290];
const PRIM = {
  srgb: [[0.64, 0.33], [0.30, 0.60], [0.15, 0.06]],
  rec2020: [[0.708, 0.292], [0.170, 0.797], [0.131, 0.046]],
  sg3c: [[0.766, 0.275], [0.225, 0.800], [0.089, -0.087]],
  sg3: [[0.730, 0.280], [0.140, 0.855], [0.100, -0.050]],
  vg: [[0.730, 0.280], [0.165, 0.840], [0.100, -0.030]]
};
const ENC = {
  slog3: x => x >= 0.01125 ? (420 + Math.log10((x + 0.01) / 0.19) * 261.5) / 1023 : (x * (171.2102946929 - 95) / 0.01125 + 95) / 1023,
  flog: x => x < 0.00089 ? 8.735631 * x + 0.092864 : 0.344676 * Math.log10(0.555556 * x + 0.009468) + 0.790453,
  flog2: x => x < 0.000889 ? 8.799461 * x + 0.092864 : 0.245281 * Math.log10(5.555556 * x + 0.064829) + 0.384316,
  nlog: x => x < 0.328 ? 650 * Math.cbrt(Math.max(x + 0.0075, 0)) / 1023 : (150 * Math.log(x) + 619) / 1023,
  vlog: x => x < 0.01 ? 5.6 * x + 0.125 : 0.241514 * Math.log10(x + 0.00873) + 0.598206
};
const SPACES = {
  slog3sc: ['slog3', 'sg3c'], slog3: ['slog3', 'sg3'], flog: ['flog', 'rec2020'], flog2: ['flog2', 'rec2020'],
  nlog: ['nlog', 'rec2020'], vlog: ['vlog', 'vg']
};
function rgb2xyz(p) {
  const X = c => c[0] / c[1], Z = c => (1 - c[0] - c[1]) / c[1];
  const m = [[X(p[0]), X(p[1]), X(p[2])], [1, 1, 1], [Z(p[0]), Z(p[1]), Z(p[2])]];
  const w = [X(D65), 1, Z(D65)], inv = inv3(m), s = mul3v(inv, w);
  return m.map(r => r.map((v, i) => v * s[i]));
}
function inv3(m) {
  const [a, b, c] = m[0], [d, e, f] = m[1], [g, h, i] = m[2];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
}
const mul3v = (m, v) => [m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2], m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2], m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]];
const mul3 = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
const MCACHE = {};
function toSpace(key) { return MCACHE[key] || (MCACHE[key] = mul3(inv3(rgb2xyz(PRIM[key])), rgb2xyz(PRIM.srgb))); }
const shEnc = x => x <= 0 ? 0 : cl((Math.log2(x) - SH_LO) / SH_SPAN);
const shDec = s => s <= 0 ? 0 : Math.pow(2, s * SH_SPAN + SH_LO);
function curveAt(C, d) { const f = cl(d) * 256, i = Math.min(255, f | 0), t = f - i; return C[i] + (C[i + 1] - C[i]) * t; }

const HUES = ['red','orange','yellow','green','aqua','blue','purple','magenta'];
const CENTERS = [0,30,60,120,180,225,270,315,360];

const S = { work: null, prev: null, thumb: null, luts: new Map() };

/* ---------- 수학 도우미 ---------- */
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
const oetf = x => x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
const eotf = v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
const sstep = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const shoulder = (x, k) => x <= k ? x : k + (1 - k) * (1 - Math.exp(-(x - k) / (1 - k)));
function ccurve(d, g, p) {
  if (g === 1) return d;
  if (d <= 0) return 0;
  if (d >= 1) return 1;
  return d < p ? p * Math.pow(d / p, g) : 1 - (1 - p) * Math.pow((1 - d) / (1 - p), g);
}

importScripts(new URL('look.js', self.location.href).href);
const norm = self.LOOK.norm;

/* ---------- 1D 톤 ---------- */
function tone(d, P) {
  const sh = P.shadows / 100, hi = P.highlights / 100;
  if (sh) d += sh * 0.24 * 6.75 * d * (1 - d) * (1 - d);
  if (hi) d += hi * 0.24 * 6.75 * d * d * (1 - d);
  d = cl(d);
  if (P.contrast) d = ccurve(d, Math.max(0.3, 1 + P.contrast / 100 * 0.9), 0.45);
  if (P.blacks || P.whites) {
    const bp = -P.blacks / 100 * 0.08, wp = 1 - P.whites / 100 * 0.08;
    d = (d - bp) / (wp - bp);
  }
  d = cl(d);
  if (P.curve) d = curveAt(P.curve, d);
  if (P.fade) { const f = P.fade / 100 * 0.18; d = f + d * (1 - f * 1.25 - f); }
  return cl(d);
}
function wbMults(P) {
  const t = P.temp / 100, n = P.tint / 100;
  const r = Math.pow(2, t * 0.45), b = Math.pow(2, -t * 0.45), g = Math.pow(2, -n * 0.3);
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return [r / L, g / L, b / L];
}
function build1D(mode, P) {
  const T = [new Float32Array(N1), new Float32Array(N1), new Float32Array(N1)];
  const m = wbMults(P);
  const ev = Math.pow(2, P.ev + (mode === 'raw' ? BASE_EV : 0));
  const k = 1 - Math.min(Math.max(P.ev, 0), 1.5) * 0.2;
  for (let c = 0; c < 3; c++) {
    const t = T[c], mc = m[c] * ev;
    for (let i = 0; i < N1; i++) {
      const v = i / (N1 - 1);
      let d;
      if (P._log) {
        t[i] = shEnc(mode === 'raw' ? v * m[c] * Math.pow(2, P.ev + LOG_EV) : eotf(v) * m[c] * Math.pow(2, P.ev));
        continue;
      }
      if (mode === 'raw') {
        d = ccurve(oetf(shoulder(v * mc, BASE_K)), BASE_G, BASE_P);
      } else {
        let x = eotf(v) * mc;
        x = k < 1 ? shoulder(x, k) : Math.min(x, 1);
        d = oetf(x);
      }
      t[i] = tone(d, P);
    }
  }
  return T;
}

/* ---------- 색 ---------- */
function rgb2hsl(r, g, b, o) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d > 1e-7) {
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  o[0] = h; o[1] = s; o[2] = l;
}
function hue2(p, q, t) {
  if (t < 0) t += 1; if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}
function hsl2rgb(h, s, l, o) {
  if (s <= 0) { o[0] = o[1] = o[2] = l; return; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, hh = h / 360;
  o[0] = hue2(p, q, hh + 1 / 3); o[1] = hue2(p, q, hh); o[2] = hue2(p, q, hh - 1 / 3);
}
function sampleLut(L, r, g, b, o) {
  const N = L.N, D = L.data;
  const nr = cl((r - L.min[0]) / (L.max[0] - L.min[0])) * (N - 1);
  const ng = cl((g - L.min[1]) / (L.max[1] - L.min[1])) * (N - 1);
  const nb = cl((b - L.min[2]) / (L.max[2] - L.min[2])) * (N - 1);
  if (L.kind === 1) {
    const f = (x, c) => { let i = x | 0; if (i >= N - 1) i = N - 2; const t = x - i; return D[i * 3 + c] * (1 - t) + D[(i + 1) * 3 + c] * t; };
    o[0] = f(nr, 0); o[1] = f(ng, 1); o[2] = f(nb, 2); return;
  }
  trilinear(D, N, nr, ng, nb, o);
}
function trilinear(D, N, fr, fg, fb, o) {
  let ir = fr | 0, ig = fg | 0, ib = fb | 0;
  if (ir >= N - 1) ir = N - 2; if (ig >= N - 1) ig = N - 2; if (ib >= N - 1) ib = N - 2;
  const dr = fr - ir, dg = fg - ig, db = fb - ib;
  const sR = 3, sG = N * 3, sB = N * N * 3;
  const i000 = ib * sB + ig * sG + ir * sR;
  for (let c = 0; c < 3; c++) {
    const a = i000 + c;
    const c00 = D[a] + (D[a + sR] - D[a]) * dr;
    const c10 = D[a + sG] + (D[a + sG + sR] - D[a + sG]) * dr;
    const c01 = D[a + sB] + (D[a + sB + sR] - D[a + sB]) * dr;
    const c11 = D[a + sB + sG] + (D[a + sB + sG + sR] - D[a + sB + sG]) * dr;
    const c0 = c00 + (c10 - c00) * dg, c1 = c01 + (c11 - c01) * dg;
    o[c] = c0 + (c1 - c0) * db;
  }
}
const H = [0, 0, 0], Q = [0, 0, 0], TT = [0, 0, 0];
function colorStage(r, g, b, P, lut, o) {
  if (P.sat || P.vib) {
    const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const ch = Math.max(r, g, b) - Math.min(r, g, b);
    let f = 1 + P.sat / 100;
    if (P.vib) f += P.vib / 100 * 0.9 * (1 - Math.min(1, ch * 1.6));
    if (f < 0) f = 0;
    r = Y + (r - Y) * f; g = Y + (g - Y) * f; b = Y + (b - Y) * f;
    r = cl(r); g = cl(g); b = cl(b);
  }
  if (P._hsl) {
    const ch = Math.max(r, g, b) - Math.min(r, g, b);
    if (ch > 1e-5) {
      rgb2hsl(r, g, b, H);
      let h = H[0], k = 0;
      while (k < 7 && h >= CENTERS[k + 1]) k++;
      let t = (h - CENTERS[k]) / (CENTERS[k + 1] - CENTERS[k]);
      t = t * t * (3 - 2 * t);
      const a = P.hsl[HUES[k]], z = P.hsl[HUES[(k + 1) % 8]];
      const dh = a[0] + (z[0] - a[0]) * t, ds = a[1] + (z[1] - a[1]) * t, dl = a[2] + (z[2] - a[2]) * t;
      const amt = sstep(0, 0.12, ch);
      h = (h + dh * 0.3 * amt + 360) % 360;
      const s = cl(H[1] * (1 + ds / 100 * amt));
      const l = cl(H[2] + dl / 100 * 0.22 * amt * Math.min(1, H[1] * 1.5));
      hsl2rgb(h, s, l, H);
      r = H[0]; g = H[1]; b = H[2];
    }
  }
  if (lut && P.lutAmt > 0) {
    sampleLut(lut, r, g, b, Q);
    const m = P.lutAmt / 100;
    r += (Q[0] - r) * m; g += (Q[1] - g) * m; b += (Q[2] - b) * m;
    r = cl(r); g = cl(g); b = cl(b);
  }
  if (P.bw) { const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b; r = g = b = Y; }
  const sp = P.split;
  if (sp.sa || sp.ha || sp.ma) {
    const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const p = 0.5 + sp.bal / 100 * 0.3;
    const ws = Math.pow(cl(1 - Y / p), 1.4), wh = Math.pow(cl((Y - p) / (1 - p)), 1.4);
    if (sp.ma) { const wm = cl(1 - ws - wh); hsl2rgb(sp.mh, 1, 0.5, TT); const tY = 0.2126 * TT[0] + 0.7152 * TT[1] + 0.0722 * TT[2], m = sp.ma / 100 * 0.25 * wm; r += (TT[0] - tY) * m; g += (TT[1] - tY) * m; b += (TT[2] - tY) * m; }
    if (sp.sa && ws > 0) { hsl2rgb(sp.sh, 1, 0.5, TT); const tY = 0.2126 * TT[0] + 0.7152 * TT[1] + 0.0722 * TT[2], m = sp.sa / 100 * 0.32 * ws; r += (TT[0] - tY) * m; g += (TT[1] - tY) * m; b += (TT[2] - tY) * m; }
    if (sp.ha && wh > 0) { hsl2rgb(sp.hh, 1, 0.5, TT); const tY = 0.2126 * TT[0] + 0.7152 * TT[1] + 0.0722 * TT[2], m = sp.ha / 100 * 0.32 * wh; r += (TT[0] - tY) * m; g += (TT[1] - tY) * m; b += (TT[2] - tY) * m; }
  }
  o[0] = cl(r); o[1] = cl(g); o[2] = cl(b);
}
function colorIsIdentity(P, lut) {
  if (P._log || P.sat || P.vib || P._hsl || P.bw || P.split.sa || P.split.ha || P.split.ma) return false;
  if (lut && P.lutAmt > 0) return false;
  return true;
}
function baseDisp(x, mode) {
  if (mode === 'raw') return ccurve(oetf(shoulder(x * Math.pow(2, BASE_EV - LOG_EV), BASE_K)), BASE_G, BASE_P);
  return oetf(Math.min(Math.max(x, 0), 1));
}
function build3D(P, lut, N, mode) {
  N = N || N3;
  const D = new Float32Array(N * N * N * 3), o = [0, 0, 0], q = [0, 0, 0];
  let i = 0;
  if (P._log) {
    const [encName, prim] = SPACES[P.lutSpace], enc = ENC[encName], M = toSpace(prim), amt = P.lutAmt / 100;
    for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++) {
      const x = [shDec(r / (N - 1)), shDec(g / (N - 1)), shDec(b / (N - 1))];
      const y = mul3v(M, x);
      sampleLut(lut, enc(Math.max(y[0], -0.005)), enc(Math.max(y[1], -0.005)), enc(Math.max(y[2], -0.005)), q);
      for (let c = 0; c < 3; c++) q[c] = tone(baseDisp(x[c], mode) + (cl(q[c]) - baseDisp(x[c], mode)) * amt, P);
      colorStage(q[0], q[1], q[2], P, null, o);
      D[i++] = o[0]; D[i++] = o[1]; D[i++] = o[2];
    }
    return D;
  }
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++) {
    colorStage(r / (N - 1), g / (N - 1), b / (N - 1), P, lut, o);
    D[i++] = o[0]; D[i++] = o[1]; D[i++] = o[2];
  }
  return D;
}
function prep(P) {
  P = norm(P);
  P._hsl = HUES.some(h => P.hsl[h].some(v => v));
  if (Array.isArray(P.curve) && P.curve.length === 257) { if (P.curve.every((v, i) => Math.abs(v - i / 256) < 1e-4)) P.curve = null; } else P.curve = null;
  const lut = P.lut && P.lut.id ? S.luts.get(P.lut.id) || null : null;
  P._log = !!(lut && P.lutAmt > 0 && SPACES[P.lutSpace]);
  return { P, lut };
}

/* ---------- 픽셀 처리 ---------- */
function hash(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function processRows(buf, P, lut, out, y0, y1, T, D, ident) {
  const { w, h, data } = buf;
  const t0 = T[0], t1 = T[1], t2 = T[2];
  const vig = P.vignette / 100, gr = P.grain / 100;
  const cell = Math.max(1, w / 1400), gamp = gr * 0.11;
  const o = [0, 0, 0];
  const NG = D ? Math.round(Math.cbrt(D.length / 3)) : N3, NN = NG - 1;
  let seed = 12345 + y0;
  const GY = P._gy, GX = P._gx;
  for (let y = y0; y < y1; y++) {
    const dy = (y + 0.5) / h * 2 - 1;
    let si = y * w * 3, di = (y - y0) * w * 4;
    const gyv = GY ? GY[y] : 1;
    for (let x = 0; x < w; x++, si += 3, di += 4) {
      let r, g, b;
      const gn = GX ? GX[x] : gyv;
      if (gn !== 1) {
        r = t0[Math.min(65535, data[si] * gn) >> 2]; g = t1[Math.min(65535, data[si + 1] * gn) >> 2]; b = t2[Math.min(65535, data[si + 2] * gn) >> 2];
      } else { r = t0[data[si] >> 2]; g = t1[data[si + 1] >> 2]; b = t2[data[si + 2] >> 2]; }
      if (!ident) { trilinear(D, NG, r * NN, g * NN, b * NN, o); r = o[0]; g = o[1]; b = o[2]; }
      if (vig) {
        const dx = (x + 0.5) / w * 2 - 1;
        const rr = (dx * dx + dy * dy) * 0.5;
        const f = vig < 0 ? 1 + vig * 0.75 * sstep(0.15, 1.0, rr) : 1 + vig * 0.6 * sstep(0.15, 1.0, rr) * (1 - (r + g + b) / 3);
        if (vig < 0) { r *= f; g *= f; b *= f; } else { const a = f - 1; r += a; g += a; b += a; }
      }
      if (gr) {
        const fx = x / cell, fy = y / cell, ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy;
        const n00 = hash(ix, iy, 1), n10 = hash(ix + 1, iy, 1), n01 = hash(ix, iy + 1, 1), n11 = hash(ix + 1, iy + 1, 1);
        const n = (n00 + (n10 - n00) * ax) * (1 - ay) + (n01 + (n11 - n01) * ax) * ay - 0.5;
        const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const a = n * 2 * gamp * (0.35 + 2.6 * Y * (1 - Y));
        r += a; g += a; b += a;
      }
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const dt = (seed / 0x7fffffff) - 0.5;
      out[di] = r * 255 + dt + 0.5;
      out[di + 1] = g * 255 + dt + 0.5;
      out[di + 2] = b * 255 + dt + 0.5;
      out[di + 3] = 255;
    }
  }
}
/* 하늘 살리기: 위쪽을 부드럽게 어둡게 (사진 방향을 따라감) */
function gradArrays(P, buf) {
  P._gy = P._gx = null;
  const G = P.grad; if (!G || !G.amt) return;
  const rot = ((G.rot || 0) % 360 + 360) % 360, alongX = rot === 90 || rot === 270, n = alongX ? buf.w : buf.h;
  const pos = (G.pos == null ? 40 : G.pos) / 100, soft = Math.max(0.03, (G.soft == null ? 40 : G.soft) / 100);
  const ev = -G.amt / 100 * 1.6, pw = buf.mode === 'raw' ? 1 : 1 / 2.2;
  const a = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let f = (i + 0.5) / n;
    if (rot === 180 || rot === 270) f = 1 - f;
    const wt = 1 - sstep(pos - soft / 2, pos + soft / 2, f);
    a[i] = Math.pow(2, ev * wt * pw);
  }
  if (alongX) P._gx = a; else P._gy = a;
}
function render(buf, Praw, onProgress) {
  const { P, lut } = prep(Praw);
  gradArrays(P, buf);
  const T = build1D(buf.mode, P);
  const ident = colorIsIdentity(P, lut);
  const D = ident ? null : build3D(P, lut, P._log ? 41 : N3, buf.mode);
  const out = new Uint8ClampedArray(buf.w * buf.h * 4);
  const step = Math.max(16, Math.ceil(2e6 / buf.w));
  for (let y = 0; y < buf.h; y += step) {
    const y1 = Math.min(buf.h, y + step);
    processRows(buf, P, lut, out.subarray(y * buf.w * 4, y1 * buf.w * 4), y, y1, T, D, ident);
    if (onProgress) onProgress(y1 / buf.h);
  }
  return out;
}

/* ---------- 축소 ---------- */
function downscale(src, maxSide) {
  const { w, h, data, mode } = src;
  const s = Math.min(1, maxSide / Math.max(w, h));
  if (s >= 1) return { w, h, mode, data: data.slice() };
  const W = Math.max(1, Math.round(w * s)), Hh = Math.max(1, Math.round(h * s));
  const out = new Uint16Array(W * Hh * 3);
  const fx = w / W, fy = h / Hh;
  for (let Y = 0; Y < Hh; Y++) {
    const y0 = Math.floor(Y * fy), y1 = Math.max(y0 + 1, Math.floor((Y + 1) * fy));
    for (let X = 0; X < W; X++) {
      const x0 = Math.floor(X * fx), x1 = Math.max(x0 + 1, Math.floor((X + 1) * fx));
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = y0; y < y1; y++) {
        let i = (y * w + x0) * 3;
        for (let x = x0; x < x1; x++, i += 3) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++; }
      }
      const o = (Y * W + X) * 3;
      out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n;
    }
  }
  return { w: W, h: Hh, mode, data: out };
}

/* ---------- .cube ---------- */
function parseCube(text) {
  let N3s = 0, N1s = 0, title = '';
  const min = [0, 0, 0], max = [1, 1, 1];
  const lines = text.split(/\r?\n/);
  let vals = null, k = 0;
  for (let raw of lines) {
    const line = raw.trim();
    if (!line || line[0] === '#') continue;
    const c = line.charCodeAt(0);
    if ((c >= 48 && c <= 57) || c === 45 || c === 46 || c === 43) {
      if (!vals) {
        const n = N3s ? N3s * N3s * N3s : N1s;
        if (!n) throw new Error('LUT 크기(LUT_3D_SIZE)가 데이터보다 먼저 와야 해요');
        vals = new Float32Array(n * 3);
      }
      const p = line.split(/\s+/);
      if (p.length < 3) continue;
      if (k + 3 > vals.length) throw new Error('LUT 데이터가 선언된 크기보다 많아요');
      vals[k++] = +p[0]; vals[k++] = +p[1]; vals[k++] = +p[2];
      continue;
    }
    const p = line.split(/\s+/), key = p[0].toUpperCase();
    if (key === 'TITLE') title = line.slice(5).trim().replace(/^"|"$/g, '');
    else if (key === 'LUT_3D_SIZE') N3s = parseInt(p[1], 10);
    else if (key === 'LUT_1D_SIZE') N1s = parseInt(p[1], 10);
    else if (key === 'DOMAIN_MIN') { min[0] = +p[1]; min[1] = +p[2]; min[2] = +p[3]; }
    else if (key === 'DOMAIN_MAX') { max[0] = +p[1]; max[1] = +p[2]; max[2] = +p[3]; }
    else if (key === 'LUT_3D_INPUT_RANGE' || key === 'LUT_1D_INPUT_RANGE') { min[0] = min[1] = min[2] = +p[1]; max[0] = max[1] = max[2] = +p[2]; }
  }
  if (!vals) throw new Error('LUT 데이터를 찾지 못했어요 (.cube 파일인지 확인해 주세요)');
  if (k !== vals.length) throw new Error('LUT 데이터 개수가 크기와 맞지 않아요');
  if (N3s && (N3s < 2 || N3s > 129)) throw new Error('지원하지 않는 LUT 크기예요');
  for (let i = 0; i < 3; i++) if (!(max[i] > min[i])) throw new Error('LUT 입력 범위가 잘못됐어요');
  return { kind: N3s ? 3 : 1, N: N3s || N1s, data: vals, min, max, title };
}
function makeCube(Praw, name) {
  const { P, lut } = prep(Praw);
  const T = build1D('disp', P);
  const N = 33, o = [0, 0, 0];
  const L3 = P._log ? build3D(P, lut, 41, 'disp') : null;
  const lines = ['TITLE "' + String(name || 'look').replace(/"/g, '') + '"', '# RAW 색감 현상소에서 만든 LUT (Rec.709/sRGB 입력용, 비네팅·그레인 제외)', 'LUT_3D_SIZE ' + N, 'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1'];
  const idx = v => Math.min(N1 - 1, Math.round(v * (N1 - 1)));
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++) {
    const R = T[0][idx(r / (N - 1))], G = T[1][idx(g / (N - 1))], B = T[2][idx(b / (N - 1))];
    if (L3) trilinear(L3, 41, R * 40, G * 40, B * 40, o); else colorStage(R, G, B, P, lut, o);
    lines.push(o[0].toFixed(6) + ' ' + o[1].toFixed(6) + ' ' + o[2].toFixed(6));
  }
  return lines.join('\n') + '\n';
}

/* ---------- JPEG ---------- */
async function encodeJpeg(rgba, w, h, q, forceJs) {
  if (!forceJs && typeof OffscreenCanvas !== 'undefined') {
    try {
      const c = new OffscreenCanvas(w, h), x = c.getContext('2d');
      x.putImageData(new ImageData(rgba, w, h), 0, 0);
      const blob = await c.convertToBlob({ type: 'image/jpeg', quality: q / 100 });
      if (blob && blob.size > 1000) return new Uint8Array(await blob.arrayBuffer());
    } catch (e) { /* 아래 JS 인코더로 */ }
  }
  if (!self.jpegEncode) importScripts(new URL('jpeg-enc.js', self.location.href).href);
  return self.jpegEncode({ data: rgba, width: w, height: h }, q).data;
}

/* ---------- 자르기·회전 ---------- */
function geoActive(g, frameOnly) { return g && ((g.rot || 0) % 360 || g.ang || (!frameOnly && g.crop)); }
function applyGeo(src, w, h, g, frameOnly) {
  if (!geoActive(g, frameOnly)) return { buf: src, w, h };
  const rot = ((g.rot || 0) % 360 + 360) % 360, ang = g.ang || 0, cr = (!frameOnly && g.crop) || null;
  const W = rot % 180 ? h : w, H = rot % 180 ? w : h;
  const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), ac = Math.abs(c), as = Math.abs(s);
  const sc = ang ? Math.max((W * ac + H * as) / W, (W * as + H * ac) / H) : 1;
  const x0 = cr ? Math.round(cr[0] * W) : 0, y0 = cr ? Math.round(cr[1] * H) : 0;
  const ow = Math.max(1, Math.min(W - x0, Math.round(cr ? cr[2] * W : W))), oh = Math.max(1, Math.min(H - y0, Math.round(cr ? cr[3] * H : H)));
  const out = new Uint8ClampedArray(ow * oh * 4);
  const cx = W / 2, cy = H / 2, ic = c / sc, is = s / sc;
  const toSrc = rot === 0 ? (u, v) => [u, v] : rot === 90 ? (u, v) => [v, h - u] : rot === 180 ? (u, v) => [w - u, h - v] : (u, v) => [w - v, u];
  if (!ang) {
    for (let oy = 0; oy < oh; oy++) {
      let di = oy * ow * 4;
      for (let ox = 0; ox < ow; ox++, di += 4) {
        const p = toSrc(x0 + ox + 0.5, y0 + oy + 0.5);
        const sx = Math.min(w - 1, Math.max(0, Math.floor(p[0]))), sy = Math.min(h - 1, Math.max(0, Math.floor(p[1])));
        const si = (sy * w + sx) * 4;
        out[di] = src[si]; out[di + 1] = src[si + 1]; out[di + 2] = src[si + 2]; out[di + 3] = 255;
      }
    }
    return { buf: out, w: ow, h: oh };
  }
  const W1 = w - 1, H1 = h - 1;
  for (let oy = 0; oy < oh; oy++) {
    const fy = y0 + oy + 0.5 - cy;
    let di = oy * ow * 4;
    for (let ox = 0; ox < ow; ox++, di += 4) {
      const fx = x0 + ox + 0.5 - cx;
      const p = toSrc(fx * ic + fy * is + cx, -fx * is + fy * ic + cy);
      let sx = p[0] - 0.5, sy = p[1] - 0.5;
      if (sx < 0) sx = 0; else if (sx > W1) sx = W1;
      if (sy < 0) sy = 0; else if (sy > H1) sy = H1;
      let ix = sx | 0, iy = sy | 0; if (ix >= W1) ix = W1 - 1; if (iy >= H1) iy = H1 - 1;
      const dx = sx - ix, dy = sy - iy, i00 = (iy * w + ix) * 4, i10 = i00 + 4, i01 = i00 + w * 4, i11 = i01 + 4;
      for (let k = 0; k < 3; k++) {
        const t = src[i00 + k] + (src[i10 + k] - src[i00 + k]) * dx, b = src[i01 + k] + (src[i11 + k] - src[i01 + k]) * dx;
        out[di + k] = t + (b - t) * dy;
      }
      out[di + 3] = 255;
    }
  }
  return { buf: out, w: ow, h: oh };
}

/* ---------- 테두리 ---------- */
function addFrame(img, fr) {
  if (!fr || !fr.kind) return img;
  const { buf, w, h } = img, L = Math.max(w, h);
  const b = Math.round(L * 0.028), info = fr.kind === 'info' && fr.lines && fr.lines.length;
  const bb = info ? Math.round(L * 0.075) : b;
  const W = w + b * 2, H = h + b + bb;
  const out = new Uint8ClampedArray(W * H * 4).fill(255);
  for (let y = 0; y < h; y++) out.set(buf.subarray(y * w * 4, (y + 1) * w * 4), ((y + b) * W + b) * 4);
  if (info && typeof OffscreenCanvas !== 'undefined') {
    try {
      const c = new OffscreenCanvas(W, bb), x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, bb);
      x.textAlign = 'center'; x.textBaseline = 'middle';
      const s1 = Math.round(bb * 0.24), s2 = Math.round(bb * 0.19);
      x.fillStyle = '#1c1c1c'; x.font = '600 ' + s1 + 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
      x.fillText(fr.lines[0] || '', W / 2, bb * (fr.lines[1] ? 0.4 : 0.5), W * 0.9);
      if (fr.lines[1]) { x.fillStyle = '#777'; x.font = '400 ' + s2 + 'px "Helvetica Neue", Helvetica, Arial, sans-serif'; x.fillText(fr.lines[1], W / 2, bb * 0.72, W * 0.9); }
      out.set(x.getImageData(0, 0, W, bb).data, (H - bb) * W * 4);
    } catch (e) { /* 글자를 못 그리면 흰 테두리만 */ }
  }
  return { buf: out, w: W, h: H };
}

/* ---------- 자동 보정 ---------- */
function autoAdjust(src) {
  const b = downscale(src, 320), d = b.data, n = d.length / 3, raw = b.mode === 'raw';
  const Ys = new Float32Array(n), R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 3) {
    let r = d[j] / 65535, g = d[j + 1] / 65535, bl = d[j + 2] / 65535;
    if (!raw) { r = eotf(r); g = eotf(g); bl = eotf(bl); }
    R[i] = r; G[i] = g; B[i] = bl; Ys[i] = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  }
  const disp = (x, ev) => raw ? ccurve(oetf(shoulder(x * Math.pow(2, BASE_EV + ev), BASE_K)), BASE_G, BASE_P) : oetf(Math.min(1, x * Math.pow(2, ev)));
  const mean = ev => { let s = 0; for (let i = 0; i < n; i++) s += disp(Ys[i], ev); return s / n; };
  let lo = -2, hi = 2.5;
  for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (mean(m) < 0.44) lo = m; else hi = m; }
  let ev = (lo + hi) / 2 * 0.8;
  ev = Math.max(-1.5, Math.min(2, Math.round(ev / 0.05) * 0.05));
  const dv = new Float32Array(n); for (let i = 0; i < n; i++) dv[i] = disp(Ys[i], ev);
  const sorted = dv.slice().sort(), q = p => sorted[Math.min(n - 1, Math.floor(p * n))];
  let clip = 0; for (let i = 0; i < n; i++) if (dv[i] > 0.985) clip++;
  clip /= n;
  const cl2 = (v, a, z) => Math.max(a, Math.min(z, Math.round(v)));
  const hl = -cl2((clip - 0.01) * 1500, 0, 45) || 0;
  const sh = cl2((0.14 - q(0.1)) * 250, 0, 35);
  const wh = cl2((0.9 - q(0.995)) * 120, 0, 30);
  const bl = -cl2((q(0.005) - 0.04) * 300, 0, 25) || 0;
  let sr = 0, sg = 0, sb = 0, c = 0;
  for (let i = 0; i < n; i++) {
    const v = dv[i]; if (v < 0.15 || v > 0.92) continue;
    const mx = Math.max(R[i], G[i], B[i]), mn = Math.min(R[i], G[i], B[i]);
    if (mx <= 0 || (mx - mn) / mx > 0.25) continue;
    sr += R[i]; sg += G[i]; sb += B[i]; c++;
  }
  let temp = 0, tint = 0;
  if (c > n * 0.03 && sr > 0 && sb > 0 && sg > 0) {
    temp = Math.max(-18, Math.min(18, Math.round(-Math.log2(sr / sb) / 0.9 * 100 * 0.4))) || 0;
    tint = Math.max(-15, Math.min(15, Math.round(Math.log2(sg / Math.sqrt(sr * sb)) / 0.3 * 100 * 0.4))) || 0;
  }
  return { ev: +ev.toFixed(2), hl, sh, wh, bl, temp, tint };
}

/* ---------- 메시지 ---------- */
const combineS = (S, geo) => self.LOOK.combine(S || {}, geo ? geo.rot || 0 : 0);
function reply(id, msg, transfer) { self.postMessage(Object.assign({ id }, msg), transfer || []); }
self.onmessage = async ev => {
  const m = ev.data, id = m.id;
  try {
    if (m.type === 'setImage') {
      S.work = { w: m.w, h: m.h, mode: m.mode, data: m.data };
      S.prev = downscale(S.work, m.previewMax || 1600);
      S.thumb = downscale(S.prev, m.thumbMax || 200);
      reply(id, { ok: true, pw: S.prev.w, ph: S.prev.h });
    } else if (m.type === 'render') {
      const b = m.which === 'thumb' ? S.thumb : S.prev;
      if (!b) return reply(id, { error: 'no image' });
      const out = render(b, combineS(m.S, m.geo));
      const g = applyGeo(out, b.w, b.h, m.geo, m.frameOnly);
      reply(id, { w: g.w, h: g.h, buf: g.buf.buffer, fw: b.w, fh: b.h }, [g.buf.buffer]);
    } else if (m.type === 'thumbs') {
      const b = S.thumb, res = [], tr = [];
      for (const s of m.list) { const out = render(b, combineS(s, null)); res.push(out.buffer); tr.push(out.buffer); }
      reply(id, { w: b.w, h: b.h, bufs: res }, tr);
    } else if (m.type === 'auto') {
      if (!S.prev) return reply(id, { error: 'no image' });
      reply(id, { A: autoAdjust(S.prev) });
    } else if (m.type === 'lut') {
      if (m.drop) { S.luts.delete(m.key); return reply(id, { ok: true }); }
      const L = parseCube(m.text);
      S.luts.set(m.key, L);
      reply(id, { ok: true, N: L.N, kind: L.kind, title: L.title });
    } else if (m.type === 'lutMove') {
      if (S.luts.has(m.from)) { S.luts.set(m.to, S.luts.get(m.from)); S.luts.delete(m.from); }
      reply(id, { ok: true });
    } else if (m.type === 'hasLut') {
      reply(id, { has: S.luts.has(m.key) });
    } else if (m.type === 'cube') {
      const P = combineS(m.S, null); P.grad = null;
      reply(id, { text: makeCube(P, m.name) });
    } else if (m.type === 'export') {
      const src = m.data ? { w: m.w, h: m.h, mode: m.mode, data: m.data } : S.work;
      if (!src) return reply(id, { error: 'no image' });
      let autoA = null, St = m.S;
      if (m.auto) { autoA = autoAdjust(src); St = Object.assign({}, St, { A: Object.assign({}, St.A, autoA) }); }
      let last = 0;
      const out = render(src, combineS(St, m.geo), p => { if (p - last > 0.04) { last = p; self.postMessage({ id, progress: p * 0.55 }); } });
      self.postMessage({ id, progress: 0.57 });
      let img = applyGeo(out, src.w, src.h, m.geo, false);
      img = addFrame(img, m.frame);
      self.postMessage({ id, progress: 0.62 });
      const bytes = await encodeJpeg(img.buf, img.w, img.h, m.quality || 92, m.forceJs);
      reply(id, { bytes: bytes.buffer, w: img.w, h: img.h, autoA }, [bytes.buffer]);
    }
  } catch (e) {
    reply(id, { error: (e && e.message) || String(e) });
  }
};
self.ENGINE = { render, parseCube, makeCube, downscale, build1D, norm, ENC, toSpace, mul3v, S, applyGeo, autoAdjust, addFrame };

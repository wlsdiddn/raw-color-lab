/* RAW 색감 현상소 — 색감 계산 공통 (화면과 처리 엔진이 같이 씀)
   P = 색감(프리셋에 저장되는 값), A = 이 사진만의 기본 보정(밝기·색온도·자르기·하늘), amt = 색감 강도(0~100) */
(function (g) {
  'use strict';
  const HUES = ['red', 'orange', 'yellow', 'green', 'aqua', 'blue', 'purple', 'magenta'];
  const NUM = ['ev', 'contrast', 'highlights', 'shadows', 'whites', 'blacks', 'fade', 'temp', 'tint', 'sat', 'vib', 'vignette', 'grain'];
  const clone = o => JSON.parse(JSON.stringify(o));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function defaults() {
    const hsl = {}; for (const h of HUES) hsl[h] = [0, 0, 0];
    return { ev: 0, contrast: 0, highlights: 0, shadows: 0, whites: 0, blacks: 0, fade: 0, temp: 0, tint: 0, sat: 0, vib: 0, hsl,
      split: { sh: 200, sa: 0, mh: 30, ma: 0, hh: 40, ha: 0, bal: 0 }, vignette: 0, grain: 0, bw: false, lut: null, lutAmt: 100, lutSpace: '709', curve: null };
  }
  function norm(P) {
    const o = Object.assign(defaults(), P ? clone(P) : {});
    o.hsl = Object.assign(defaults().hsl, (P && P.hsl) || {});
    o.split = Object.assign(defaults().split, (P && P.split) || {});
    return o;
  }
  function adefaults() {
    return { ev: 0, contrast: 0, temp: 0, tint: 0, hl: 0, sh: 0, wh: 0, bl: 0, vib: 0, sky: 0, skyPos: 40, skySoft: 40, rot: 0, ang: 0, crop: null, ratio: 'free' };
  }
  function normA(A) { return Object.assign(adefaults(), A ? clone(A) : {}); }
  /* 색감 강도: 0이면 보정 없음, 1이면 프리셋 그대로 */
  function lerpP(P, t) {
    const o = norm(P);
    if (t >= 0.999) return o;
    t = clamp(t, 0, 1);
    const D = defaults(), L = (a, b) => a + (b - a) * t;
    for (const k of NUM) o[k] = L(D[k], o[k]);
    for (const h of HUES) o.hsl[h] = o.hsl[h].map(v => v * t);
    for (const k of ['sa', 'ma', 'ha', 'bal']) o.split[k] *= t;
    o.lutAmt *= t;
    if (Array.isArray(o.curve)) o.curve = o.curve.map((v, i) => L(i / (o.curve.length - 1), v));
    if (o.bw) { o.bw = false; o.sat = -100 * t; }
    return o;
  }
  /* 엔진에 넘길 최종 값 */
  function combine(S, rot) {
    const A = normA(S && S.A), o = lerpP(S && S.P, ((S && S.amt != null) ? S.amt : 100) / 100);
    o.ev += A.ev;
    o.contrast = clamp(o.contrast + A.contrast, -100, 100);
    o.temp = clamp(o.temp + A.temp, -150, 150);
    o.tint = clamp(o.tint + A.tint, -150, 150);
    o.highlights = clamp(o.highlights + A.hl, -100, 100);
    o.shadows = clamp(o.shadows + A.sh, -100, 100);
    o.whites = clamp(o.whites + A.wh, -100, 100);
    o.blacks = clamp(o.blacks + A.bl, -100, 100);
    o.vib = clamp(o.vib + A.vib, -100, 100);
    o.grad = A.sky ? { amt: A.sky, pos: A.skyPos, soft: A.skySoft, rot: rot == null ? A.rot : rot } : null;
    return o;
  }
  const geoOf = A => { A = normA(A); return { rot: A.rot, ang: A.ang, crop: A.crop }; };
  g.LOOK = { HUES, defaults, norm, adefaults, normA, lerpP, combine, geoOf, clone };
})(typeof self !== 'undefined' ? self : this);

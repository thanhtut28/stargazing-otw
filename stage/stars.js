// Where every star goes. Nothing here touches the page, so it can run on a background thread and the first screen never freezes.
import { marks } from './marks';
import { clamp, smooth } from './ease';
/* the traced star mark as polygons */
const flat = (d) => { const out = []; let cur, x = 0, y = 0; for (const [, c, a] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) { const v = a.trim().split(/[\s,]+/).filter(Boolean).map(Number); if (c === 'M') { out.push(cur = []); } if (c === 'M' || c === 'L') for (let i = 0; i < v.length; i += 2) cur.push([x = v[i], y = v[i + 1]]); if (c === 'C') for (let i = 0; i < v.length; i += 6) { const [a1, b1, a2, b2, a3, b3] = v.slice(i, i + 6); for (let t = .25; t <= 1; t += .25) { const s = 1 - t; cur.push([s * s * s * x + 3 * s * s * t * a1 + 3 * s * t * t * a2 + t * t * t * a3, s * s * s * y + 3 * s * s * t * b1 + 3 * s * t * t * b2 + t * t * t * b3]); } x = a3; y = b3; } } return out; };
const inside = (rings, x, y) => { let on = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; };
const bytes = (n, M) => { const o = new Int8Array(M * 4); for (let i = 0; i < M; i++) for (let k = 0; k < 3; k++) o[i * 4 + k] = Math.round(n[i * 3 + k] * 127); return o; };
/* ---------- the figure, as a distance field ---------- */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const u = x / rx, v = y / ry, w = z / rz, a = Math.sqrt(u * u + v * v + w * w), m = u / rx, n = v / ry, o = w / rz, b = Math.sqrt(m * m + n * n + o * o); return b < 1e-6 ? -Math.min(rx, ry, rz) : a * (a - 1) / b; };
const PV = [0, -1.02, -.14]; // neck pivot
const face = (x, y, z) => { const a = Math.abs(x); let d = ell(x, y, z, 0, .3, -.08, .69, .8, .86);
  d = smin(d, ell(x, y, z, 0, -.28, .14, .5, .66, .62), .3); d = smin(d, ell(a, y, z, .33, -.52, .12, .17, .2, .3), .22); d = smin(d, ell(x, y, z, 0, -.82, .44, .2, .13, .19), .2);
  d = smin(d, ell(a, y, z, .35, -.1, .48, .19, .13, .2), .18); d = smin(d, ell(a, y, z, .19, .2, .68, .24, .07, .12), .14);
  d = -smin(-d, ell(a, y, z, .25, .03, .9, .17, .09, .13), .12);
  d = smin(d, ell(x, y, z, 0, -.02, .8, .066, .24, .1), .1); d = smin(d, ell(x, y, z, 0, -.19, .905, .085, .075, .1), .08); d = smin(d, ell(a, y, z, .085, -.215, .835, .058, .05, .075), .06);
  const my = y - .8 * x * x - .1 * x; // an easy half smile
  d = smin(d, ell(x, my, z, 0, -.455, .765, .185, .046, .085), .07); d = smin(d, ell(x, my, z, 0, -.545, .75, .155, .056, .09), .07); d = -smin(-d, ell(x, my, z, 0, -.5, .86, .22, .011, .06), .03);
  d = smin(d, ell(a, y, z, .7, -.04, -.06, .06, .19, .12), .07);
  return d; };
const capY = (z, x) => .4 + .13 * z - .04 * x * x;
const beanie = (x, y, z) => { const l = capY(z, x), shell = ell(x, y, z, 0, .36, -.1, .79, .93, .95), cuff = Math.max(ell(x, y, z, 0, .34, -.09, .835, .95, 1.0), y - l - .27); return Math.max(Math.min(shell, cuff), l - y); };
const body = (x, y, z) => { const ny = clamp(y, -1.8, -.6); const q = y - ny, e = z + .14 + (y + 1) * .06; let d = Math.sqrt(x * x + q * q + e * e) - .35; d = smin(d, ell(x, y, z, 0, -1.74, -.22, .92, .34, .42), .34); d = smin(d, ell(Math.abs(x), y, z, 1.28, -2.2, -.2, .56, .5, .52), .5); return smin(d, ell(x, y, z, 0, -2.6, -.16, 1.66, .86, .72), .4); };
const sdf = (x, y, z) => { if (y < -1.5) return body(x, y, z); if (y > -.5) return Math.min(face(x, y, z), y > .2 ? beanie(x, y, z) : 9); return smin(face(x, y, z), body(x, y, z), .16); };
const grad = (x, y, z) => { const e = .005, a = sdf(x + e, y - e, z - e), b = sdf(x - e, y - e, z + e), c = sdf(x - e, y + e, z - e), d = sdf(x + e, y + e, z + e), u = a - b - c + d, v = -a - b + c + d, w = -a + b - c + d, l = Math.sqrt(u * u + v * v + w * w) || 1; return [u / l, v / l, w / l]; };
const snap = (x, y, z, off = 0) => { for (let k = 0; k < 2; k++) { const d = sdf(x, y, z) - off, g = grad(x, y, z); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } return [x, y, z]; };
const R = Math.random;

export function figure({ N, EX }) {
  const M = N + EX;
/* ---------- stars: where they live in the sky, and where they belong on the figure ---------- */
const pos = new Float32Array(M * 3), nor = new Float32Array(M * 3), sky = new Float32Array(M * 3), rnd = new Float32Array(M * 4), kin = new Float32Array(M * 2); let i = 0;
const put = (p, n, k, big = 0) => { pos.set(p, i * 3); nor.set(n, i * 3); kin[i * 2] = k; kin[i * 2 + 1] = big; i++; };
// chain and pendant
const line = []; for (let a = 0; a <= 1; a += 1 / 62) { const t = (a - .5) * 2, x = Math.sin(t * 2.2) * .62, f = Math.cos(t * 2.2), y = -1.33 - .34 * smooth(-.4, 1, f); line.push(snap(x, y, f * .7 + .05, .028)); }
for (const c of line) for (let k = 0; k < 13; k++) { const p = [c[0] + (R() - .5) * .022, c[1] + (R() - .5) * .022, c[2] + R() * .01]; put(p, grad(...c), 1.25, k < 1 ? 1 : 0); }
{ const rings = flat(marks.star.d); let q = 0; while (q < 2600) { const u = R() * 1000, v = R() * marks.star.h; if (!inside(rings, u, v)) continue; q++; const x = (u / 1000 - .5) * .44, y = -1.82 - (v - marks.star.h / 2) / 1000 * .44, p = snap(x, y, .5, .05); put(p, [0, .2, .98], 1.5, q < 14 ? 1 : 0); } }
while (i < N) {
  const top = R() < .74, x = (R() - .5) * (top ? 1.75 : 3.9), y = top ? -1.2 + R() * 2.6 : -2.95 + R() * 1.75, z = top ? -1.12 + R() * 2.2 : -1 + R() * 1.75;
  if (Math.abs(sdf(x, y, z)) > .07) continue; const p = snap(x, y, z), [a, b, c] = p; if (b < -2.95) continue; const n = grad(...p); let k;
  const hat = b > .2 && beanie(a, b, c) < .02 && b > capY(c, a) - .03;
  if (hat) { const rib = .5 + .5 * Math.cos(Math.atan2(a, c + .1) * 62), cuff = b < capY(c, a) + .27; if (R() > .1 + .9 * Math.pow(rib, 1.3)) continue; k = (.42 + .5 * rib) * (cuff ? 1.12 : .86) * (Math.abs(b - capY(c, a) - .27) < .016 ? .25 : 1); }
  else if (b > -1.42 - .2 * smooth(0, .5, c) || face(a, b, c) < .02) { if (R() > .8) continue; k = .86; const my = b - .8 * a * a - .1 * a; if (c > .55 && Math.abs(a) < .2 && Math.abs(my + .5) < .014) k = .12; else if (c > .55 && Math.abs(a) < .18 && my > -.6 && my < -.41) k = .64; }
  else { const neck = Math.abs(b + 1.42 + .2 * smooth(0, .5, c)); k = neck < .075 ? .7 + .25 * Math.cos(Math.atan2(a, c) * 120) : .42 + .2 * Math.cos(b * 150); }
  put(p, n, k);
}
for (; i < M; i++) { kin[i * 2] = -1; nor[i * 3 + 2] = 1; }
const band = () => (R() + R() + R() + R() - 2) * .5;
for (let k = 0; k < M; k++) { const D = 26 + R() * 26, inB = R() < .7, u = (R() - .5) * 1.5, w = inB ? band() * .42 : (R() - .5) * 1; let b = u * .36 + w; if (inB && Math.abs(w + .02 * Math.sin(u * 9)) < .035 && R() < .65) b += .13; sky.set([u * D, b * D + 2, 8 - D], k * 3); rnd.set([R(), R() * 6.283, R(), Math.pow(R(), 15)], k * 4); }

  return { pos, nor: bytes(nor, M), kin, sky, rnd };
}
/* ---------- a garment, sampled into stars: cloth is faint, print is bright ---------- */
const SC = .15, MID = 11.6;
export function constellation({ N, EX, cut, side, ink, geo, hang }) {
  const M = N + EX, { I, ps, ns, pt, tg, ao } = geo;
  const p = new Float32Array(M * 3), n = new Float32Array(M * 3), k = new Float32Array(M * 2), cum = new Float32Array(I.length / 3); let tot = 0, o = 0;
  const area = (a, b, c, q) => { const ux = q[b] - q[a], uy = q[b + 1] - q[a + 1], uz = q[b + 2] - q[a + 2], vx = q[c] - q[a], vy = q[c + 1] - q[a + 1], vz = q[c + 2] - q[a + 2]; return Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); };
  for (let i = 0; i < cum.length; i++) cum[i] = tot += area(I[i * 3] * 3, I[i * 3 + 1] * 3, I[i * 3 + 2] * 3, ps);
  const hem = { 'tee-a': 25, 'tee-b': 26.5, 'tee-c': 27, jacket: 25.5, crop: 15.5, pants: 41 }[cut];
  const put2 = (x, y, z, a, b, c, v, big) => { p[o * 3] = x * SC; p[o * 3 + 1] = (y + MID) * SC; p[o * 3 + 2] = z * SC; n[o * 3] = a; n[o * 3 + 1] = b; n[o * 3 + 2] = c; k[o * 2] = v; k[o * 2 + 1] = big; o++; };
  for (const { a, b } of hang) { const q = a.length / 3; for (let i = 0; i < 1500; i++) { const j = (R() * q | 0) * 3; put2(a[j], a[j + 1], a[j + 2], b[j], b[j + 1], b[j + 2], .75, 0); } }
  while (o < N) {
    const t = R() * tot; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; cum[m] < t ? (lo = m + 1) : (hi = m); }
    const i = I[lo * 3], j = I[lo * 3 + 1], l = I[lo * 3 + 2], tag = tg[i]; if (tag && tag !== side && R() > .16) continue;
    let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, mix = (a, s, c) => a[i * s + c] * w + a[j * s + c] * u + a[l * s + c] * v;
    const X = mix(pt, 2, 0), Y = mix(pt, 2, 1), q = tag && ink[tag]; let a = 0, b = 0;
    if (q) { const x = ((tag > 0 ? X : -X) - q.r[0]) / q.r[2], y = (Y - q.r[1]) / q.r[3]; if (x > 0 && x < 1 && y > 0 && y < 1) { const z = ((((1 - y) * q.h) | 0) * q.w + ((x * q.w) | 0)) * 4; a = q.d[z + 3] / 255; b = (q.d[z] + q.d[z + 1] + q.d[z + 2]) / 765; } }
    const line = tag && (Math.abs(Y + hem - .86) < .13) ? 1 : 0; if (a < .5 && !line && R() > .2) continue;
    put2(mix(ps, 3, 0), mix(ps, 3, 1), mix(ps, 3, 2), mix(ns, 3, 0), mix(ns, 3, 1), mix(ns, 3, 2), (a > .5 ? .2 + b * (N < 1e5 ? 1.05 : 1.7) : line ? .7 : .34) * (.45 + .55 * mix(ao, 2, 0)), a > .5 && b > .5 && R() < .004 ? 1 : 0);
  }
  for (; o < M; o++) { k[o * 2] = -1; n[o * 3 + 2] = 1; } return { p, n: bytes(n, M), k };
}


/* ---------- street surfaces: layered noise ---------- */
export function street({ H }) {
  const lat = Array.from({ length: 4096 }, R), L = (x, y) => lat[(y & 63) * 64 + (x & 63)], vn = (x, y) => { const a = Math.floor(x), b = Math.floor(y), p = x - a, q = y - b, u = p * p * (3 - 2 * p), v = q * q * (3 - 2 * q); return (L(a, b) * (1 - u) + L(a + 1, b) * u) * (1 - v) + (L(a, b + 1) * (1 - u) + L(a + 1, b + 1) * u) * v; }, fb = (x, y) => vn(x, y) * .5 + vn(x * 2.1 + 9, y * 2.1) * .27 + vn(x * 4.3, y * 4.3 + 5) * .15 + vn(x * 8.7, y * 8.7) * .08;
  const z = 1024 / H, F = new Float32Array(H * H), F2 = new Float32Array(H * H); for (let j = 0; j < H; j++) for (let i = 0; i < H; i++) { F[j * H + i] = fb(i * z / 74, j * z / 74); F2[j * H + i] = fb(i * z / 13 + 40, j * z / 13); }
  const W = new Uint8ClampedArray(1024 * 256 * 4); for (let j = 0; j < 256; j++) for (let i = 0; i < 1024; i++) { const f = fb(i / 30, j / 30), st = fb(i / 4.5, j / 85) * .5, v = 118 + (f - .5) * 70 - smooth(.28, .5, st) * 34 * (j / 256 + .3), low = j > 150, k = (j * 1024 + i) * 4; W[k] = low ? v * .42 : v; W[k + 1] = low ? v * .55 : v * .99; W[k + 2] = low ? v * .72 : v * .96; W[k + 3] = 255; }
  return { F, F2, W };
}

// Cuts garments from flat patterns (inches), hangs them, simulates until still, bakes ambient occlusion, writes compact meshes.
// Usage: node tools/bake-garments.mjs [name ...]
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../public/assets/garments/', import.meta.url)); mkdirSync(OUT, { recursive: true });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const rng = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296);

class Garment {
  constructor() { this.X = []; this.P = []; this.panels = []; this.links = new Map(); this.pins = new Map(); }
  add(x, y, z) { this.X.push(x, y, z); return this.X.length / 3 - 1; }
  // ids[i][j], uv[i][j] pattern inches, flip: winding, tag: 1 front, -1 back, 0 rib/collar
  panel(ids, uv, flip, tag, o = {}) { this.panels.push({ ids, uv, flip, tag, ...o }); }
  link(a, b, l, c) { if (a === b) return; const k = a < b ? a * 1e6 + b : b * 1e6 + a; const e = this.links.get(k); if (!e || e[3] > c) this.links.set(k, [a, b, l, c]); }
  finish({ shear = 1.5e-6, bend = 2.2e-4 } = {}) {
    const X = this.X, d3 = (a, b) => Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]);
    for (const p of this.panels) { const { ids: G, uv, solid, bendK = 1 } = p, A = G.length, C = G[0].length;
      const L = (i, j, k, l, c) => { const a = G[i][j], b = G[k][l]; this.link(a, b, solid ? d3(a, b) : Math.hypot(uv[i][j][0] - uv[k][l][0], uv[i][j][1] - uv[k][l][1]), c); };
      for (let i = 0; i < A; i++) for (let j = 0; j < C; j++) {
        if (i + 1 < A) L(i, j, i + 1, j, 0); if (j + 1 < C) L(i, j, i, j + 1, 0);
        if (i + 1 < A && j + 1 < C) { L(i, j, i + 1, j + 1, solid ? 0 : shear); L(i + 1, j, i, j + 1, solid ? 0 : shear); }
        const b = solid ? 1e-7 : bend / bendK; if (i + 2 < A) L(i, j, i + 2, j, b); if (j + 2 < C) L(i, j, i, j + 2, b);
      } }
  }
}

function tee(o) {
  const g = new Garment(), { hw, len, neck, tip, pit, cuffTop, cuffBot, drop = 3.1, backDrop = .7, sp = .36, hemW = hw } = o, r = rng(o.seed || 1);
  const nn = Math.round(neck * 2 / sp), ns = Math.round((tip[0] - neck) / sp), NU = nn + ns * 2, NV = Math.round(len / sp), n = neck / tip[0];
  const cols = []; for (let i = 0; i <= NU; i++) cols.push(i <= ns ? lerp(-1, -n, i / ns) : i <= ns + nn ? lerp(-n, n, (i - ns) / nn) : lerp(n, 1, (i - ns - nn) / ns));
  const iA = Math.round(NV * (len + pit) / (len + tip[1]));
  const isSh = (i) => i <= ns || i >= ns + nn;
  const top = (s, f) => { const x = Math.abs(s * tip[0]); return x >= neck - 1e-6 ? lerp(0, tip[1], (x - neck) / (tip[0] - neck)) : -(f ? drop : backDrop) * Math.pow(1 - (x / neck) ** 2, f ? .62 : .5); };
  const weld = new Map(), W = (k, f) => (weld.has(k) || weld.set(k, f()), weld.get(k)); const torso = [];
  const J = () => (r() - .5) * .05;
  for (const side of [1, -1]) {
    const G = [], U = [];
    for (let i = 0; i <= NU; i++) { G[i] = []; U[i] = []; const s = cols[i], t = top(s, side > 0);
      for (let j = 0; j <= NV; j++) { const v = j / NV, y = lerp(-len, t, v), ed = j <= iA ? lerp(hemW, hw, j / iA) : lerp(hw, tip[0], Math.pow((j - iA) / (NV - iA), .6)), x = s * ed;
        const z = side * (.75 * Math.pow(Math.max(0, 1 - s * s), .5) * clamp((t - y) * .6 + (isSh(i) ? 0 : .7)) + .04) + J(); U[i][j] = [x, y];
        G[i][j] = (i === 0 || i === NU) && j <= iA ? W(`e${i},${j}`, () => g.add(x, y, 0)) : j === NV && isSh(i) ? W(`s${i}`, () => g.add(x, y, 0)) : g.add(x, y, z); } }
    torso.push(G); g.panel(G, U, side < 0, side);
    for (const lr of [-1, 1]) { const c = lr < 0 ? 0 : NU, S = [], V = [], NS = Math.round(Math.hypot(cuffTop[0] - tip[0], cuffTop[1] - tip[1]) / sp);
      for (let a = 0; a <= NS; a++) { S[a] = []; V[a] = []; const u = a / NS; for (let j = iA; j <= NV; j++) { const b = (j - iA) / (NV - iA), q = U[c][j], ex = lr * lerp(cuffBot[0], cuffTop[0], b), ey = lerp(cuffBot[1], cuffTop[1], b), x = lerp(q[0], ex, u), y = lerp(q[1], ey, u), k = j - iA; V[a][k] = [x, y];
          S[a][k] = a === 0 ? G[c][j] : j === iA || j === NV ? W(`w${lr},${a},${j}`, () => g.add(x, y, 0)) : g.add(x, y, side * .55 * Math.sqrt(1 - (2 * b - 1) ** 2) + J()); } }
      g.panel(S, V, (side < 0) !== (lr < 0), side); }
  }
  const [F, B] = torso, ring = []; for (let i = ns; i <= ns + nn; i++) ring.push([F[i][NV], cols[i] * tip[0], top(cols[i], true), 1]); for (let i = ns + nn - 1; i > ns; i--) ring.push([B[i][NV], cols[i] * tip[0], top(cols[i], false), -1]); ring.push(ring[0]);
  if (o.collar !== 'spread') { // ribbed neckband
    const C = [], V = [], H = 3, w = o.band || .85; for (let k = 0; k < ring.length; k++) { C[k] = [ring[k][0]]; V[k] = [[k * .3, 0]]; const last = k === ring.length - 1; for (let h = 1; h <= H; h++) { V[k][h] = [k * .3, h / H * w]; if (last) { C[k][h] = C[0][h]; continue; } const [, x, y, s] = ring[k], cx = 0, cy = .9, l = Math.hypot(x - cx, y - cy), e = h / H * w; g.X.length; C[k][h] = g.add(x - (x - cx) / l * e * (s > 0 ? 1 : .55), y - (y - cy) / l * e * (s > 0 ? 1 : .8), g.X[ring[k][0] * 3 + 2] * (1 - .1 * h / H)); } }
    g.panel(C, V, true, 0, { solid: true });
  } else { // stand, fold, points
    const open = []; const m = nn; for (let k = 0; k < ring.length - 1; k++) open.push(ring[(k + Math.floor(m / 2) + 1) % (ring.length - 1)]); const K = open.length - 1, C = [], V = [], H = 10;
    for (let k = 0; k <= K; k++) { C[k] = [open[k][0]]; V[k] = [[k * .33, 0]]; const [, x, y, s] = open[k], z0 = g.X[open[k][0] * 3 + 2], q = Math.abs(k / K * 2 - 1), l = Math.hypot(x, y - .6) || 1, ox = x / l, oy = (y - .6) / l; const pt = Math.pow(q, 5);
      for (let h = 1; h <= H; h++) { const e = h / H; V[k][h] = [k * .33, e * 4]; const stand = Math.sin(Math.min(e / .34, 1) * 1.57), fall = clamp((e - .3) / .7); const out = fall * (2.7 + pt * 1.5), up = stand * 1.15 * (1 - q * .55); const sx = Math.sign(x) * pt * fall * .9;
        C[k][h] = g.add(x - ox * stand * .25 + ox * out * .95 + sx, y + up * (s > 0 ? .75 : 1) - fall * (s > 0 ? 1.0 + pt * .7 : 2.7) + (s < 0 ? -fall * .2 : 0), z0 + s * (.14 + fall * (s > 0 ? .62 : .72)) * Math.min(1, e * 4)); } }
    g.panel(C, V, true, 0, { solid: true });
  }
  g.finish(o.cloth);
  const slope = tip[1] / (tip[0] - neck), hx = Math.min(tip[0] - (o.hangIn ?? 1.9), 8.6), R = .4; const seamY = (x) => Math.max(0, x - neck) * slope;
  for (let i = 0; i <= NU; i++) { const x = Math.abs(cols[i] * tip[0]); if (isSh(i) && x > neck + .25 && x < hx - .5) g.pins.set(F[i][NV], 1); }
  g.hanger = { segs: [[[0, .12 - R * 1.1, 0], [neck, -R * 1.1, 0]], [[neck, -R * 1.1, 0], [hx - .8, seamY(hx - .8) - R * 1.1, .06]], [[hx - .8, seamY(hx - .8) - R * 1.1, .06], [hx, seamY(hx) - R * 1.1 - .25, .22]]], R, hx }; g.meta = { type: 'top', ...o }; return g;
}

function pants(o) {
  const g = new Garment(), r = rng(o.seed || 1), { waist, hip, rise, len, hem, sp = .4 } = o, NV = Math.round(len / sp), iC = Math.round(NV * (len - rise) / len), NU = Math.round(hip / sp); const weld = new Map(), W = (k, f) => (weld.has(k) || weld.set(k, f()), weld.get(k)); const J = () => (r() - .5) * .06;
  const outer = (y) => { const t = -y / len; return -y < 8 ? lerp(waist, hip, Math.sin(-y / 8 * 1.57)) : lerp(hip, hem[0], (t - 8 / len) / (1 - 8 / len)); }, inner = (y) => -y <= rise ? 0 : lerp(.15, hem[1], Math.pow((-y - rise) / (len - rise), .8));
  for (const side of [1, -1]) for (const lr of [-1, 1]) { const G = [], U = [];
    for (let i = 0; i <= NU; i++) { G[i] = []; U[i] = []; const u = i / NU; for (let j = 0; j <= NV; j++) { const y = -len + j / NV * len, a = inner(y), b = outer(y), x = lerp(a, b, u) * lr; U[i][j] = [x, y]; const up = j >= iC, tz = side * (up ? 1.5 * Math.sqrt(Math.max(0, 1 - u * u)) : 1.7 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2))) + J();
        G[i][j] = i === NU ? W(`o${lr},${j}`, () => g.add(x, y, 0)) : i === 0 && up ? (j === iC ? W('crotch', () => g.add(0, y, 0)) : W(`c${side},${j}`, () => g.add(0, y, tz))) : i === 0 ? W(`i${lr},${j}`, () => g.add(x, y, 0)) : g.add(x, y, tz); } }
    g.panel(G, U, (side < 0) !== (lr < 0), side);
    for (let i = 0; i <= NU; i++) { const x = Math.abs(U[i][NV][0]); if (x > waist - 2.6 && x < waist - .8) for (let j = NV - 3; j <= NV; j++) g.pins.set(G[i][j], 2); }
    for (let i = 0; i <= NU; i++) for (let j = NV - 4; j <= NV; j++) { if (i + 3 <= NU) g.link(G[i][j], G[i + 3][j], Math.hypot(U[i][j][0] - U[i + 3][j][0], U[i][j][1] - U[i + 3][j][1]), 2e-6); }
  }
  g.finish(o.cloth); g.hanger = { clips: true, segs: [], R: 0, hx: waist - 1.7 }; g.meta = { type: 'bottom', ...o }; return g;
}

function simulate(g, { seconds = 5, sub = 14, t = .26, seed = 3, wind = 1 } = {}) {
  const n = g.X.length / 3, x = Float64Array.from(g.X), p = x.slice(), v = new Float64Array(n * 3), w = new Float64Array(n).fill(1), rest = x.slice(), L = [...g.links.values()], m = L.length;
  for (const [q, k] of g.pins) { w[q] = 0; if (k === 2) { x[q * 3 + 2] *= .12; p[q * 3 + 2] = x[q * 3 + 2]; } }
  L.sort((a, b) => a[3] - b[3] || rest[b[0] * 3 + 1] - rest[a[0] * 3 + 1]); const A = new Int32Array(m), B = new Int32Array(m), R = new Float64Array(m), C = new Float64Array(m); L.forEach((l, i) => { A[i] = l[0]; B[i] = l[1]; R[i] = l[2]; C[i] = l[3]; });
  const h = 1 / 60 / sub, ih2 = 1 / h / h, vmax = .25 * t / h, frames = seconds * 60; let pairs = new Int32Array(1 << 20), np = 0; const TS = 1 << 17, head = new Int32Array(TS), next = new Int32Array(n), cs = t * 1.7;
  const hash = (a, b, c) => ((Math.imul(a, 92837111) ^ Math.imul(b, 689287499) ^ Math.imul(c, 283923481)) >>> 0) % TS;
  const build = () => { head.fill(-1); np = 0; for (let i = 0; i < n; i++) { const k = hash(Math.floor(x[i * 3] / cs), Math.floor(x[i * 3 + 1] / cs), Math.floor(x[i * 3 + 2] / cs)); next[i] = head[k]; head[k] = i; }
    for (let i = 0; i < n; i++) { const a = i * 3, X0 = Math.floor(x[a] / cs), Y0 = Math.floor(x[a + 1] / cs), Z0 = Math.floor(x[a + 2] / cs); for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) for (let j = head[hash(X0 + dx, Y0 + dy, Z0 + dz)]; j >= 0; j = next[j]) { if (j <= i) continue; const b = j * 3, d = (x[a] - x[b]) ** 2 + (x[a + 1] - x[b + 1]) ** 2 + (x[a + 2] - x[b + 2]) ** 2; if (d > cs * cs) continue; const r2 = (rest[a] - rest[b]) ** 2 + (rest[a + 1] - rest[b + 1]) ** 2 + (rest[a + 2] - rest[b + 2]) ** 2; if (r2 < t * t * 1.2) continue; if (np * 2 + 2 > pairs.length) { const q = new Int32Array(pairs.length * 2); q.set(pairs); pairs = q; } pairs[np * 2] = i; pairs[np * 2 + 1] = j; np++; } } };
  const segs = []; for (const [a, b] of g.hanger.segs) for (const s of [1, -1]) segs.push([s * a[0], a[1], a[2], s * (b[0] - a[0]), b[1] - a[1], b[2] - a[2]]); const HR = g.hanger.R + .1;
  for (let f = 0; f < frames; f++) {
    const T = f / 60, gust = Math.max(0, 1 - T / (seconds * .4)), damp = T > seconds * .6 ? .9965 : .9992; 
    for (let s = 0; s < sub; s++) {
      if (s % 7 === 0) build();
      for (let i = 0; i < n; i++) { if (!w[i]) continue; const a = i * 3; v[a + 1] -= 386 * h; if (gust) { const y = rest[a + 1], X = rest[a]; v[a + 2] += wind * gust * 190 * (Math.sin(X * .9 + seed * 1.7 + T * 2.1) * Math.cos(y * .35 + seed) + .6 * Math.sin(X * 2.1 - seed + y * .2)) * h; v[a] += gust * 40 * Math.sin(y * .6 + T * 3 + seed) * h; }
        let q = Math.hypot(v[a], v[a + 1], v[a + 2]); q = (q > vmax ? vmax / q : 1) * damp; for (let k = 0; k < 3; k++) { v[a + k] *= q; p[a + k] = x[a + k]; x[a + k] += v[a + k] * h; } }
      for (let c = 0; c < m; c++) { const i = A[c], j = B[c], W = w[i] + w[j]; if (!W) continue; const a = i * 3, b = j * 3, dx = x[a] - x[b], dy = x[a + 1] - x[b + 1], dz = x[a + 2] - x[b + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l < 1e-9) continue; const k = (l - R[c]) / l / (W + C[c] * ih2), wi = k * w[i], wj = k * w[j]; x[a] -= dx * wi; x[a + 1] -= dy * wi; x[a + 2] -= dz * wi; x[b] += dx * wj; x[b + 1] += dy * wj; x[b + 2] += dz * wj; }
      for (const S of segs) { const l2 = S[3] ** 2 + S[4] ** 2 + S[5] ** 2; for (let i = 0; i < n; i++) { if (!w[i]) continue; const a = i * 3; if (x[a + 1] < -8) continue; const dx = x[a] - S[0], dy = x[a + 1] - S[1], dz = x[a + 2] - S[2], u = clamp((dx * S[3] + dy * S[4] + dz * S[5]) / l2), ex = dx - u * S[3], ey = dy - u * S[4], ez = (dz - u * S[5]), d = Math.sqrt(ex * ex + ey * ey + ez * ez); if (d < HR && d > 1e-6) { const k = (HR - d) / d; x[a] += ex * k; x[a + 1] += ey * k; x[a + 2] += ez * k; for (let q = 0; q < 3; q++) x[a + q] -= (x[a + q] - p[a + q]) * .25; } } }
      for (let c = 0; c < np; c++) { const i = pairs[c * 2], j = pairs[c * 2 + 1], W = w[i] + w[j]; if (!W) continue; const a = i * 3, b = j * 3, dx = x[a] - x[b], dy = x[a + 1] - x[b + 1], dz = x[a + 2] - x[b + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= t * t || d2 < 1e-12) continue; const d = Math.sqrt(d2), k = (t - d) / d / W, wi = k * w[i], wj = k * w[j]; x[a] += dx * wi; x[a + 1] += dy * wi; x[a + 2] += dz * wi; x[b] -= dx * wj; x[b + 1] -= dy * wj; x[b + 2] -= dz * wj;
        for (let q = 0; q < 3; q++) { const vi = x[a + q] - p[a + q], vj = x[b + q] - p[b + q], av = (vi + vj) / 2; if (w[i]) x[a + q] += (av - vi) * .12; if (w[j]) x[b + q] += (av - vj) * .12; } }
      for (let i = 0; i < n * 3; i++) v[i] = (x[i] - p[i]) / h;
    }
  }
  let e = 0; for (let i = 0; i < n * 3; i++) e = Math.max(e, Math.abs(v[i])); return { x, residual: e };
}

function bake(g, x, name) {
  const n = x.length / 3, T = [], vert = [], map = new Map(); const tris = [];
  for (const pn of g.panels) { const { ids: G, uv, flip, tag } = pn, A = G.length, C = G[0].length, base = vert.length; for (let i = 0; i < A; i++) for (let j = 0; j < C; j++) vert.push([G[i][j], uv[i][j][0], uv[i][j][1], tag]);
    for (let i = 0; i + 1 < A; i++) for (let j = 0; j + 1 < C; j++) { const a = base + i * C + j, b = a + C, c = b + 1, d = a + 1; if (flip) T.push(a, c, b, a, d, c); else T.push(a, b, c, a, c, d); } }
  // light smoothing removes solver grain without losing folds
  const nb = Array.from({ length: n }, () => []); for (const [a, b, , c] of g.links.values()) if (c === 0) { nb[a].push(b); nb[b].push(a); } let y = Float64Array.from(x);
  for (const k of [.5, -.52, .5, -.52]) { const z = y.slice(); for (let i = 0; i < n; i++) { if (nb[i].length < 3) continue; for (let q = 0; q < 3; q++) { let s = 0; for (const j of nb[i]) s += y[j * 3 + q]; z[i * 3 + q] += (s / nb[i].length - y[i * 3 + q]) * k; } } y = z; }
  const N = new Float64Array(n * 3); for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [vert[T[i]][0] * 3, vert[T[i + 1]][0] * 3, vert[T[i + 2]][0] * 3], ux = y[b] - y[a], uy = y[b + 1] - y[a + 1], uz = y[b + 2] - y[a + 2], vx = y[c] - y[a], vy = y[c + 1] - y[a + 1], vz = y[c + 2] - y[a + 2], q = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const k of [a, b, c]) for (let e = 0; e < 3; e++) N[k + e] += q[e]; } for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  // occlusion: depth maps from many directions
  const D = 220, S = 300, acc = new Float64Array(n * 2), tot = new Float64Array(n * 2), z = new Float32Array(S * S); let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { mn[i % 3] = Math.min(mn[i % 3], y[i]); mx[i % 3] = Math.max(mx[i % 3], y[i]); } const ctr = mn.map((v, i) => (v + mx[i]) / 2), rad = Math.hypot(...mn.map((v, i) => mx[i] - v)) / 2 * 1.02;
  for (let d = 0; d < D; d++) { const cy = 1 - 2 * (d + .5) / D, sy = Math.sqrt(1 - cy * cy), a = d * 2.39996, dir = [Math.cos(a) * sy, cy, Math.sin(a) * sy]; const up = Math.abs(dir[1]) > .95 ? [1, 0, 0] : [0, 1, 0]; let rx = up[1] * dir[2] - up[2] * dir[1], ry = up[2] * dir[0] - up[0] * dir[2], rz = up[0] * dir[1] - up[1] * dir[0]; const rl = Math.hypot(rx, ry, rz); rx /= rl; ry /= rl; rz /= rl; const ux = dir[1] * rz - dir[2] * ry, uy = dir[2] * rx - dir[0] * rz, uz = dir[0] * ry - dir[1] * rx; z.fill(-1e9); const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a0 = y[i * 3] - ctr[0], b0 = y[i * 3 + 1] - ctr[1], c0 = y[i * 3 + 2] - ctr[2]; P[i * 3] = ((a0 * rx + b0 * ry + c0 * rz) / rad * .5 + .5) * S; P[i * 3 + 1] = ((a0 * ux + b0 * uy + c0 * uz) / rad * .5 + .5) * S; P[i * 3 + 2] = a0 * dir[0] + b0 * dir[1] + c0 * dir[2]; }
    for (let i = 0; i < T.length; i += 3) { const a = vert[T[i]][0] * 3, b = vert[T[i + 1]][0] * 3, c = vert[T[i + 2]][0] * 3, x0 = P[a], y0 = P[a + 1], x1 = P[b], y1 = P[b + 1], x2 = P[c], y2 = P[c + 1], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(ar) < 1e-6) continue; for (let py = Math.max(0, Math.floor(Math.min(y0, y1, y2))); py <= Math.min(S - 1, Math.max(y0, y1, y2)); py++) for (let px = Math.max(0, Math.floor(Math.min(x0, x1, x2))); px <= Math.min(S - 1, Math.max(x0, x1, x2)); px++) { const qx = px + .5, qy = py + .5, w1 = ((qx - x0) * (y2 - y0) - (x2 - x0) * (qy - y0)) / ar, w2 = ((x1 - x0) * (qy - y0) - (qx - x0) * (y1 - y0)) / ar; if (w1 < -.01 || w2 < -.01 || w1 + w2 > 1.01) continue; const zz = P[a + 2] + w1 * (P[b + 2] - P[a + 2]) + w2 * (P[c + 2] - P[a + 2]); if (zz > z[py * S + px]) z[py * S + px] = zz; } }
    for (let i = 0; i < n; i++) { const c = N[i * 3] * dir[0] + N[i * 3 + 1] * dir[1] + N[i * 3 + 2] * dir[2], k = c > 0 ? 0 : 1, q = Math.abs(c); if (q < .06) continue; const px = clamp(Math.floor(P[i * 3]), 0, S - 1), py = clamp(Math.floor(P[i * 3 + 1]), 0, S - 1); tot[i * 2 + k] += q; if (P[i * 3 + 2] > z[py * S + px] - .16 - .25 * (1 - q)) acc[i * 2 + k] += q; } }
  const SC = 1000, nv = vert.length, buf = Buffer.alloc(16 + nv * 20 + T.length * 4); buf.writeUInt32LE(nv, 0); buf.writeUInt32LE(T.length, 4); let o = 16; for (const [p, u, v, tag] of vert) { for (let k = 0; k < 3; k++) buf.writeInt16LE(clamp(Math.round(y[p * 3 + k] * 600), -32767, 32767), o + k * 2); buf.writeInt16LE(tag, o + 6); for (let k = 0; k < 3; k++) buf.writeInt8(Math.round(N[p * 3 + k] * 127), o + 8 + k); buf.writeInt16LE(Math.round(u * 600), o + 12); buf.writeInt16LE(Math.round(v * 600), o + 14); buf.writeUInt8(Math.round(255 * clamp(acc[p * 2] / (tot[p * 2] || 1))), o + 16); buf.writeUInt8(Math.round(255 * clamp(acc[p * 2 + 1] / (tot[p * 2 + 1] || 1))), o + 17); o += 20; } for (const t of T) { buf.writeUInt32LE(t, o); o += 4; }
  writeFileSync(OUT + name + '.bin', buf); return { verts: nv, tris: T.length / 3, kb: buf.length >> 10, box: [mn, mx].map((q) => q.map((v) => +v.toFixed(1))) };
}

const boxy = { hw: 10.5, len: 25, neck: 3.7, tip: [9.6, -1.75], pit: -10.4, cuffTop: [16.8, -5.9], cuffBot: [14.6, -12] };
const jobs = {
  'tee-a': () => [tee({ ...boxy, seed: 5 }), { seed: 5 }],
  'tee-b': () => [tee({ ...boxy, len: 26.5, hw: 10.8, cuffTop: [17.2, -6.4], cuffBot: [14.9, -12.6], seed: 11 }), { seed: 11.6 }],
  'tee-c': () => [tee({ ...boxy, len: 27, hw: 11.2, hemW: 11, cuffTop: [17.4, -6.1], cuffBot: [15.2, -12.6], seed: 23 }), { seed: 24.1 }],
  crop: () => [tee({ hw: 7.4, hemW: 6.6, len: 15.5, neck: 3.1, tip: [6.9, -1.35], pit: -6.6, cuffTop: [9.6, -3.4], cuffBot: [8.4, -7], drop: 2.4, band: .6, sp: .27, hangIn: 1.3, seed: 7 }), { seed: 7, t: .2 }],
  jacket: () => [tee({ hw: 12, hemW: 11.6, len: 25.5, neck: 3.5, tip: [10.4, -2], pit: -11.4, cuffTop: [24.4, -19.4], cuffBot: [20.4, -23.4], drop: 2.3, collar: 'spread', sp: .42, hangIn: 2, cloth: { shear: 4e-7, bend: 9e-6 }, seed: 9 }), { seed: 9, t: .32, seconds: 6 }],
  pants: () => [pants({ waist: 8.4, hip: 11.2, rise: 12.5, len: 41, hem: [12, 1.6], sp: .46, cloth: { shear: 1.5e-6, bend: 1.2e-4 }, seed: 4 }), { seed: 4, t: .34, seconds: 6, wind: 2.2 }],
};
for (const k of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(jobs)) { const t0 = Date.now(), [g, o] = jobs[k](), { x, residual } = simulate(g, o), b = bake(g, x, k); console.log(k, `${((Date.now() - t0) / 1000).toFixed(1)}s`, 'residual', residual.toFixed(1), JSON.stringify(b)); }

// Every garment in 3D: which cut it uses and how its prints are laid. Keys are CMS slugs.
import * as T from 'three';
import { loadGarment, cloth, liteCloth, dressUp, print, photoPrint, hanger, textureOf, stitched, size } from './garment';
import BAKED from './prints.json';
import { marks } from './marks';
const MARK = marks.word.d;
const WHITE = '#e9e8e4', TONAL = '#2b2b2c', GREY = '#48484a';
const glitchStar = () => print(14, 18, [-7, -23.4, 14, 18], (g, o, c) => { g.fillStyle = '#bab8be'; g.filter = `blur(${c.width / 190}px)`; o.mark('star', 7.2, 6.6, 13.4, -.34); g.filter = 'none'; o.noise(.85); g.fillStyle = '#8d8c90'; g.font = '.52px Bat'; g.textAlign = 'center'; g.save(); g.translate(7, 17.2); g.scale(.0052, .0052); g.font = '100px Bat'; g.fillText('©COPYRIGHT STARGAZING 2023', 0, 0); g.restore(); });
const triple = (ink, big) => big ? print(15, 11, [-6.5, -14.6, 13, 9.53], (g, o) => { g.fillStyle = ink; o.arc('STARGAZING', 7.5, 9.6, 7.4, 2.15, -.1); o.mark('triple', 7.5, 5.75, 6.9, -.02); o.text('WWW.STARGAZINGOTW.WORLD', 7.5, 9.5, .8, .92); o.mark('hard', 1.9, 9.22, .75); o.mark('hard', 13.1, 9.22, .75); o.wear(900, .04); }) : print(4.6, 3.6, [1.9, -8.3, 4.6, 3.6], (g, o) => { g.fillStyle = ink; o.arc('STARGAZING', 2.3, 3.1, 2.3, .68, -.03); o.mark('triple', 2.3, 1.95, 2.1, -.02); o.text('WWW.STARGAZINGOTW.WORLD', 2.3, 3.1, .25, .92); }, 700);
const one = (k, ink, s, x, y, r = 0, worn = 0) => print(s * 1.3, s * 1.3, [x - s * .65, y - s * .65, s * 1.3, s * 1.3], (g, o) => { g.fillStyle = ink; o.mark(k, s * .65, s * .65, s, r); worn && o.wear(worn, .12); }, s > 5 ? 1024 : 512);
const CUTS = { tee: [3.7, [9.6, -1.75], 5.6], crop: [3.1, [6.9, -1.35], 4.2], jacket: [3.5, [10.4, -2], 6.4] };
const DRESS = {
  'HardStar22Rip': { g: 'crop', front: () => one('hard', WHITE, 2.5, 0, -6) },
  'multilogo': { g: 'tee-b', front: () => print(16, 17, [-8, -21, 16, 17], (g, o) => { g.fillStyle = WHITE; o.text('They stargazed about rich life.', 11, 2.4, .78, .86); g.fillStyle = GREY; o.mark('star', 12.4, 5, 4.4, .12); o.mark('star', 8, 4.8, 3.6, -.5); o.mark('star', 3.2, 13.4, 4, .2); }), back: () => print(16, 20, [-8, -23, 16, 20], (g, o) => { g.fillStyle = GREY; o.mark('star', 9.2, 2.6, 3.4, .1); o.mark('star', 12.2, 11.8, 3.4, 0); o.mark('star', 3.6, 17, 3.4, -.1); }) },
  'TrplStar': { g: 'tee-c', front: () => triple(TONAL), back: () => triple(TONAL, 1) },
  'hardstar': { g: 'tee-a', front: () => one('hard', GREY, 2.5, 0, -6.4), back: () => one('hard', GREY, 10.4, 0, -10.5) },
  'maverick': { g: 'jacket', weave: 'denim', back: () => one('star', '#e4e3e0', 13.2, .4, -14.4, -.22, 2600) },
  'glitch-core': { g: 'tee-a', front: () => photoPrint('/assets/prints/glitch-front.png', [-7, -8.8, 14, 4.1]), back: glitchStar },
  'tricky-13': { g: 'tee-c', front: () => one('star', WHITE, 2.3, 0, -6.2, .12), back: () => print(17, 20, [-7.7, -21.6, 15.4, 18.12], (g, o) => { g.fillStyle = WHITE; o.text('13', 8.5, 17.2, 21.5, 1.12); o.wear(1400, .09); }) },
  'stargazing-in-da-safe-house': { g: 'tee-b', front: () => print(16, 16, [-6.4, -17.4, 12.8, 12.8], (g, o) => { g.fillStyle = WHITE; o.arc('Safe house', 8, 25.4, 21.4, 4.1); o.text('Upper ground', 8, 14.4, .95); o.wear(900, .06); }), back: () => print(17, 19, [-7.1, -19.6, 14.2, 15.87], (g, o) => { g.fillStyle = WHITE; o.arc('Stargazing in da Safe House', 8.5, 12.4, 10.6, 1.75); o.mark('star', 8.4, 11.4, 14.6, -.16); o.wear(1500, .08); }) },
  'realstarz': { g: 'tee-c', front: () => print(20, 19, [-10, -21.2, 20, 19], (g, o) => { g.fillStyle = '#39393b'; g.beginPath(); g.moveTo(4.6, .2); g.quadraticCurveTo(10, 3.6, 15.4, .2); g.lineTo(20, 1.2); g.lineTo(20, 7.6); g.lineTo(17.4, 8.1); g.lineTo(17.6, 17.6); g.lineTo(3.1, 18.4); g.lineTo(2.6, 8.3); g.lineTo(0, 7.4); g.lineTo(0, 1.2); g.closePath(); g.fill(); g.lineJoin = 'round'; for (const [c, w] of [['#6d6d70', .62], ['#1a1a1b', .5], ['#55555a', .27], ['#101011', .15]]) { g.save(); g.translate(10, 6); g.scale(.0148, .0148); g.translate(-500, -147); g.strokeStyle = g.fillStyle = c; g.lineWidth = w / .0148; const p = new Path2D(MARK); g.stroke(p); g.fill(p, 'evenodd'); g.restore(); } o.wear(1200, .05); }), back: () => one('star', '#58585b', 13.6, 0, -9.6, .36) },
  'trplstar': { g: 'tee-a', front: () => triple(WHITE), back: () => triple(WHITE, 1) },
  'charcoal': { g: 'tee-b', base: 0x1f1f21, wash: .012, front: () => one('star', '#19191b', 2.2, 4.1, -8.4, -.1), back: () => print(6, 2.4, [-3, -13, 6, 2.4], (g, o) => { g.fillStyle = '#161618'; o.mark('word', 3, 1.2, 5); }, 512) },
  'jackal': { g: 'pants', weave: 'denim' },
};

// anything new in the CMS hangs as a plain tee with the star on the chest until it gets its own print
const PLAIN = { g: 'tee-a', front: () => one('star', WHITE, 2.3, 0, -6.2, .12) };
export const HOOK = 4.12;
export const LENGTH = { pants: 43.2, crop: 16.4, jacket: 27.8, 'tee-a': 26.6, 'tee-b': 28.3, 'tee-c': 28.9 };
export const cutOf = (id) => (DRESS[id] || PLAIN).g;

let fonts; const ready = () => (fonts ||= Promise.all([document.fonts.load('100px Killig', 'Sg1'), document.fonts.load('100px Bat', 'S')]).catch(() => {}));
const geo = {}, made = new Map();
export const geometry = (g) => (geo[g] ||= loadGarment(g));
/* Prints are drawn once on a computer (npm run bake:prints) and shipped as pictures. Anything not baked yet is still drawn here. */
export const fileOf = (id) => (id === 'TrplStar' ? 'trplstar-black' : id.toLowerCase());
const known = (id) => (DRESS[id] ? id : 'plain'), spec = (id) => DRESS[id] || PLAIN;
export const draw = async (id) => { await ready(); const d = spec(id), [front, back] = await Promise.all([d.front?.(), d.back?.()]); return { ...d, front, back }; }, ids = [...Object.keys(DRESS), 'plain'];
const load = async (id, side, rect) => { const t = await textureOf(`/assets/prints/${fileOf(id)}-${side}-${size}.webp`); t.colorSpace = T.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = size === 'sm' ? 4 : 8; t.needsUpdate = true; return { tex: t, rect }; };
const dressed = {}; export const dress = (id) => (dressed[known(id)] ||= (async () => { const k = known(id), b = BAKED[k]; if (!b) return draw(k); const [front, back] = await Promise.all([b.front && load(k, 'front', b.front), b.back && load(k, 'back', b.back)]); return { ...spec(id), front, back }; })());
const hangers = {}; export const hangerFor = (g) => (hangers[g.slice(0, 3)] ||= newHanger(g)).clone();
const newHanger = (g) => (g === 'pants' ? hanger('clips', 0, 0, 6.7) : hanger('', ...(CUTS[g.slice(0, 3)] || CUTS[g])));
/* one body per piece, shared by every world, so it can walk from the rail to its own page */
export function garment(id) {
  if (!made.has(id)) made.set(id, (async () => {
    const d = spec(id), [g] = await Promise.all([geometry(d.g), stitched(d.g)]), full = cloth({ shape: d.g, weaveKind: d.weave, base: d.base, wash: d.wash }), lite = liteCloth(full, d.base), m = new T.Mesh(g, size === 'sm' ? lite : full), body = new T.Group();
    body.add(m, hangerFor(d.g)); body.position.y = -HOOK; const sway = new T.Group(); sway.add(body); const it = { id, cut: d.g, sway, mesh: m, full, lite, length: LENGTH[d.g], textures: [] };
    // the garment can hang before its print has arrived
    it.prints = dress(id).then((p) => { it.textures = [p.front?.tex, p.back?.tex].filter(Boolean); it.put = () => { for (const s of ['front', 'back']) if (p[s]) dressUp(full, s, p[s]); it.put = null; }; return it; }); return it;
  })());
  return made.get(id);
}

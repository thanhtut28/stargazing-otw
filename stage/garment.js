// Loads a baked garment and dresses it: fabric, stitching, prints. All pattern coordinates are inches.
import * as T from 'three';
import { marks } from './marks';

export async function loadGarment(name) {
  const b = await (await fetch(`/assets/garments/${name}.bin`)).arrayBuffer(), d = new DataView(b), nv = d.getUint32(0, true), ni = d.getUint32(4, true);
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), G = new Float32Array(nv), A = new Float32Array(nv * 2);
  for (let i = 0, o = 16; i < nv; i++, o += 20) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = d.getInt16(o + k * 2, true) / 600; N[i * 3 + k] = d.getInt8(o + 8 + k) / 127; } G[i] = d.getInt16(o + 6, true); U[i * 2] = d.getInt16(o + 12, true) / 600; U[i * 2 + 1] = d.getInt16(o + 14, true) / 600; A[i * 2] = d.getUint8(o + 16) / 255; A[i * 2 + 1] = d.getUint8(o + 17) / 255; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('aPat', new T.BufferAttribute(U, 2)); g.setAttribute('aTag', new T.BufferAttribute(G, 1)); g.setAttribute('aAo', new T.BufferAttribute(A, 2));
  g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(16 + nv * 20, 16 + nv * 20 + ni * 4)), 1)); return g;
}

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const phone = typeof window !== 'undefined' && matchMedia('(max-width:820px),(hover:none)').matches;
const grey = (t) => { t.format = T.RedFormat; t.unpackAlignment = 1; return t; };
const tex = (c, srgb, rep) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };

const weave = { // height tiles, 0..1
  jersey() { const [c, g] = canvas(128, 128); g.fillStyle = '#444'; g.fillRect(0, 0, 128, 128); g.lineCap = 'round'; for (let y = -8; y < 136; y += 8) for (let x = 0; x < 128; x += 8) { const l = 190 + Math.random() * 60; g.strokeStyle = `rgb(${l},${l},${l})`; g.lineWidth = 2.8; g.beginPath(); g.moveTo(x + .6, y); g.lineTo(x + 4, y + 6); g.lineTo(x + 7.4, y); g.stroke(); } return grey(tex(c, false, true)); },
  denim() { const [c, g] = canvas(128, 128); g.fillStyle = '#333'; g.fillRect(0, 0, 128, 128); g.lineCap = 'round'; for (let k = -128; k < 256; k += 8) for (let s = 0; s < 128; s += 8) { const l = 150 + Math.random() * 100; g.strokeStyle = `rgb(${l},${l},${l})`; g.lineWidth = 4.2; g.beginPath(); g.moveTo(k + s, s); g.lineTo(k + s + 5, s + 5); g.stroke(); } return grey(tex(c, false, true)); },
};
let W = {}; const weaveOf = (k) => W[k] ||= weave[k]();

/* Stitch maps. 50% grey is untouched cloth, lighter is thread, darker is a seam. */
const AREA = [-25, -42, 50, 45]; // x, y, w, h in inches
let scale = 60; export const stitchScale = (n) => (scale = n);
function stitch(draw) { const S = scale, [c, g] = canvas(AREA[2] * S, AREA[3] * S); g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height); g.setTransform(S, 0, 0, -S, -AREA[0] * S, (AREA[1] + AREA[3]) * S); g.lineJoin = 'round';
  const path = (p) => { g.beginPath(); p.forEach((q, i) => q.length === 4 ? g.quadraticCurveTo(...q) : i ? g.lineTo(...q) : g.moveTo(...q)); };
  draw({ thread: (p, l = 215) => { path(p); g.setLineDash([.11, .06]); g.lineWidth = .045; g.strokeStyle = `rgb(${l},${l},${l})`; g.stroke(); g.setLineDash([]); }, seam: (p, w = .09, l = 18) => { path(p); g.lineWidth = w; g.strokeStyle = `rgb(${l},${l},${l})`; g.stroke(); }, both: (p, f) => { f(p); f(p.map((q) => q.map((v, i) => i % 2 ? v : -v))); }, g }); return grey(tex(c)); }
const teeStitch = (o) => stitch(({ thread, seam, both }) => {
  for (const d of [.78, .95]) { thread([[-o.hw - 1, -o.len + d], [o.hw + 1, -o.len + d]]); const [ax, ay] = o.cuffTop, [bx, by] = o.cuffBot, l = Math.hypot(ax - bx, ay - by), nx = (ay - by) / l * d, ny = -(ax - bx) / l * d; both([[ax - nx + (ax - bx) * .05, ay - ny + (ay - by) * .05], [bx - nx - (ax - bx) * .05, by - ny - (ay - by) * .05]], thread); }
  both([[o.tip[0], o.tip[1]], [o.tip[0] + .1, (o.tip[1] + o.pit) / 2, o.hw, o.pit]], seam); both([[o.tip[0] - .12, o.tip[1]], [o.tip[0] - .02, (o.tip[1] + o.pit) / 2, o.hw - .12, o.pit]], (p) => seam(p, .05, 165));
  both([[0, -o.drop - .22], [o.neck * .98, -o.drop - .22, o.neck + .2, -.1]], thread);
});
const boxy = { hw: 10.5, len: 25, neck: 3.7, tip: [9.6, -1.75], pit: -10.4, cuffTop: [16.8, -5.9], cuffBot: [14.6, -12], drop: 3.1 };
const shapes = {
  'tee-a': () => [teeStitch(boxy)], 'tee-b': () => [teeStitch({ ...boxy, len: 26.5, hw: 10.8, cuffTop: [17.2, -6.4], cuffBot: [14.9, -12.6] })], 'tee-c': () => [teeStitch({ ...boxy, len: 27, hw: 11.2, cuffTop: [17.4, -6.1], cuffBot: [15.2, -12.6] })],
  crop: () => [teeStitch({ hw: 7.4, len: 15.5, neck: 3.1, tip: [6.9, -1.35], pit: -6.6, cuffTop: [9.6, -3.4], cuffBot: [8.4, -7], drop: 2.4 })],
  jacket() {
    const o = { hw: 12, len: 25.5, neck: 3.5, tip: [10.4, -2], pit: -11.4, cuffTop: [24.4, -19.4], cuffBot: [20.4, -23.4], drop: 2.3 };
    const base = (front) => stitch(({ thread, seam, both, g }) => {
      both([[10.4, -2], [10.5, -6.7, 12, -11.4]], seam); for (const d of [.12, .34]) both([[10.4 - d, -2], [10.5 - d, -6.7, 12 - d, -11.4]], thread);
      seam([[-13, -23.6], [13, -23.6]]); for (const d of [23.45, 23.75, 25.2]) thread([[-13, -d], [13, -d]]);
      { const n = [-.707, .707], f = (e) => [[24.4 + n[0] * e + .4, -19.4 + n[1] * e + .4], [20.4 + n[0] * e - .4, -23.4 + n[1] * e - .4]]; both(f(2.4), seam); for (const e of [.15, 2.25, 2.55]) both(f(e), thread); }
      if (front) { seam([[0, 1], [0, -26]], .16, 6); for (const x of [.55, .72]) both([[x, 0], [x, -26]], thread); g.strokeStyle = '#eee'; g.lineWidth = .16; g.setLineDash([.06, .07]); g.beginPath(); g.moveTo(0, -2.4); g.lineTo(0, -25.4); g.stroke(); g.setLineDash([]); both([[7.6, -14.8], [9.2, -20.4]], (p) => seam(p, .14)); for (const d of [-.14, .5]) both([[7.6 - d, -14.8], [9.2 - d, -20.4]], thread); seam([[-11, -7], [11, -7]]); for (const d of [7.15, 7.35]) thread([[-11, -d], [11, -d]]); }
      else { seam([[-11.2, -5.6], [11.2, -5.6]]); for (const d of [5.75, 5.95]) thread([[-11.2, -d], [11.2, -d]]); }
    }); return [base(true), base(false)];
  },
  pants() {
    const base = (front) => stitch(({ thread, seam, both, g }) => {
      seam([[-9, -1.6], [9, -1.6]]); for (const d of [.15, 1.45, 1.75]) thread([[-9, -d], [9, -d]]); seam([[0, 0], [0, -12.5]]); for (const d of [.16, .34]) thread([[d, -1.6], [d, -12.5]]);
      for (const x of [2.4, 6.6]) both([[x, .1], [x, -1.9]], (p) => { seam(p, .5, 100); seam(p.map(([a, b]) => [a - .22, b]), .05); seam(p.map(([a, b]) => [a + .22, b]), .05); });
      for (const k of [0, 1, 2]) { const y = -39.2 + k * 1.15; both([[0, y], [13, y]], (p) => seam(p, .12)); both([[0, y - .18], [13, y - .18]], thread); }
      if (front) { for (const d of [0, .2]) thread([[2 + d, -1.6], [2 + d, -6.4], [1.7 + d, -8.4, .2, -8.8]]); both([[4.3, -1.6], [4.6, -5.4, 9.8, -6.4]], seam); for (const d of [.15, .33]) both([[4.3 - d, -1.6], [4.6 - d, -5.4 - d, 9.8, -6.4 - d]], thread); g.fillStyle = '#fff'; g.beginPath(); g.arc(.9, -.8, .34, 0, 7); g.fill(); }
      else { both([[0, -4.6], [9.4, -3.1]], seam); for (const d of [.14, .32]) both([[0, -4.6 - d], [9.4, -3.1 - d]], thread); both([[2.2, -6], [7.6, -5.4], [7.5, -10.8], [4.9, -12.2], [2.4, -11.2], [2.2, -6]], (p) => { seam(p); }); both([[2.4, -6.25], [7.4, -5.65], [7.3, -10.7], [4.9, -11.95], [2.6, -11.05], [2.4, -6.25]], thread); }
    }); return [base(true), base(false)];
  },
};
export const size = phone ? 'sm' : 'lg', drawStitch = (k) => shapes[k](), shapeNames = Object.keys(shapes);
/* decoded away from the main thread, then handed over ready to use */
let bitmaps = typeof createImageBitmap === 'function'; // already upright and blended, so the upload is a plain copy
export const picture = async (url) => { if (bitmaps) { try { const b = await createImageBitmap(await (await fetch(url)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }); b.upsideDown = true; return b; } catch { bitmaps = false; } } const i = new Image(); i.src = url; await i.decode(); return i; };
export const textureOf = async (url) => { const i = await picture(url), t = new T.Texture(i); if (i.upsideDown) t.flipY = false; return t; };
const S = {}, wait = {}; export const stitched = (k) => (wait[k] ||= Promise.all([0, 1].slice(0, k === 'jacket' || k === 'pants' ? 2 : 1).map(async (n) => { const t = await textureOf(`/assets/stitch/${k}-${n}-${size}.webp`); t.anisotropy = phone ? 4 : 8; t.needsUpdate = true; return grey(t); })).then((t) => (S[k] = t)));
const stitchOf = (k) => S[k];

const blank = (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); t.needsUpdate = true; return t; })();
export function dressUp(m, side, p) { const u = m.userData.u; u[side === 'front' ? 'tF' : 'tB'].value = p.tex; u[side === 'front' ? 'rF' : 'rB'].value.set(...p.rect); }
/* The same cloth for phones: folds, stitching, prints and rim light worked out directly, at a fraction of the cost. Shares its textures with the full version. */
export function liteCloth(full, base = 0x171717) {
  return new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...full.userData.u, uBase: { value: new T.Color(base) } },
    vertexShader: 'attribute vec2 aPat,aAo; attribute float aTag; varying vec2 vPat,vAo; varying float vTag; varying vec3 vN,vP; void main(){ vPat=aPat; vAo=aAo; vTag=aTag; vN=mat3(modelMatrix)*normal; vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec2 vPat,vAo; varying float vTag; varying vec3 vN,vP; uniform sampler2D tF,tB,tS,tS2; uniform vec4 rF,rB,uAr; uniform float uWash,uRib; uniform vec3 uBase;
      float lit(vec3 N,vec3 L,float i,float e){ return max(dot(N,L),0.)*i*(1.+e*9.); }
      void main(){ vec3 V=normalize(cameraPosition-vP),N=normalize(vN); if(!gl_FrontFacing) N=-N; float nv=clamp(dot(N,V),0.,1.),e=pow(1.-nv,2.2),ao=clamp((gl_FrontFacing?vAo.x:vAo.y)*1.12,0.,1.);
        vec2 q=(vPat-uAr.xy)/uAr.zw; float sv=.5; if(abs(vTag)>.5) sv=vTag>0.?texture2D(tS,q).r:texture2D(tS2,q).r; else sv+=uRib*.05*sin(vPat.x*21.);
        vec3 c=uBase*(1.-max(.5-sv,0.)*1.3)+max(sv-.5,0.)*.11+uWash*.7; float k=0.;
        if(gl_FrontFacing&&abs(vTag)>.5){ vec2 p=vTag>0.?vPat:vec2(-vPat.x,vPat.y); vec4 r=vTag>0.?rF:rB; vec2 w=(p-r.xy)/r.zw; vec4 t=vTag>0.?texture2D(tF,w):texture2D(tB,w); vec2 m=step(vec2(0.),w)*step(w,vec2(1.)); t*=m.x*m.y; k=t.a; c=mix(c,t.rgb/max(t.a,.001)*.95,k); }
        float s=lit(N,vec3(-.198,.544,.815),1.9,e)+lit(N,vec3(.918,.279,-.279),2.3,e)+lit(N,vec3(-.918,.279,-.279),2.1,e);
        vec3 o=c*(.34*s+.62*ao)*mix(.35,1.,ao)+vec3(KS)*(s*1.45+.28*ao)*ao*(1.-k*.8);
        gl_FragColor=vec4(o,1.); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace('gl_FragColor=vec4(o,1.); #include','gl_FragColor=vec4(o,1.);\n#include').replace('KS', '.0105') });
}
export function cloth({ shape, base = 0x171717, weaveKind = 'jersey', front, back, sheen = 0x8a8a8a, wash = 0 }) {
  const st = stitchOf(shape), m = new T.MeshPhysicalMaterial({ color: base, roughness: .95, specularIntensity: .45, sheen: 1, sheenRoughness: .62, sheenColor: new T.Color(sheen), side: T.DoubleSide });
  const u = m.userData.u = { tF: { value: front?.tex || blank }, tB: { value: back?.tex || blank }, rF: { value: new T.Vector4(...(front?.rect || [99, 99, 1, 1])) }, rB: { value: new T.Vector4(...(back?.rect || [99, 99, 1, 1])) }, tS: { value: st[0] }, tS2: { value: st[1] || st[0] }, tW: { value: weaveOf(weaveKind) }, uW: { value: weaveKind === 'denim' ? .55 : .75 }, uAr: { value: new T.Vector4(...AREA) }, uBump: { value: weaveKind === 'denim' ? .02 : .011 }, uWash: { value: wash }, uRib: { value: shape === 'jacket' ? 0 : 1 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aPat,aAo; attribute float aTag; varying vec2 vPat,vAo; varying float vTag;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPat=aPat; vAo=aAo; vTag=aTag;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vPat,vAo; varying float vTag; uniform sampler2D tF,tB,tS,tS2,tW; uniform vec4 rF,rB,uAr; uniform float uW,uBump,uWash,uRib;
      float stch(vec2 p){ if(abs(vTag)<.5) return .5; vec2 q=(p-uAr.xy)/uAr.zw; return vTag>0.?texture2D(tS,q).r:texture2D(tS2,q).r; }
      float hgt(vec2 p){ float w=texture2D(tW,p*uW).r; float rib=abs(vTag)<.5? .5+.5*sin(p.x*21.):0.; return w+(stch(p)-.5)*5.+rib*2.2*uRib; }
      vec4 ink(){ if(abs(vTag)<.5||!gl_FrontFacing) return vec4(0.); vec2 p=vTag>0.?vPat:vec2(-vPat.x,vPat.y); vec4 r=vTag>0.?rF:rB; vec2 q=(p-r.xy)/r.zw; vec4 c=vTag>0.?texture2D(tF,q):texture2D(tB,q); vec2 e=step(vec2(0.),q)*step(q,vec2(1.)); return c*e.x*e.y; }`)
      .replace('#include <map_fragment>', `float wv=texture2D(tW,vPat*uW).r, sv=stch(vPat); vec4 pr=ink(); float blot=texture2D(tW,vPat*.013).r*.6+texture2D(tW,vPat*.031+.3).r*.4;
        diffuseColor.rgb*=.72+.5*wv; diffuseColor.rgb+=max(sv-.5,0.)*.11; diffuseColor.rgb*=1.-max(.5-sv,0.)*1.3; diffuseColor.rgb+=uWash*(.25+blot)*(.6+.8*wv); if(!gl_FrontFacing) diffuseColor.rgb*=.8;
        diffuseColor.rgb=mix(diffuseColor.rgb,pr.rgb/max(pr.a,.001)*(.86+.2*wv),pr.a);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.62,pr.a);')
      .replace('#include <normal_fragment_maps>', `{ vec2 dx=dFdx(vPat),dy=dFdy(vPat); float h0=hgt(vPat); vec2 dh=vec2(hgt(vPat+dx)-h0,hgt(vPat+dy)-h0)*uBump*(1.-.55*pr.a)*mix(.12,1.,1.-smoothstep(.012,.05,length(dx)+length(dy))); vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); vec3 R1=cross(sy,normal),R2=cross(normal,sx); float dt=dot(sx,R1)*faceDirection; vec3 gr=sign(dt)*(dh.x*R1+dh.y*R2); normal=normalize(abs(dt)*normal-gr*1.); }`)
      .replace('#include <aomap_fragment>', `float ao=gl_FrontFacing?vAo.x:vAo.y; ao=clamp(ao*1.12,0.,1.); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(.35,1.,ao); reflectedLight.directSpecular*=ao; sheenSpecularDirect*=ao; sheenSpecularIndirect*=ao*ao;`);
  }; m.customProgramCacheKey = () => 'cloth'; return m;
}

/* Print drawing helpers: every print is drawn from the real marks and typeface */
const P2 = {}; export const markPath = (k) => P2[k] ||= new Path2D(marks[k].d);
export function print(w, h, rect, draw, px = 1024) { const s = px / Math.max(w, h), [c, g] = canvas(Math.round(w * s), Math.round(h * s)); g.scale(s, s); draw(g, { mark(k, x, y, mw, rot = 0) { const z = mw / 1000; g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); g.translate(-500, -marks[k].h / 2); g.fill(markPath(k), 'evenodd'); g.restore(); },
  text(t, x, y, size, sx = 1) { g.save(); g.translate(x, y); g.scale(sx, 1); g.font = `${100}px Killig`; g.scale(size / 100, size / 100); g.textAlign = 'center'; g.fillText(t, 0, 0); g.restore(); },
  arc(t, x, y, R, size, gap = 0) { g.save(); g.font = '100px Killig'; const z = size / 100, ws = [...t].map((q) => g.measureText(q).width * z + gap), tot = ws.reduce((a, b) => a + b, 0); let a = -tot / 2 / R; g.textAlign = 'center'; [...t].forEach((q, i) => { a += ws[i] / 2 / R; g.save(); g.translate(x + Math.sin(a) * R, y - Math.cos(a) * R); g.rotate(a); g.scale(z, z); g.fillText(q, 0, 0); g.restore(); a += ws[i] / 2 / R; }); g.restore(); },
  wear(n, max = .05) { g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${.3 + Math.random() * .6})`; const r = Math.random() ** 5 * max + .006; g.fillRect(Math.random() * w, Math.random() * h, r, r * (1 + Math.random() * 2)); } g.restore(); },
  noise(a) { const d = g.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { if (!d.data[i + 3]) continue; const q = d.data[i + 3] / 255; for (let k = 0; k < 3; k++) d.data[i + k] = Math.max(0, Math.min(255, d.data[i + k] + (Math.random() - .5) * 255 * a)); d.data[i + 3] = 255 * Math.max(0, Math.min(1, q * 1.5 - Math.random() * .5 * (q < .95))); } g.putImageData(d, 0, 0); } }, c); const t = tex(c, true); t.premultiplyAlpha = true; return { tex: t, rect }; }
export const photoPrint = async (url, rect) => { const i = new Image(); i.src = url; await i.decode(); const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 8; t.needsUpdate = true; return { tex: t, rect }; };

export function studio(r) { const s = new T.Scene(); s.background = new T.Color(0x8f9196); const add = (w, h, x, y, z, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; add(5, 9, -8, 2, 2, 9); add(3, 9, 8, 1, -1.5, 8); add(10, 4, 0, 9, 1, 4); add(30, 30, 0, -10, 0, .35); const p = new T.PMREMGenerator(r), e = p.fromScene(s, .03).texture; return e; }

const dark = new T.MeshStandardMaterial({ color: 0x101012, roughness: .38 }), steel = new T.MeshStandardMaterial({ color: 0xb9bbc0, metalness: 1, roughness: .2 });
export function hanger(kind, neck = 3.7, tip = [9.6, -1.75], hx = 6.5) {
  const h = new T.Group(), R = .36, sl = tip[1] / (tip[0] - neck), y = (x) => Math.max(0, x - neck) * sl - .22, tube = (p, rad, mat, n = 80) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q))), n, rad, 14), mat); m.castShadow = true; h.add(m); return m; };
  if (kind === 'clips') { tube([[-8.6, .75, 0], [8.6, .75, 0]], .11, steel, 2); tube([[0, .75, 0], [0, 1.9, 0], [.05, 2.6, 0], [.85, 3.2, 0], [.75, 4.25, 0], [0, 4.65, 0], [-.8, 4.1, 0], [-.72, 3.7, 0]], .1, steel); for (const s of [-1, 1]) { const c = new T.Mesh(new T.BoxGeometry(1.3, 2.2, .95), dark); c.position.set(s * hx, -.2, 0); c.castShadow = true; h.add(c); } h.userData.hook = 4.54; return h; }
  const a = [[hx, y(hx) - R * 1.1 - .25, .22], [hx - .8, y(hx - .8) - R * 1.1, .06], [neck + 1, y(neck + 1) - R * 1.1, 0], [neck - .4, -R * 1.05, 0], [1.2, .0 - R, 0], [0, .16 - R, 0]]; tube([...a.map(([x, v, z]) => [-x, v, z]), ...a.slice(0, -1).reverse()], R * .93, dark, 120); for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(R * .93, 16, 12), dark); e.position.set(s * hx, a[0][1], .22); h.add(e); }
  tube([[0, -.2, 0], [0, 1.9, 0], [.05, 2.6, 0], [.85, 3.2, 0], [.75, 4.25, 0], [0, 4.65, 0], [-.8, 4.1, 0], [-.72, 3.7, 0]], .1, steel); h.userData.hook = 4.54; return h;
}
export { steel };

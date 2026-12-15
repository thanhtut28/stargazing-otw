// The rail. Units are inches. One piece faces you, the rest hang edge-on either side of it.
import * as T from 'three';
import { damp, clamp, smooth, calm, touch } from './util';
import { studio, steel, size } from './garment';
import { garment, HOOK, LENGTH, cutOf } from './wardrobe';
const REST = 1.13;
export default function rail({ r }) {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(17, 1, 10, 900); scene.environment = studio(r); scene.environmentIntensity = .82;
  const key = new T.DirectionalLight(0xffffff, 1.9); key.position.set(-16, 44, 66); const a1 = new T.DirectionalLight(0xffffff, 2.3); a1.position.set(46, 14, -14); const a2 = new T.DirectionalLight(0xffffff, 2.1); a2.position.set(-46, 14, -14); scene.add(key, a1, a2);
  const bar = new T.Mesh(new T.CylinderGeometry(.42, .42, 600, 28), steel); bar.rotation.z = Math.PI / 2; scene.add(bar);
  const items = new Map(); let shown = [], at = 0, busy = 0, tall = false, W = 1, H = 1, floor = 600, top = 98, vh = 46, vy = -16, first = true, order = [], shift = 0, held = false, seeking = false, pulled = 0; const phone = size === 'sm';
  const wake = () => (busy = 2.5), ray = new T.Raycaster(), nd = new T.Vector2();
  const pick = (x, y) => { nd.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(nd, cam); const h = ray.intersectObjects(shown.map((i) => items.get(i)?.hit).filter(Boolean), false)[0]; return h ? shown.indexOf(h.object.userData.id) : -1; };
  const beat = () => new Promise(requestAnimationFrame), seat = (it) => { it.o.add(it.g.sway); it.g.sway.position.set(0, 0, 0); it.g.sway.scale.setScalar(1); if (phone) it.g.mesh.material = it.g.lite; };
  const add = async (id) => { if (items.has(id)) return; items.set(id, null); const g = await garment(id), o = new T.Group(), n = order.indexOf(id) - order.indexOf(shown[at]), s = Math.sign(n); const hit = new T.Mesh(new T.BoxGeometry(17, g.length + 3, 5), new T.MeshBasicMaterial({ visible: false })); hit.position.y = -HOOK - g.length / 2; hit.userData.id = id; o.add(hit);
    const it = { id, g, o, hit, x: s * (14 + Math.abs(n) * 4), a: s ? -s * REST : 0, s: 0, sv: 0 }; items.set(id, it); if (api.on || !g.sway.parent) seat(it); scene.add(o); wake();
    g.prints.then(async () => { for (const t of g.textures) { await beat(); r.initTexture(t); } g.put?.(); wake(); }); await beat(); };
  let filling = null; const near = (id) => { const n = shown.indexOf(id); return n < 0 ? 99 : Math.abs(n - at); };
  const fill = () => (filling ||= (async () => { for (;;) { const id = order.filter((x) => !items.has(x)).sort((a, b) => near(a) - near(b))[0]; if (!id) break; await add(id); } filling = null; })());
  const place = (it, dt) => {
    const n = shown.indexOf(it.id), d = n >= 0 ? n - at + shift : (order.indexOf(it.id) < order.indexOf(shown[at]) ? -1 : 1) * 30, a = Math.abs(d), s = Math.sign(d), wide = { pants: 1.5, jacket: 1.6 }[shown[at] && cutOf(shown[at])] || 0;
    const gap = tall ? 13 : 15.5 + wide, tx = a < 1 ? s * gap * a : s * (gap + (a - 1) * (tall ? 3 : 4.6)), ta = -s * REST * (a < 1 ? smooth(0, 1, a) : 1), still = calm(), ox = it.x; it.x = still ? tx : damp(it.x, tx, held || seeking ? 24 : a < .5 ? 5.2 : 4.6, dt); it.a = still ? ta : damp(it.a, ta, held || seeking ? 18 : 4.8, dt); it.y = damp(it.y || 0, n === at ? -pulled : 0, held ? 24 : 7, dt);
    const v = (it.x - ox) / Math.max(dt, .004); if (!still) { it.sv += (-v * .0017 - it.s * 2.04 - it.sv * .085) * dt * 9.6; const max = seeking || held ? .085 : .2; it.s = clamp(it.s + it.sv * dt * 5, -max, max); if (Math.abs(it.s) === max) it.sv *= .5; } it.o.position.set(it.x, it.y, 0); it.o.rotation.y = it.a; it.o.visible = Math.abs(it.x) < 120; if (it.g.sway.parent === it.o) it.g.sway.rotation.set(it.s * Math.sin(it.a), 0, it.s * Math.cos(it.a));
    return Math.abs(it.x - tx) + Math.abs(it.a - ta) + Math.abs(it.sv) * 9 + Math.abs(it.y) + (held ? 1 : 0); };
  const aim = (dt) => { const f = at - shift, pants = shown.reduce((m, id, n) => (cutOf(id) === 'pants' ? Math.max(m, 1 - smooth(0, 1, Math.abs(n - f))) : m), 0), per = (HOOK + 29.2 + 14.2 * pants + 1.9) / Math.max(120, floor - top), th = H * per, ty = -(H / 2 - top) * per, e = Math.abs(vh - th); vh = first ? th : damp(vh, th, seeking ? 14 : 3.4, dt); vy = first ? ty : damp(vy, ty, seeking ? 14 : 3.4, dt); first = false; const dist = vh / 2 / Math.tan(T.MathUtils.degToRad(cam.fov / 2)); cam.position.set(0, vy + 1.5, dist); cam.lookAt(0, vy, 0); return e; };
  const api = { scene, cam, dpr: phone ? 1.8 : 2, tone: T.NeutralToneMapping, on: false,
    resize(w, h) { W = w; H = h; cam.aspect = w / h; tall = w <= 820; cam.updateProjectionMatrix(); wake(); },
    enter(o) { api.on = true; order = o.order || o.shown; shown = o.shown; at = clamp(o.at ?? 0, 0, shown.length - 1); if (o.floor) floor = o.floor; top = o.top ?? (tall ? 112 : 98); first = true; seeking = !!o.seek; shift = 0; for (const it of items.values()) if (it) { seat(it); if (o.fresh) { const n = order.indexOf(it.id) - order.indexOf(shown[at]); it.x = n * 4 + (phone ? 26 : 60); } } fill(); wake(); },
    leave() { api.on = false; seeking = false; },
    // hang everything before anyone gets here, so the rail is never empty
    async preload(list) { if (!order.length) { order = shown = list; } await fill(); if (!api.on) await r.compileAsync(scene, cam); },
    // the page's scroll moves the rail directly: 3.4 means four tenths of the way from the fourth piece to the fifth
    seek(f) { f = clamp(f, 0, shown.length - 1); const n = Math.round(f); if (n === at && Math.abs(at - f - shift) < .0004) return; at = n; shift = n - f; wake(); }, floor(y) { floor = y; wake(); }, go(n) { at = clamp(n, 0, Math.max(0, shown.length - 1)); wake(); }, show(list, n) { shown = list; at = n; wake(); }, pick,
    // fingers: drag slides the whole rail, pull tugs the front piece, drop lets go and says where it landed
    drag(dx) { const u = (tall ? 13 : 15.5) / (vh / H); let k = dx / u; if ((at - k < 0) || (at - k > shown.length - 1)) k = clamp(k, at - shown.length + 1, at) + (k - clamp(k, at - shown.length + 1, at)) * .28; held = true; shift = k; wake(); },
    pull(dy) { held = true; pulled = dy * (vh / H) * (dy < 0 ? .25 : .8); wake(); },
    drop(v = 0) { const n = clamp(Math.round(at - shift - v), 0, shown.length - 1), from = shift; held = false; pulled = 0; shift = 0; if (from) at = n; wake(); return n; },
    // where a piece is on screen right now, in pixels, so the next page can pick it up from there
    rect(id) { const it = items.get(id); if (!it) return null; cam.updateMatrixWorld(); const p = new T.Vector3(it.x, 0, 0).project(cam), q = new T.Vector3(it.x, -10, 0).project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, per: (p.y - q.y) / 2 * H / 10, a: it.a }; },
    update(dt) { if (busy <= 0) return false; let e = aim(dt); for (const it of items.values()) if (it) e += place(it, dt); if (e < .012) busy -= dt; return true; } };
  return api;
}

// A single garment that lives in the page: it sits in a DOM slot, scrolls with it, and turns under your hand.
import * as T from 'three';
import { damp, clamp, calm } from './util';
import { studio } from './garment';
import { garment, HOOK } from './wardrobe';
export default function piece({ r }) {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(17, 1, 10, 2000); scene.environment = studio(r);
  const key = new T.DirectionalLight(0xffffff, 1.9), a1 = new T.DirectionalLight(0xffffff, 2.4), a2 = new T.DirectionalLight(0xffffff, 2.2), under = new T.DirectionalLight(0xffffff, 0); key.position.set(-16, 44, 66); a1.position.set(46, 12, -16); a2.position.set(-46, 12, -16); under.position.set(0, -40, 26); scene.add(key, a1, a2, under);
  const o = new T.Group(); scene.add(o); let g = null, slot = null, W = 1, H = 1, per = .07, back = false, spin = 0, a = 0, drag = null, off = { x: 0, y: 0, k: 1 }, s = 0, sv = 0, ly = 0, changed = null;
  let m = null, fresh = true, gone = false; const canvas = r.domElement, measure = () => { const c = canvas.getBoundingClientRect(), q = slot.getBoundingClientRect(), b = { left: q.left - c.left, top: q.top - c.top, width: q.width, height: q.height, bottom: q.bottom - c.top }, k = Math.min(b.height / (g.length + HOOK + 1.2), b.width / (g.cut === 'jacket' ? 23 : g.cut === 'crop' ? 18 : 21)); return { x: b.left + b.width / 2, y: b.top + (b.height - (g.length + HOOK) * k) / 2 + .3 * k, k, b }; };
  return { scene, cam, tone: T.NeutralToneMapping,
    resize(w, h) { W = w; H = h; cam.aspect = w / h; const d = 600; per = 2 * d * Math.tan(T.MathUtils.degToRad(8.5)) / h; cam.position.set(0, 0, d); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); fresh = true; },
    async prepare(q) { g = await garment(q.id); await Promise.race([g.prints, new Promise((f) => setTimeout(f, 1200))]); for (const t of g.textures) r.initTexture(t); g.put?.(); const it = g; g.prints.then(() => it.put?.()); if (g.mesh.material !== g.full) { const was = g.sway.parent, m = g.mesh; m.material = g.full; const job = r.compileAsync(m, cam, scene).catch(() => {}); m.material = g.lite; await Promise.race([job, new Promise((f) => setTimeout(f, 700))]); } if (!g.sway.parent) o.add(g.sway); },
    enter(q) { slot = q.slot; changed = q.onSide; back = false; spin = 0; o.clear(); o.add(g.sway); g.mesh.material = g.full; g.sway.position.set(0, 0, 0); g.sway.scale.setScalar(1); const l = q.light || {}; key.color.set(l.key || '#fff'); key.intensity = l.keyI ?? 1.9; a1.color.set(l.right || '#fff'); a1.intensity = l.rightI ?? 2.4; a2.color.set(l.left || '#fff'); a2.intensity = l.leftI ?? 2.2; under.color.set(l.under || '#fff'); under.intensity = l.underI ?? 0; scene.environmentIntensity = l.env ?? .85;
      document.documentElement.dataset.world = 'piece'; m = measure(); ly = scrollY; gone = false; if (q.from && !calm()) { off = { x: q.from.x - m.x, y: q.from.y - m.y, k: q.from.per / m.k }; a = q.from.a || 0; } else { off = { x: 0, y: calm() ? 0 : -H * .25, k: 1 }; a = calm() ? 0 : -.9; } s = 0; sv = calm() ? 0 : .06; },
    leave() { slot = null; }, side(b) { back = b; spin = 0; },
    down(x) { drag = { x, s: spin }; }, move(x) { if (drag) spin = drag.s + (x - drag.x) * .0105; },
    up() { if (!drag) return; drag = null; const f = Math.round(((back ? Math.PI : 0) + spin) / Math.PI), was = a; back = Math.abs(f) % 2 === 1; a = was - f * Math.PI + (back ? Math.PI : 0); spin = 0; changed?.(back); },
    update(dt, t) { if (!slot?.isConnected || !g) return true; if (fresh) { m = measure(); fresh = false; } if (scrollY > m.b.bottom + 60) { gone = true; return false; } for (const k of ['x', 'y']) off[k] = damp(off[k], 0, 4.2, dt); off.k = damp(off.k, 1, 4.2, dt);
      a = damp(a, (back ? Math.PI : 0) + spin, drag ? 20 : 4.6, dt); const vel = gone ? 0 : (ly - scrollY) / Math.max(dt, .004); ly = scrollY; gone = false; if (!calm()) { sv += (clamp(vel, -2600, 2600) * .0000075 - s * 2.04 - sv * .09) * dt * 9.6; s = clamp(s + sv * dt * 5, -.2, .2); }
      o.position.set((m.x + off.x - W / 2) * per, -(m.y + off.y - H / 2) * per, 0); o.scale.setScalar(m.k * off.k * per); o.rotation.y = a; g.sway.rotation.set(s * .6 + (calm() ? 0 : Math.sin(t * .8) * .006), 0, s * .5 + (calm() ? 0 : Math.sin(t * .63) * .008)); return true; } };
}

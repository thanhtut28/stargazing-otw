// One canvas and one renderer for the whole site. Pages ask for a world; the last one keeps drawing until the next is ready, so nothing flashes.
import * as T from 'three';
const WORLDS = { night: () => import('./night'), rail: () => import('./rail'), piece: () => import('./piece'), street: () => import('./street') };

class Stage {
  worlds = {}; active = null; want = null; ok = true; size = [1, 1];
  mount(canvas) {
    if (this.canvas === canvas) return; this.canvas = canvas;
    try { this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { this.ok = false; document.documentElement.classList.add('no-gl'); return; }
    const fit = (e) => { const w = canvas.clientWidth, h = canvas.clientHeight; if (e && w === this.size[0] && h === this.size[1]) return; this.size = [w, h]; if (e) this.due = true; else this.apply(); }; addEventListener('resize', fit); fit();
    canvas.addEventListener('webglcontextrestored', () => { this.due = true; });
    let prev = performance.now(), t = 0; this.r.setAnimationLoop((now) => { const real = Math.min(.4, (now - prev) / 1000), dt = Math.min(.04, real); prev = now; this.t = t += dt; const w = this.active; if (!w) return; const fresh = this.due; if (fresh) { this.due = false; this.apply(); w.resize(...this.size); } if (w.update(dt, t, real) !== false || fresh) { this.r.render(w.scene, w.cam); this.pace(real * 1000); } else this.run = 0; });
    this.up?.();
  }
  // If a phone can't keep up, draw slightly fewer pixels instead of fewer frames. It never drops below 1x and only moves one step at a time.
  scale = 1; run = 0; sum = 0; slow = 0;
  pace(ms) { if (ms > 120) return; this.sum += ms; if (++this.run < 45) return; const avg = this.sum / this.run; this.run = this.sum = 0; this.slow = avg > 21 ? this.slow + 1 : 0; if (this.slow < 2 || this.scale <= .55) return; this.slow = 0; this.scale *= .82; this.due = true; } // changing size wipes the canvas, so it happens right before the next drawing, never after one
  booted = new Promise((f) => { this.up = f; });
  apply() { const w = this.active, r = this.r; if (!r) return; r.setPixelRatio(Math.max(Math.min(1, devicePixelRatio), Math.min(devicePixelRatio, w?.dpr || 2) * this.scale)); r.setSize(...this.size, false); if (!w) return; r.toneMapping = w.tone ?? T.NoToneMapping; r.toneMappingExposure = w.exposure ?? 1; r.shadowMap.enabled = !!w.shadows; if (w.shadows) r.shadowMap.type = w.shadows; r.setClearColor(0, 0); }
  // let the graphics driver build a world's shaders in the background before it is first shown
  async compile(w) { const r = this.r, was = [r.toneMapping, r.shadowMap.enabled, r.shadowMap.type]; r.toneMapping = w.tone ?? T.NoToneMapping; r.shadowMap.enabled = !!w.shadows; if (w.shadows) r.shadowMap.type = w.shadows; let job; try { job = r.compileAsync(w.scene, w.cam); } catch { /* compiled on first draw instead */ } [r.toneMapping, r.shadowMap.enabled, r.shadowMap.type] = was; await Promise.race([job, new Promise((f) => setTimeout(f, 1500))]); }
  load(name) { return (this.worlds[name] ||= WORLDS[name]().then((m) => m.default(this))); }
  async use(name, opts = {}) {
    const me = (this.want = {}); await this.booted; if (!this.ok) return null; const w = await this.load(name); if (this.want !== me) return null;
    await w.prepare?.(opts); if (this.want !== me) return null;
    if (!w.warm) { w.warm = true; await this.compile(w); if (this.want !== me) return null; }
    if (this.active !== w) { this.active?.leave?.(); this.active = w; this.run = this.sum = this.slow = 0; this.apply(); } w.resize(...this.size); w.enter?.(opts); document.documentElement.dataset.world = name; w.update(.016, this.t || 0, .016); this.r.render(w.scene, w.cam); return w; // draw now, so the swap never shows an empty frame
  }
  stop(name) { if (this.active && this.worlds[name] && document.documentElement.dataset.world === name) { this.active.leave?.(); this.active = null; this.r?.clear(); } }
}
export const stage = (globalThis.__stage ||= new Stage());

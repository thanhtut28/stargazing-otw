// Hands heavy number work to a background thread. If a browser blocks workers, it runs here instead.
let w, n = 0; const wait = new Map(), here = async (job, args) => (await import('./stars'))[job](args);
export function think(job, args) {
  if (w === undefined) { try { w = new Worker(new URL('./stars.worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { const p = wait.get(data.id); wait.delete(data.id); if (!p) return; data.err ? here(p.job, p.args).then(p.ok, p.no) : p.ok(data.out); }; w.onerror = () => { w = null; for (const p of wait.values()) here(p.job, p.args).then(p.ok, p.no); wait.clear(); }; } catch { w = null; } }
  if (!w) return here(job, args); return new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, job, args }); w.postMessage({ id, job, args }); });
}
/* wait for a quiet moment before doing optional work on the page's own thread */
export const quiet = (max = 600) => new Promise((f) => (globalThis.requestIdleCallback ? requestIdleCallback(() => f(), { timeout: max }) : setTimeout(f, 60)));

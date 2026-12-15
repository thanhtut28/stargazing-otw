// where a garment was on screen when you left a page, so the next one can pick it up from there
export type From = { x: number; y: number; per: number; a: number };
let held: { id: string; from: From; at: number } | null = null;
export const hold = (id: string, from: From | null) => { held = from ? { id, from, at: performance.now() } : null; };
export const take = (id: string) => { const h = held; held = null; return h && h.id === id && performance.now() - h.at < 6000 ? h.from : null; };
export const last = { id: '' };

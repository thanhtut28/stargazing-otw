'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Photo } from './marks';
import css from './Viewer.module.css';
type Img = { url: string; w: number; h: number; lqip?: string };
/* Full-screen photos. Swiping is the browser's own scrolling; double-tap zooms; pull down to close. */
export function Viewer({ photos, name, at, onClose }: { photos: Img[]; name: string; at: number | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), strip = useRef<HTMLDivElement>(null), [i, setI] = useState(0), [zoom, setZoom] = useState(-1), g = useRef({ x: 0, y: 0, t: 0, on: false, tap: 0 });
  const shut = useCallback(() => { const e = ref.current!; e.removeAttribute('data-in'); setTimeout(() => { e.close(); e.style.removeProperty('--y'); setZoom(-1); onClose(); }, 240); }, [onClose]);
  useEffect(() => { const e = ref.current!; if (at === null || e.open) return; e.showModal(); setI(at); strip.current!.scrollTo({ left: at * innerWidth, behavior: 'instant' }); requestAnimationFrame(() => e.setAttribute('data-in', '')); }, [at]);
  const step = (n: number) => strip.current!.scrollTo({ left: Math.max(0, Math.min(photos.length - 1, i + n)) * innerWidth, behavior: 'smooth' });
  const down = (e: React.PointerEvent) => { Object.assign(g.current, { x: e.clientX, y: e.clientY, t: performance.now(), on: true }); };
  const move = (e: React.PointerEvent) => { const q = g.current, dy = e.clientY - q.y; if (q.on && zoom < 0 && e.pointerType !== 'mouse' && dy > 8 && dy > Math.abs(e.clientX - q.x)) ref.current!.style.setProperty('--y', dy + 'px'); };
  const up = (e: React.PointerEvent, k: number) => { const q = g.current; if (!q.on) return; q.on = false; const dy = e.clientY - q.y, dx = e.clientX - q.x, n = performance.now(); if (zoom < 0 && e.pointerType !== 'mouse' && dy > 100 && dy > Math.abs(dx)) return shut(); ref.current!.style.removeProperty('--y'); if (Math.hypot(dx, dy) < 10) { if (n - q.tap < 320) { setZoom(zoom === k ? -1 : k); q.tap = 0; } else q.tap = n; } };
  return <dialog ref={ref} className={css.viewer} aria-label={`${name} photos`} data-lenis-prevent onCancel={(e) => { e.preventDefault(); shut(); }} onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } }}>
    {at !== null && <div ref={strip} className={css.strip} onScroll={(e) => { const n = Math.round(e.currentTarget.scrollLeft / innerWidth); if (n !== i) { setI(n); setZoom(-1); } }} style={zoom >= 0 ? { overflowX: 'hidden' } : undefined}>
      {photos.map((p, k) => <div data-k={k} key={p.url} className={zoom === k ? css.big : ''} onPointerDown={down} onPointerMove={move} onPointerUp={(e) => up(e, k)} onPointerCancel={() => { g.current.on = false; ref.current?.style.removeProperty('--y'); }}><Photo src={p.url} w={p.w} h={p.h} lqip={p.lqip} alt={`${name}, photo ${k + 1}`} sizes={zoom === k ? '230vw' : '100vw'} eager={Math.abs(k - i) < 2} /></div>)}
    </div>}
    <footer><span>{i + 1} of {photos.length}</span><button type="button" onClick={() => step(-1)} disabled={i === 0}>Previous</button><button type="button" onClick={() => step(1)} disabled={i === photos.length - 1}>Next</button><button type="button" onClick={shut}>Close</button></footer>
  </dialog>;
}

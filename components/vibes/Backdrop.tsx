'use client';
import { useEffect, useRef } from 'react';
import type { Piece } from '@/lib/catalog';
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function useCanvas(draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number, first: boolean) => void, fps = 60, scale = 1) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!; let id = 0, lastT = -1e9, first = true; const fit = () => { const b = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(b.width * scale)); c.height = Math.max(1, Math.round(b.height * scale)); first = true; }; fit(); addEventListener('resize', fit);
    const loop = (t: number) => { id = requestAnimationFrame(loop); if (t - lastT < 1000 / fps - 2) return; const b = c.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; lastT = t; draw(g, c.width, c.height, t / 1000, first); first = false; if (calm()) cancelAnimationFrame(id); }; id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); removeEventListener('resize', fit); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); return ref;
}
/* TV snow in the print's own lilac and green cast */
function Snow({ className }: { className?: string }) {
  const img = useRef<ImageData | null>(null), ref = useCanvas((g, w, h, t, first) => { if (first || !img.current) img.current = g.createImageData(w, h); const d = img.current.data, roll = (t * .22) % 1.4 * h; for (let i = 0, p = 0; p < d.length; i++, p += 4) { const y = (i / w) | 0, v = 70 + Math.random() * 185, b = Math.abs(y - roll) < h * .05 ? .55 : 1, c = Math.random(); d[p] = v * b * (c < .3 ? 1.04 : .93); d[p + 1] = v * b * (c > .7 ? 1.04 : .9); d[p + 2] = v * b * 1.04; d[p + 3] = 255; } g.putImageData(img.current, 0, 0); }, 18, .42);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
function Rain() {
  const s = useRef<number[][]>([]), ref = useCanvas((g, w, h, _t, first) => { if (first) s.current = Array.from({ length: Math.round(w / 9) }, () => [Math.random() * w, Math.random() * h, .5 + Math.random()]); g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(225,235,230,.34)'; g.lineWidth = 1; g.beginPath(); for (const p of s.current) { g.moveTo(p[0], p[1]); g.lineTo(p[0] - 3 * p[2], p[1] + 26 * p[2]); p[1] += 21 * p[2]; p[0] -= 2.4 * p[2]; if (p[1] > h) { p[1] = -30; p[0] = Math.random() * (w + 60); } } g.stroke(); });
  return <canvas ref={ref} className="bd-rain" aria-hidden="true" />;
}
function Embers() {
  const s = useRef<number[][]>([]), ref = useCanvas((g, w, h, t, first) => { if (first) s.current = Array.from({ length: Math.round(w / 11) }, () => [Math.random() * w, Math.random() * h, .3 + Math.random() ** 3 * 2.2, Math.random() * 6.3]); g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; for (const p of s.current) { const k = p[1] / h; g.fillStyle = `rgba(255,${(90 + 110 * k) | 0},${(20 + 50 * k) | 0},${Math.min(1, k * 1.5) * (.55 + .45 * Math.sin(t * 7 + p[3] * 5))})`; g.beginPath(); g.arc(p[0], p[1], p[2], 0, 6.3); g.fill(); p[1] -= .5 + p[2] * .75; p[0] += Math.sin(t * .9 + p[3]) * .7; if (p[1] < -8) { p[1] = h + 8; p[0] = Math.random() * w; } } });
  return <canvas ref={ref} className="bd-embers" aria-hidden="true" />;
}
export function Backdrop({ p }: { p: Piece }) {
  const at = (u: string, n: number, blur = 0) => `${u}?w=${n}&auto=format&q=60${blur ? `&blur=${blur}` : ''}`, pics = p.photos.length ? p.photos : [p.cover];
  switch (p.vibe) {
    case 'static': return <div className="bd bd-static" aria-hidden="true"><Snow /><div className="bl"><span>Glitch</span><span>Core</span></div></div>;
    case 'thirteen': return <div className="bd bd-thirteen" aria-hidden="true"><Rain /></div>;
    case 'club': return <div className="bd bd-club" aria-hidden="true">{[p.cover, ...pics].slice(0, 4).map((x, i) => <i key={x.url} style={{ backgroundImage: `url(${at(x.url, 500, 60)})`, animationDelay: `${i * -7}s` }} />)}</div>;
    case 'flash': return <div className="bd bd-flash" aria-hidden="true"><i /></div>;
    case 'soda': return <div className="bd bd-soda" aria-hidden="true"><div><span className="bd-words bl">{p.name.split(' ').map((w) => <b key={w}>{w}</b>)}</span><span className="bd-bars">{[...p.path.repeat(3)].slice(0, 40).map((c, i) => <i key={i} style={{ width: 1 + (c.charCodeAt(0) + i) % 4 }} />)}</span></div></div>;
    case 'layers': return <div className="bd bd-layers bl" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} data-depth={i}>{p.name}</span>)}</div>;
    case 'fire': return <div className="bd bd-fire" aria-hidden="true"><Embers /></div>;
  }
}

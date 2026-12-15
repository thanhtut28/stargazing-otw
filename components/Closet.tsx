'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stage } from '@/stage/stage';
import { Ground } from './Shell';
import { Tick } from './marks';
import { hold, last } from './handoff';
import { Sheet } from './Sheet';
import css from './Closet.module.css';
export type Item = { id: string; path: string; name: string; type: string; kind: string; price: string; soldOut: boolean; tint?: string; cover?: string };
const KINDS = ['All', 'Tees', 'Jacket', 'Pants'];
/* eslint-disable @typescript-eslint/no-explicit-any */
export function Closet({ pieces }: { pieces: Item[] }) {
  const router = useRouter(), [sheet, setSheet] = useState(false), [kind, setKind] = useState('All'), [id, setId] = useState(pieces[Math.min(5, pieces.length - 1)].id), shown = useMemo(() => pieces.filter((p) => kind === 'All' || p.kind === kind), [kind, pieces]);
  const at = Math.max(0, shown.findIndex((p) => p.id === id)), p = shown[at], world = useRef<any>(null), panel = useRef<HTMLDivElement>(null), hit = useRef<HTMLDivElement>(null), now = useRef({ shown, at }); now.current = { shown, at };
  const go = useCallback((n: number) => { const s = now.current.shown, q = s[Math.max(0, Math.min(s.length - 1, n))]; setId(q.id); }, []);
  const open = useCallback((q: Item) => { last.id = q.id; hold(q.id, world.current?.rect(q.id)); router.push(`/closet/${q.path}`); }, [router]);
  useEffect(() => {
    let dead = false; const start = last.id && pieces.some((x) => x.id === last.id) ? last.id : id; if (start !== id) setId(start);
    const floor = () => panel.current?.getBoundingClientRect().top ?? innerHeight * .7;
    stage.use('rail', { order: pieces.map((x) => x.id), shown: pieces.map((x) => x.id), at: pieces.findIndex((x) => x.id === start), floor: floor(), fresh: !last.id }).then((w) => { if (!dead) { world.current = w; w?.floor(floor()); } }); stage.load('piece');
    const ro = new ResizeObserver(() => world.current?.floor(floor())); ro.observe(panel.current!); const rs = () => world.current?.floor(floor()); addEventListener('resize', rs);
    let sum = 0, t = 0; const wheel = (e: WheelEvent) => { const n = performance.now(); if (n - t > 260) sum = 0; t = n; sum += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(sum) > 70) { go(now.current.at + Math.sign(sum)); sum = 0; t = n + 120; } };
    const key = (e: KeyboardEvent) => { if ((e.target as HTMLElement).matches('input')) return; if (e.key === 'ArrowLeft') go(now.current.at - 1); if (e.key === 'ArrowRight') go(now.current.at + 1); };
    const h = hit.current!; h.addEventListener('wheel', wheel, { passive: true }); addEventListener('keydown', key);
    return () => { dead = true; world.current = null; ro.disconnect(); removeEventListener('resize', rs); h.removeEventListener('wheel', wheel); removeEventListener('keydown', key); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { world.current?.show(shown.map((x) => x.id), at); const t = setTimeout(() => router.prefetch(`/closet/${shown[at].path}`), 450); return () => clearTimeout(t); }, [shown, at, router]);
  // one finger: sideways moves the rail, down pulls the front piece off it, a tap opens
  const g = useRef({ on: false, axis: '', x: 0, y: 0, lx: 0, lt: 0, v: 0, vh: 0 });
  const down = (e: React.PointerEvent) => { if (e.button) return; Object.assign(g.current, { on: true, axis: '', x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), v: 0, vh: innerWidth <= 820 ? innerWidth * .62 : 330 }); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e: React.PointerEvent) => {
    const q = g.current, w = world.current; if (!q.on) { if (e.pointerType === 'mouse') (e.currentTarget as HTMLElement).style.cursor = (w?.pick(e.clientX, e.clientY) ?? -1) >= 0 ? 'pointer' : ''; return; }
    const dx = e.clientX - q.x, dy = e.clientY - q.y, n = performance.now(); if (!q.axis && Math.hypot(dx, dy) > 8) q.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (q.axis === 'x') { q.v = .7 * q.v + .3 * (e.clientX - q.lx) / Math.max(1, n - q.lt); q.lx = e.clientX; q.lt = n; w?.drag(dx); } else if (q.axis === 'y') w?.pull(dy);
  };
  const up = (e: React.PointerEvent) => {
    const q = g.current, w = world.current; if (!q.on) return; q.on = false;
    if (q.axis === 'x') { const still = performance.now() - q.lt > 90, v = still ? 0 : q.v; let n = w?.drop(v * 190 / q.vh) ?? at; if (n === at && Math.abs(v) > .35) n = Math.max(0, Math.min(shown.length - 1, at - Math.sign(v))); if (n !== at) { navigator.vibrate?.(7); go(n); } return; }
    if (q.axis === 'y') { if (e.clientY - q.y > 88) { navigator.vibrate?.(12); return open(p); } w?.drop(); return; }
    const n = w?.pick(e.clientX, e.clientY) ?? -1; if (n >= 0) { if (n === at) open(p); else go(n); }
  };
  const list = (q: Item) => `${q.name}${q.tint ? `, ${q.tint}` : ''}`, filters = KINDS.map((k) => <Tick key={k} name={sheet ? 'kind-sheet' : 'kind'} value={k} checked={k === kind} onChange={setKind}>{k}<em>{k === 'All' ? pieces.length : pieces.filter((x) => x.kind === k).length}</em></Tick>);
  return <main className={css.closet}>
    <Ground bg="#ececed" ink="#0a0a0a" />
    <h1 className="sr">Closet</h1>
    <div ref={hit} className={css.hit} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { g.current.on = false; world.current?.drop(); }} />
    <div ref={panel} className={css.panel}>
      <section className={css.now} aria-live="polite" key={p.id}>
        <h2 className="bl">{p.name}</h2>
        <p><span>{p.type}</span><span>{p.price}{p.soldOut ? ', sold out' : ''}</span></p>
        <Link className="btn" href={`/closet/${p.path}`} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); open(p); }}>View {p.name}</Link>
      </section>
      <ul className={css.index}>{pieces.map((q) => { const off = !shown.includes(q); return <li key={q.id}><button type="button" disabled={off} aria-current={q.id === p.id ? 'true' : undefined} onClick={() => setId(q.id)}><span>{q.name}{q.tint ? `, ${q.tint}` : ''}</span><span>{q.soldOut ? 'Sold out' : q.price}</span></button></li>; })}</ul>
      <footer className={css.foot}>
        <fieldset><legend className="sr">Show</legend>{filters}</fieldset>
        <button type="button" className={css.all} onClick={() => setSheet(true)}>All {pieces.length} pieces</button>
        <div className={css.step}><span>{at + 1} of {shown.length}</span><button type="button" aria-label="Previous piece" disabled={at === 0} onClick={() => go(at - 1)}><svg viewBox="0 0 16 16"><path d="M10 2 4 8l6 6" /></svg></button><button type="button" aria-label="Next piece" disabled={at === shown.length - 1} onClick={() => go(at + 1)}><svg viewBox="0 0 16 16"><path d="m6 2 6 6-6 6" /></svg></button></div>
      </footer>
    </div>
    <Sheet open={sheet} onClose={() => setSheet(false)} title="On the rail">
      <fieldset className={css.kinds}><legend className="sr">Show</legend>{sheet && filters}</fieldset>
      <ul className={css.list}>{sheet && shown.map((q) => <li key={q.id}><button type="button" aria-current={q.id === p.id ? 'true' : undefined} onClick={() => { setId(q.id); setSheet(false); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${q.cover}?w=200&h=250&fit=crop&crop=entropy&auto=format&q=70`} width={72} height={90} alt="" loading="lazy" /><span><b>{list(q)}</b><small>{q.type}</small></span><span>{q.soldOut ? 'Sold out' : q.price}</span></button></li>)}</ul>
    </Sheet>
  </main>;
}

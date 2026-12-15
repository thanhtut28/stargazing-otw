'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { stage } from '@/stage/stage';
import { Mark } from './marks';
import { Foot } from './Foot';
import { hold, last } from './handoff';
import type { Item } from './Closet';
import css from './Home.module.css';
const SEEN = ['glitch-core', 'tricky-13', 'maverick'], LINE = ['They', 'stargazed', 'about', 'rich', 'life.'];
/* eslint-disable @typescript-eslint/no-explicit-any */
export function Home({ pieces, partners }: { pieces: (Item & { line: string })[]; partners: string[] }) {
  const root = useRef<HTMLElement>(null), day = useRef<HTMLElement>(null), rail = useRef<HTMLElement>(null), panel = useRef<HTMLDivElement>(null), router = useRouter(), swipe = useRef<{ x: number; y: number; l: number; m: number } | null>(null), [formed, setFormed] = useState(false), [at, setAt] = useState(0), p = pieces[at];
  useEffect(() => {
    let dirty = true, ly = -1, lh = 0, bg = '', nav = '', world: 'night' | 'rail' | '' = '', live: any = null, n = -1, dead = false, marks: { y: number; b: number }[] = []; const st = document.documentElement.style, R = root.current!, words = [...R.querySelectorAll<HTMLElement>('[data-w]')], caps = [...R.querySelectorAll<HTMLElement>('[data-cap]')], lineEl = R.querySelector<HTMLElement>('[data-beat="1"]')!;
    st.setProperty('--ink', '#fff'); st.setProperty('--nav', '#fff'); st.setProperty('--bg', scrollY > innerHeight ? '#ececed' : '#030305');
    let box = { day: [0, 1], line: [0, 1], rail: [0, 1] }, wide = 0;
    const measure = () => { const at = (e: HTMLElement) => { const b = e.getBoundingClientRect(); return [b.top + scrollY, b.height]; }; wide = innerWidth; box = { day: at(day.current!), line: at(lineEl), rail: at(rail.current!) }; marks = [...R.querySelectorAll<HTMLElement>('[data-beat]')].map((e) => { const [t, h] = at(e), k = +e.dataset.beat!; return { b: k, y: k === 0 ? 0 : t + h / 2 - innerHeight / 2 }; }); dirty = true; };
    const resized = () => { if (innerWidth !== wide || matchMedia('(hover:hover)').matches) measure(); else dirty = true; }; // a phone's address bar sliding away is not a resize
    const floor = () => panel.current!.parentElement!.offsetHeight - panel.current!.offsetHeight; let lastFloor = 0;
    const swap = async (w: 'night' | 'rail', beat: number) => { world = w; const x = await stage.use(w, w === 'night' ? { beat, onFormed: () => setFormed(true) } : { order: pieces.map((q) => q.id), shown: pieces.map((q) => q.id), at: Math.max(0, n), fresh: true, seek: true, floor: floor() }); if (dead || world !== w) return; live = x; R.dataset.phase = w; dirty = true; };
    const tick = () => {
      const y = scrollY, H = innerHeight; if (y === ly && H === lh && !dirty) return; ly = y; lh = H; dirty = false; let b = 0; for (let i = 0; i + 1 < marks.length; i++) if (y >= marks[i].y) b = marks[i].b + Math.min(1, (y - marks[i].y) / Math.max(1, marks[i + 1].y - marks[i].y)) * (marks[i + 1].b - marks[i].b);
      const d = { top: box.day[0] - y, height: box.day[1] }, want = d.top + d.height * .62 < H * .9 && d.top < -H * .1 ? 'rail' : 'night'; if (want !== world) swap(want, b); if (world === 'night' && live?.beat) { live.beat(b); live.day((d.top + scrollY - y) / H); }
      const foot = box.rail[0] + box.rail[1] - H - y, ink = foot < 40 || (d.top > 44 && world === 'night') ? '#fff' : '#0a0a0a'; if (ink !== nav) st.setProperty('--nav', (nav = ink)); const nb = y > H ? '#ececed' : '#030305'; if (nb !== bg) st.setProperty('--bg', (bg = nb));
      const l = { top: box.line[0] - y, height: box.line[1] }, q = (H * .35 - l.top) / (l.height - H * .5); if (l.top < H && l.top + l.height > 0) words.forEach((e, i) => { const k = Math.max(0, Math.min(1, (q - i * .11) / .16)), o = Math.max(0, Math.min(1, (1.02 - q) / .16)); e.style.opacity = String(k * o); e.style.transform = `translateY(${(1 - k) * 46 - (1 - o) * 60}px)`; });
      caps.forEach((e, i) => { const a = Math.abs(b - (i + 2)); e.style.opacity = String(Math.max(0, Math.min(1, (.36 - a) / .14))); e.style.visibility = a < .36 ? 'visible' : 'hidden'; });
      const r = { top: box.rail[0] - y, height: box.rail[1] }, f = Math.max(0, Math.min(1, -r.top / (r.height - H * 2))) * (pieces.length - 1), k = Math.round(f); if (k !== n) { n = k; setAt(k); } if (world === 'rail') { const w = Math.floor(f), e = Math.max(0, Math.min(1, (f - w - .25) / .5)); live?.seek?.(w + e * e * (3 - 2 * e)); } // each piece rests in the middle for a moment before the next if (world === 'rail') { const f = floor(); if (f !== lastFloor) { lastFloor = f; live?.floor?.(f); } }
    };
    measure(); tick(); gsap.ticker.add(tick); addEventListener('resize', resized); const i = setTimeout(measure, 600), name = setTimeout(() => setFormed(true), 1100); /* the name never waits for the stars */ const early = setTimeout(() => stage.load('rail').then((w) => w?.preload(pieces.map((q) => q.id))), 1500);
    return () => { dead = true; clearTimeout(i); clearTimeout(name); clearTimeout(early); gsap.ticker.remove(tick); removeEventListener('resize', resized); };
  }, [pieces]);
  const view = (q: Item) => async (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); last.id = q.id; const w = document.documentElement.dataset.world === 'rail' ? await stage.load('rail') : null; hold(q.id, w?.rect(q.id) ?? null); router.push(`/closet/${q.path}`); };
  return <main ref={root} className={css.home} data-phase="night">
    <section className={css.top} data-beat={0}><h1 className={formed ? css.on : ''}><span className="sr">Stargazing</span><Mark k="word" /></h1></section>
    <section className={css.line} data-beat={1}><p className="bl">{LINE.map((w) => <span key={w} data-w>{w}</span>)}</p></section>
    {SEEN.map((id, i) => { const q = pieces.find((x) => x.id === id); return q ? <section key={id} className={css.con} data-beat={i + 2}><div data-cap className={i % 2 ? css.right : ''}><h2 className="bl">{q.name}</h2><p>{q.line}</p><Link className="btn" href={`/closet/${q.path}`} onClick={view(q)}>View {q.name}</Link></div></section> : null; })}
    <section ref={day} className={css.day} data-beat={5} aria-hidden="true" />
    <section ref={rail} className={css.rail} style={{ '--n': pieces.length } as React.CSSProperties}><div className={css.stick} onPointerDown={(e) => { if (!(e.target as HTMLElement).closest('a')) swipe.current = { x: e.clientX, y: e.clientY, l: e.clientX, m: 0 }; }} onPointerMove={(e) => { const q = swipe.current; if (!q) return; q.m = Math.max(q.m, Math.hypot(e.clientX - q.x, e.clientY - q.y)); if (q.m > 8) { const r = rail.current!, per = (r.offsetHeight - innerHeight * 2) / pieces.length; scrollBy({ top: -(e.clientX - q.l) * per / (innerWidth <= 820 ? innerWidth * .5 : 300), behavior: 'instant' }); q.l = e.clientX; } }} onPointerUp={async (e) => { const q = swipe.current; swipe.current = null; if (!q || q.m > 8) return; const w = await stage.load('rail'), k = w?.pick?.(e.clientX, e.clientY) ?? -1; if (k >= 0) { const o = pieces[k]; last.id = o.id; hold(o.id, w.rect(o.id)); router.push(`/closet/${o.path}`); } }} onPointerCancel={() => { swipe.current = null; }}><div ref={panel} className={css.panel}><div key={p.id} className={css.now}><h2 className="bl">{p.name}</h2><p><span>{p.type}</span><span>{p.price}{p.soldOut ? ', sold out' : ''}</span></p></div><div className={css.go}><Link className="ul on" href={`/closet/${p.path}`} onClick={view(p)}>View {p.name}</Link><Link className="btn" href="/closet">Open the closet</Link></div></div></div></section>
    <div className={css.foot}><Foot partners={partners} /></div>
  </main>;
}

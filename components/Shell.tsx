'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { stage } from '@/stage/stage';
import { Mark } from './marks';
gsap.registerPlugin(ScrollTrigger); if (typeof window !== 'undefined') ScrollTrigger.config({ ignoreMobileResize: true });

export function Shell() {
  const ref = useRef<HTMLCanvasElement>(null), path = usePathname(), lenis = useRef<Lenis | null>(null);
  useEffect(() => {
    stage.mount(ref.current!);
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const l = (lenis.current = new Lenis({ lerp: .11, anchors: true, syncTouch: false })); l.on('scroll', ScrollTrigger.update); const f = (t: number) => l.raf(t * 1000); gsap.ticker.add(f); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(f); l.destroy(); lenis.current = null; };
  }, []);
  // Opening a page always starts at the top, and stays there. A trackpad or free-spinning wheel keeps sending momentum after the click,
  // so for a moment nothing but a clearly new scroll gets through. Going Back does the opposite: it returns to where you were.
  const wheel = useRef({ at: -1e9, d: 0, steady: 0, left: false, since: -1e9 }), seen = useRef<Record<string, number>>({}), popped = useRef(false), first = useRef(true), here = useRef(path);
  useEffect(() => {
    history.scrollRestoration = 'manual';
    const f = (e: WheelEvent) => {
      const w = wheel.current, n = e.timeStamp, d = Math.abs(e.deltaY) + Math.abs(e.deltaX), gap = n - w.at, age = n - w.since; w.steady = d >= w.d && d > 40 ? w.steady + 1 : 0; // coasting only ever slows down; a hand on the wheel doesn't
      if (w.left && age > 700 && (gap > 140 || d > w.d * 1.8 + 12 || w.steady > 18 || age > 8000)) w.left = false;
      w.at = n; w.d = d; if (w.left) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    const pop = () => { popped.current = true; }, keep = () => { if (location.pathname === here.current && performance.now() - wheel.current.since > 700) seen.current[here.current] = scrollY; }, free = () => { wheel.current.left = false; };
    addEventListener('wheel', f, { passive: false, capture: true }); addEventListener('popstate', pop); addEventListener('scroll', keep, { passive: true }); addEventListener('touchstart', free, { passive: true }); addEventListener('keydown', free);
    return () => { removeEventListener('wheel', f, { capture: true }); removeEventListener('popstate', pop); removeEventListener('scroll', keep); removeEventListener('touchstart', free); removeEventListener('keydown', free); };
  }, []);
  // on phones the menu steps aside while you read down, and comes back the moment you scroll up
  const head = useRef<HTMLElement>(null);
  useEffect(() => { let y = scrollY, run = 0; const f = () => { const n = Math.max(0, scrollY), d = n - y; y = n; run = Math.sign(d) === Math.sign(run) ? run + d : d; if (n < 90 || run < -24) head.current?.removeAttribute('data-away'); else if (run > 24) head.current?.setAttribute('data-away', ''); }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    head.current?.removeAttribute('data-away'); const back = popped.current, to = back ? seen.current[path] || 0 : 0, w = wheel.current, t0 = performance.now(); popped.current = false; here.current = path; w.left = true; w.since = t0; w.steady = 0;
    const put = () => { lenis.current?.resize(); lenis.current?.scrollTo(to, { immediate: true, force: true }); scrollTo({ top: to, behavior: 'instant' }); }; put();
    let id = 0; const hold = () => { if (!w.left || performance.now() - t0 > 650) return; if (Math.abs(scrollY - to) > 1) put(); id = requestAnimationFrame(hold); }; id = requestAnimationFrame(hold);
    const r = setTimeout(() => ScrollTrigger.refresh(), 300); return () => { cancelAnimationFrame(id); clearTimeout(r); };
  }, [path]);
  const solid = ['/', '/closet', '/about', '/closet/safe-house'].includes(path); // elsewhere the menu inverts whatever is behind it
  return <>
    <canvas id="stage" ref={ref} aria-hidden="true" />
    <header ref={head} className={`bar${solid ? '' : ' blend'}`}>
      <Link href="/" aria-label="Stargazing, home"><Mark k="star" /></Link>
      <nav>{([['Closet', '/closet'], ['About', '/about']] as const).map(([t, h]) => <Link key={h} href={h} className="ul" aria-current={path === h ? 'page' : path.startsWith(h) ? 'true' : undefined}>{t}</Link>)}</nav>
    </header>
  </>;
}
/* sets the page colour on <html>, so moving between pages melts from one to the next */
export function Ground({ bg, ink, nav }: { bg: string; ink: string; nav?: string }) {
  useEffect(() => { const s = document.documentElement.style; s.setProperty('--bg', bg); s.setProperty('--ink', ink); s.setProperty('--nav', nav || ink); }, [bg, ink, nav]); return null;
}

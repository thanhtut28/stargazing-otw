'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stage } from '@/stage/stage';
import type { Piece as P } from '@/lib/catalog';
import type { Vibe } from '@/content/pieces';
import { Ground } from './Shell';
import { Tick } from './marks';
import { last, take } from './handoff';
import { Viewer } from './Viewer';
import { Backdrop } from './vibes/Backdrop';
import { Gallery } from './vibes/Gallery';
import './vibes/vibes.css';
const LOOK: Record<Vibe, { bg: string; ink: string }> = { static: { bg: '#08080a', ink: '#efedf4' }, thirteen: { bg: '#171c18', ink: '#e3e7df' }, club: { bg: '#170a2e', ink: '#ffffff' }, flash: { bg: '#e4d9bd', ink: '#1b1418' }, soda: { bg: '#ebe9e5', ink: '#131313' }, layers: { bg: '#2a2625', ink: '#ece6e1' }, fire: { bg: '#0b120d', ink: '#f8ecd9' } };
const look = (v: Vibe, vars?: Record<string, string>) => ({ bg: vars?.['--bg'] || LOOK[v].bg, ink: vars?.['--ink'] || LOOK[v].ink });
/* eslint-disable @typescript-eslint/no-explicit-any */
export function Piece({ p, next }: { p: P; next: { id: string; path: string; name: string; type: string; price: string; vibe: Vibe; vars?: Record<string, string> } }) {
  const root = useRef<HTMLElement>(null), slot = useRef<HTMLDivElement>(null), world = useRef<any>(null), [back, setBack] = useState(false), [photo, setPhoto] = useState<number | null>(null), pics = useMemo(() => [...p.photos, ...(p.photos.some((x) => x.url === p.cover.url) ? [] : [p.cover])], [p]), [size, setSize] = useState(p.sizes.find((s) => s.here)?.name || p.sizes[0]?.name || ''), l = look(p.vibe, p.vars), nx = look(next.vibe, next.vars);
  useEffect(() => {
    let dead = false, t: ReturnType<typeof setTimeout>; last.id = p.id; const from = take(p.id);
    stage.use('piece', { id: p.id, slot: slot.current, from, light: p.light, onSide: setBack }).then((w) => { if (dead) return; world.current = w; if (p.back) t = setTimeout(() => { w?.side(true); setBack(true); }, 1150); });
    return () => { dead = true; clearTimeout(t); };
  }, [p]);
  useEffect(() => { const e = root.current!, o = new IntersectionObserver(([x]) => e.classList.toggle('bd-off', !x.isIntersecting)); o.observe(slot.current!); return () => o.disconnect(); }, []);
  const side = (b: boolean) => { setBack(b); world.current?.side(b); }, m = p.measure;
  const shut = useCallback(() => setPhoto(null), []);
  const tap = (e: React.MouseEvent) => { const i = (e.target as HTMLElement).closest('figure,.g-row>div')?.querySelector('img'); if (!i) return; const u = i.dataset.src, k = pics.findIndex((x) => x.url === u); if (k >= 0) setPhoto(k); };
  return <main ref={root} className={`piece v-${p.vibe}`} style={p.vars as React.CSSProperties}>
    <Ground bg={l.bg} ink={l.ink} />
    <Backdrop p={p} />
    <section className="p-top">
      {p.vibe !== 'static' && p.vibe !== 'layers' && p.vibe !== 'soda' ? <h1 className="p-name bl">{p.name}</h1> : <h1 className="sr">{p.name}</h1>}
      <div ref={slot} className="p-slot" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); world.current?.down(e.clientX); }} onPointerMove={(e) => world.current?.move(e.clientX)} onPointerUp={() => world.current?.up()} onPointerCancel={() => world.current?.up()} />
      <div className="p-lead"><p>{p.line}</p><dl><div><dt className="sr">Type</dt><dd>{p.type}</dd></div><div><dt className="sr">Dropped</dt><dd>{p.date}</dd></div></dl><button type="button" className="ul on p-all" onClick={() => setPhoto(0)}>See all {pics.length} photos</button></div>
      <div className="p-buy">
        {p.vibe === 'soda' && <p className="p-facts-h">Clothing facts</p>}
        <p className="p-price">{p.price}{p.soldOut && <span>Sold out</span>}</p>
        <div className="p-set"><fieldset><legend><span className="fine">Drag, or pick a side</span><span className="thumb">Swipe to turn</span></legend><Tick name="side" value="f" checked={!back} onChange={() => side(false)}>Front</Tick><Tick name="side" value="b" checked={back} onChange={() => side(true)}>Back</Tick></fieldset>
          {p.sizes.length > 0 && <fieldset><legend>Size</legend>{p.sizes.map((s) => <Tick key={s.name} name="size" value={s.name} checked={size === s.name && s.here} disabled={!s.here} onChange={setSize}>{s.name}</Tick>)}</fieldset>}</div>
        {m && <table className="p-measure"><thead><tr><th scope="col">Inches</th>{Object.keys(m).map((k) => <th key={k} scope="col">{k}</th>)}</tr></thead><tbody>{['Chest', 'Length'].map((r, i) => <tr key={r}><th scope="row">{r}</th>{Object.keys(m).map((k) => <td key={k}>{m[k][i]}</td>)}</tr>)}</tbody></table>}
      </div>
    </section>
    <div className="p-gallery" onClick={tap}><Gallery p={p} /></div>
    <Viewer photos={pics} name={p.name} at={photo} onClose={shut} />
    {(p.spec.length > 0 || p.note) && <section className="p-spec">{p.spec.length > 0 && <ul className={p.spec.length === 1 ? 'one' : ''}>{p.spec.map((s) => <li key={s}>{s}</li>)}</ul>}{p.note && <p>{p.note}</p>}</section>}
    <Link className="p-next" href={`/closet/${next.path}`} style={{ background: nx.bg, color: nx.ink }}><span>Next on the rail</span><strong className="bl">{next.name}</strong><span>{next.type}</span><span>{next.price}</span></Link>
  </main>;
}

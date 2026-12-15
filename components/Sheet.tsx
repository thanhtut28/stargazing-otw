'use client';
import { useCallback, useEffect, useRef } from 'react';
import css from './Sheet.module.css';
/* A bottom sheet on the native dialog element: focus, Escape and the back layer come free; the grip can be thrown down to close. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), d = useRef<{ y: number; t: number } | null>(null);
  const shut = useCallback(() => { const e = ref.current!; e.style.removeProperty('--y'); e.removeAttribute('data-in'); setTimeout(() => { e.close(); onClose(); }, 320); }, [onClose]);
  useEffect(() => { const e = ref.current!; if (open && !e.open) { e.showModal(); requestAnimationFrame(() => requestAnimationFrame(() => e.setAttribute('data-in', ''))); } else if (!open && e.open) { e.removeAttribute('data-in'); setTimeout(() => e.close(), 320); } }, [open]);
  return <dialog ref={ref} className={css.sheet} aria-label={title} data-lenis-prevent onCancel={(e) => { e.preventDefault(); shut(); }} onClick={(e) => { if (e.target === ref.current) shut(); }}>
    <div className={css.body}>
      <header onPointerDown={(e) => { if ((e.target as HTMLElement).closest('button')) return; e.currentTarget.setPointerCapture(e.pointerId); d.current = { y: e.clientY, t: performance.now() }; ref.current!.setAttribute('data-drag', ''); }} onPointerMove={(e) => { if (d.current) ref.current!.style.setProperty('--y', Math.max(0, e.clientY - d.current.y) + 'px'); }} onPointerUp={(e) => { if (!d.current) return; const y = e.clientY - d.current.y, v = y / (performance.now() - d.current.t); d.current = null; ref.current!.removeAttribute('data-drag'); if (y > 110 || v > .55) shut(); else ref.current!.style.removeProperty('--y'); }} onPointerCancel={() => { d.current = null; ref.current!.removeAttribute('data-drag'); ref.current!.style.removeProperty('--y'); }}>
        <i aria-hidden="true" /><h2>{title}</h2><button type="button" onClick={shut}>Close</button>
      </header>
      {children}
    </div>
  </dialog>;
}

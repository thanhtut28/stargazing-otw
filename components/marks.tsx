import { marks } from '@/stage/marks';
export function Mark({ k, className }: { k: 'word' | 'star' | 'triple' | 'hard'; className?: string }) { const m = (marks as Record<string, { d: string; h: number }>)[k]; return <svg className={className} viewBox={`0 0 1000 ${m.h}`} aria-hidden="true"><path fillRule="evenodd" d={m.d} /></svg>; }
export function Tick({ type = 'radio', name, value, checked, disabled, onChange, children }: { type?: 'radio' | 'checkbox'; name: string; value: string; checked: boolean; disabled?: boolean; onChange: (v: string, on: boolean) => void; children: React.ReactNode }) {
  return <label className="tick"><input type={type} name={name} value={value} checked={checked} disabled={disabled} onChange={(e) => onChange(value, e.target.checked)} /><i><svg viewBox="0 0 12 12"><path d="M2 6.4 4.9 9.3 10.2 2.9" /></svg></i><b>{children}</b></label>;
}
// Sanity's image CDN resizes and picks AVIF or WebP. A tiny blurred copy from the CMS holds the place until the photo lands.
const WIDTHS = [320, 480, 640, 828, 1080, 1440, 1920, 2560];
export const sized = (src: string, n: number) => `${src}?w=${n}&auto=format&q=${n > 1200 ? 72 : 76}&fit=max`;
export function Photo({ src, w, h, lqip, alt, sizes = '50vw', eager, className, style, onLoad }: { src: string; w: number; h: number; lqip?: string; alt: string; sizes?: string; eager?: boolean; className?: string; style?: React.CSSProperties; onLoad?: (e: React.SyntheticEvent<HTMLImageElement>) => void }) {
  const set = WIDTHS.filter((n, i) => n <= w || i === 0);
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} style={{ ...(lqip ? { backgroundImage: `url(${lqip})`, backgroundSize: 'cover' } : {}), ...style }} sizes={sizes} srcSet={set.map((n) => `${sized(src, n)} ${n}w`).join(', ')} src={sized(src, 1080)} data-src={src} width={w} height={h} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" onLoad={onLoad} />;
}

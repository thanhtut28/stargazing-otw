import snapshot from '@/content/snapshot.json';
import { curated, order, type Curated, type Vibe } from '@/content/pieces';
import { read } from '@/sanity/client';

export type Img = { url: string; w: number; h: number; lqip?: string };
type Row = { _id: string; name: string; slug: string; itemType: string; releaseDate: string; price: number; description?: string | null; disclaimer?: string | null; soldout?: boolean | null; line?: string | null; look?: Vibe | null; lookColor?: string | null; openOnBack?: boolean | null; cover: Img | null; photos: (Img | null)[] | null; chart?: { url: string } | null; variants?: { color?: string; sizes?: { size?: string; stock: boolean }[] | null }[] | null };
export type Piece = Curated & { id: string; kind: 'Tees' | 'Jacket' | 'Pants'; price: string; date: string; year: string; spec: string[]; note: string; sizes: { name: string; here: boolean }[]; soldOut: boolean; cover: Img; photos: Img[] };
export type Site = { about: string; partners: string[]; title: string; description: string; ogTitle: string };
type Settings = { title?: string; description?: string; ogTitle?: string; about: { url: string } | null; partners: ({ url: string } | null)[] | null };

const IMG = `{url,"w":metadata.dimensions.width,"h":metadata.dimensions.height,"lqip":metadata.lqip}`;
const PRODUCTS = `*[_type=="product" && defined(slug.current)]|order(releaseDate desc){_id,name,itemType,releaseDate,price,description,disclaimer,soldout,line,look,lookColor,openOnBack,"slug":slug.current,"cover":featuredImage.asset->${IMG},"photos":pictures[].asset->${IMG},variants[]{color,sizes[]{size,stock}}}`;
const SETTINGS = `*[_type=="settings"][0]{title,"description":pt::text(description),"ogTitle":ogImage.title,"about":aboutImage.asset->{url},"partners":partnersImages[].asset->{url}}`;
// If the CMS can't be reached, the last saved copy keeps the site standing
async function products(): Promise<Row[]> { try { const r = await read<Row[]>(PRODUCTS, ['product']); if (r?.length) return r; } catch (e) { console.error('CMS products', e); } return snapshot.result.products as never; }
async function settings(): Promise<Settings> { try { const r = await read<Settings>(SETTINGS, ['settings']); if (r) return r; } catch (e) { console.error('CMS settings', e); } return snapshot.result.settings as never; }
const sentence = (s: string) => { const t = s.trim().replace(/\s+/g, ' '); const up = (t.match(/[A-Z]/g) || []).length, lo = (t.match(/[a-z]/g) || []).length; const low = (up > lo ? t.toLowerCase() : t).replace(/,(?=\S)/g, ', ').replace(/(\d%)(?=[a-z])/gi, '$1 ').replace(/\.(?=[a-z]{3})/gi, '. ').replace(/(\d), (\d{3})/g, '$1,$2').replace(/([.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/safe house/gi, 'Safe House').replace(/\byangon\b/gi, 'Yangon').replace(/\b(maver[iİ]ck|jackal)\b/gi, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).replace(/mav[^\s]*ck/gi, 'Maverick'); return (low.charAt(0).toUpperCase() + low.slice(1)).replace(/m\.m\.r\b/i, 'M.M.R.').replace(/\btrpl\b/i, 'Trpl').replace(/22rip/i, '22Rip').replace('f&b', 'front and back'); };
const lines = (d?: string | null) => !d ? [] : d.length > 320 ? [d.trim()] : d.replace(/M\.M\.R\./g, 'M§M§R').replace(/!!(?=\S)/g, '!! ').split(/\.(?=\s|[A-Z0-9]|$)|\n/).map((x) => x.replace(/§/g, '.').trim()).filter((x) => x.length > 1).map(sentence);

export async function getPieces(): Promise<Piece[]> {
  const rows = await products();
  const at = (s: string) => { const i = order.indexOf(s); return i < 0 ? -1 : i; };
  return rows.filter((p) => p.cover && p.releaseDate && p.price != null).map((p): Piece => {
    const kind = /pant|jean|short/i.test(p.itemType) ? 'Pants' : /jacket|coat|hood/i.test(p.itemType) ? 'Jacket' : 'Tees';
    const base: Curated = curated[p.slug] || { path: p._id.slice(0, 8) + '-' + p.slug.toLowerCase(), name: p.name, type: sentence(p.itemType), line: '', vibe: 'soda' };
    const moved = !!p.look && p.look !== base.vibe, c: Curated = { ...base, line: p.line || base.line, vibe: p.look || base.vibe, back: p.openOnBack ?? base.back, vars: p.lookColor ? { ...base.vars, '--label': p.lookColor } : moved ? undefined : base.vars, light: moved ? Object.values(curated).find((x) => x.vibe === p.look)?.light : base.light };
    const sizes = (p.variants || []).flatMap((v) => v.sizes || []).filter((s) => s.size).map((s) => ({ name: s.size!, here: s.stock && !p.soldout }));
    const d = new Date(p.releaseDate + 'T00:00:00Z'), cover = p.cover!, photos = (p.photos || []).filter((x): x is Img => !!x && x.url !== cover.url);
    return { ...c, id: p.slug, kind, price: p.price.toLocaleString('en-US') + ' Ks', date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), year: String(d.getUTCFullYear()), spec: lines(p.description), note: p.disclaimer ? sentence(p.disclaimer) : '', sizes, soldOut: !!p.soldout || (sizes.length > 0 && sizes.every((s) => !s.here)), cover, photos };
  }).sort((a, b) => at(a.id) - at(b.id));
}
export async function getSite(): Promise<Site> { const s = await settings(); return { about: s.about?.url || '', partners: (s.partners || []).flatMap((p) => (p ? [p.url] : [])), title: s.title || 'Stargazing', description: s.description || 'Streetwear from Myanmar about crimes and criminals.', ogTitle: s.ogTitle || s.title || 'Stargazing' }; }

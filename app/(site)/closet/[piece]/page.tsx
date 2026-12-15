import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPieces } from '@/lib/catalog';
import { Piece } from '@/components/Piece';
type P = { params: Promise<{ piece: string }> };
export const revalidate = 60;
export async function generateStaticParams() { return (await getPieces()).map((p) => ({ piece: p.path })); }
export async function generateMetadata({ params }: P): Promise<Metadata> { const { piece } = await params, p = (await getPieces()).find((x) => x.path === piece); return p ? { title: p.name, description: `${p.type}. ${p.line}`.trim(), openGraph: { images: [{ url: `${p.cover.url}?w=1200&h=630&fit=crop&auto=format` }] } } : {}; }
export default async function Page({ params }: P) { const { piece } = await params, all = await getPieces(), i = all.findIndex((x) => x.path === piece); if (i < 0) notFound(); const n = all[(i + 1) % all.length]; return <Piece p={all[i]} next={{ id: n.id, path: n.path, name: n.name, type: n.type, price: n.price, vibe: n.vibe, vars: n.vars }} />; }

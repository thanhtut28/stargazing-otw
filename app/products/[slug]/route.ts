import { redirect } from 'next/navigation';
import { getPieces } from '@/lib/catalog';
// old product links keep working
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) { const { slug } = await params, all = await getPieces(), p = all.find((x) => x.id === slug) || all.find((x) => x.id.toLowerCase() === slug.toLowerCase()); redirect(p ? `/closet/${p.path}` : '/closet'); }

import { getPieces, getSite } from '@/lib/catalog';
import { Home } from '@/components/Home';
export default async function Page() { const [all, site] = await Promise.all([getPieces(), getSite()]); return <Home pieces={all.map(({ id, path, name, type, kind, price, soldOut, line }) => ({ id, path, name, type, kind, price, soldOut, line }))} partners={site.partners} />; }

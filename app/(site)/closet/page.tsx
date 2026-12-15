import type { Metadata } from 'next';
import { getPieces } from '@/lib/catalog';
import { Closet } from '@/components/Closet';
export const metadata: Metadata = { title: 'Closet', description: 'Every Stargazing piece, on one rail.' };
export default async function Page() { return <Closet pieces={(await getPieces()).map(({ id, path, name, type, kind, price, soldOut, tint, cover }) => ({ id, path, name, type, kind, price, soldOut, tint, cover: cover.url }))} />; }

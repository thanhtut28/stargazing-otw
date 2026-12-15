import type { Metadata } from 'next';
import { getSite } from '@/lib/catalog';
import { About } from '@/components/About';
export const metadata: Metadata = { title: 'About', description: 'A group of people in Myanmar making streetwear about crimes and criminals.' };
export default async function Page() { return <About site={await getSite()} />; }

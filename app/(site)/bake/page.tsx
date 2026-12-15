import { notFound } from 'next/navigation';
import { Bake } from '@/components/Bake';
export default function Page() { if (process.env.NODE_ENV === 'production') notFound(); return <Bake />; }

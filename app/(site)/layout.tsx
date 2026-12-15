import type { Metadata, Viewport } from 'next';
import { Shell } from '@/components/Shell';
import { Analytics } from '@vercel/analytics/next';
import { VisualEditing } from 'next-sanity/visual-editing';
import { draftMode } from 'next/headers';
import { getSite } from '@/lib/catalog';
import { siteUrl } from '@/sanity/env';
import '../globals.css';
export async function generateMetadata(): Promise<Metadata> { const { title, description } = await getSite(); return { metadataBase: new URL(siteUrl), title: { default: title, template: `%s, ${title}` }, description, openGraph: { siteName: title, type: 'website', images: ['/api/og'] }, twitter: { card: 'summary_large_image' } }; }
export const viewport: Viewport = { themeColor: '#030305', viewportFit: 'cover' };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const draft = (await draftMode()).isEnabled;
  return <html lang="en"><head><link rel="preconnect" href="https://cdn.sanity.io" /><link rel="preload" href="/assets/killig.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/assets/bat.woff2" as="font" type="font/woff2" crossOrigin="" /></head><body><Shell />{children}{draft && <><VisualEditing /><a className="draft" href="/api/disable-draft">Viewing drafts. Exit</a></>}<Analytics /></body></html>;
}

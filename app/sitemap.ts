import type { MetadataRoute } from 'next';
import { getPieces } from '@/lib/catalog';
import { siteUrl } from '@/sanity/env';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { return ['', '/closet', '/about', ...(await getPieces()).map((p) => `/closet/${p.path}`)].map((p) => ({ url: siteUrl + p, changeFrequency: p ? 'weekly' : 'daily', priority: p ? .7 : 1 })); }

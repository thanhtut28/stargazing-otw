import 'server-only';
import { createClient } from 'next-sanity';
import { draftMode } from 'next/headers';
import { apiVersion, dataset, projectId } from './env';
export const client = createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: 'published', stega: { studioUrl: '/studio' } });
const token = process.env.SANITY_API_READ_TOKEN;
/* Published pages are cached and refreshed by the webhook (or every minute without it). Draft mode always reads live. */
export async function read<T>(query: string, tags: string[]): Promise<T> {
  let draft = false; try { draft = (await draftMode()).isEnabled; } catch { /* building static pages: no request */ }
  if (draft && token) return client.withConfig({ token, useCdn: false, perspective: 'drafts', stega: false }).fetch<T>(query, {}, { cache: 'no-store' });
  return client.withConfig({ stega: false }).fetch<T>(query, {}, { next: { revalidate: 60, tags } });
}

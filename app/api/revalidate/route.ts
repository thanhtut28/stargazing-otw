// Sanity calls this when something is published, so the site updates at once.
// Webhook: POST https://YOUR_SITE/api/revalidate, filter  _type in ["product", "settings"], projection {_type}, secret = SANITY_REVALIDATE_SECRET
import { revalidateTag } from 'next/cache';
import type { NextRequest } from 'next/server';
import { parseBody } from 'next-sanity/webhook';
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET; if (!secret) return new Response('SANITY_REVALIDATE_SECRET is not set', { status: 501 });
  try {
    const { body, isValidSignature } = await parseBody<{ _type?: string }>(req, secret, true);
    if (!isValidSignature) return new Response('Invalid signature', { status: 401 });
    if (body?._type !== 'product' && body?._type !== 'settings') return new Response('Nothing to update', { status: 200 });
    revalidateTag(body._type, { expire: 0 }); return Response.json({ updated: body._type });
  } catch { return new Response('Bad request', { status: 400 }); }
}

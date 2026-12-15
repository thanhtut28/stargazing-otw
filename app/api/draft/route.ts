import { defineEnableDraftMode } from 'next-sanity/draft-mode';
import { client } from '@/sanity/client';
// The Studio opens this with a short-lived secret that is checked against the dataset
const on = defineEnableDraftMode({ client: client.withConfig({ token: process.env.SANITY_API_READ_TOKEN }) });
export const GET = (req: Request) => process.env.SANITY_API_READ_TOKEN ? on.GET(req as never) : new Response('Previewing drafts needs SANITY_API_READ_TOKEN', { status: 501 });

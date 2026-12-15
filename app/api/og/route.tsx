import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { marks } from '@/stage/marks';
import { getSite } from '@/lib/catalog';
export async function GET(req: Request) {
  const title = (new URL(req.url).searchParams.get('title') || (await getSite()).ogTitle).slice(0, 60), font = await readFile(join(process.cwd(), 'content/killig.ttf'));
  return new ImageResponse(<div style={{ width: '100%', height: '100%', background: '#030305', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 64 }}>
    <svg width="150" height="106" viewBox="0 0 1000 704" fill="#fff"><path d={marks.star.d} /></svg><div style={{ display: 'flex', fontFamily: 'Killig', fontSize: title.length > 14 ? 130 : 230, lineHeight: .9 }}>{title}</div></div>,
    { width: 1200, height: 630, fonts: [{ name: 'Killig', data: font, weight: 400, style: 'normal' }], headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600' } });
}

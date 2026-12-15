'use client';
import { useEffect, useState } from 'react';
import { stage } from '@/stage/stage';
import type { Site } from '@/lib/catalog';
import { Ground } from './Shell';
import { Photo } from './marks';
import { Foot } from './Foot';
import css from './About.module.css';
export function About({ site }: { site: Site }) {
  const [time, setTime] = useState('');
  useEffect(() => { stage.use('street'); const f = () => setTime(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Yangon', hour: '2-digit', minute: '2-digit' })); f(); const i = setInterval(f, 5000); return () => clearInterval(i); }, []);
  return <main><Ground bg="#1b1e24" ink="#fff" />
    <section className={css.street}><h1 className="sr">About Stargazing</h1><p>A group of people in Myanmar making streetwear about crimes and criminals.</p><dl><div><dt>Since</dt><dd>2023</dd></div><div><dt>Yangon</dt><dd>{time}</dd></div></dl></section>
    {site.about && <section className={css.photo}><Photo src={site.about} w={2048} h={1041} alt="Three people in Stargazing tees around a black car with a giant star roped to its roof" sizes="100vw" /></section>}
    <Foot partners={site.partners} />
  </main>;
}

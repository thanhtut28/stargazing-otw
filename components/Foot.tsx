import Link from 'next/link';
import css from './Foot.module.css';
export function Foot({ partners }: { partners: string[] }) {
  return <footer className={css.foot}>
    {partners.length > 0 && <div className={css.sold}><h2>Try it on at</h2><ul>{partners.map((u, i) => <li key={u}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`${u}?w=700&auto=format`} alt={['25 O’Clock', 'Neighborhood Projects', 'LaGaw'][i] || 'Stockist'} width={350} height={350} loading="lazy" /></li>)}</ul></div>}
    <div className={css.end}><p className="bl">They stargazed about rich life.</p><div><Link className="ul" href="/closet">Closet</Link><Link className="ul" href="/about">About</Link><a className="ul" href="https://www.instagram.com/stargazing.otw/" target="_blank" rel="noreferrer">Instagram</a></div><small>© Stargazing 2023–{new Date().getFullYear()}</small></div>
  </footer>;
}

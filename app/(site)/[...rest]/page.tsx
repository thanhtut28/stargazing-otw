import { notFound } from 'next/navigation';
// any address that isn't a page gets the site's own 404
export default function Rest() { notFound(); }

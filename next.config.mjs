/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  devIndicators: false,
  async headers() { return [{ source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }] }]; },
  async redirects() { return [{ source: '/showcase', destination: '/closet', permanent: true }]; },
};

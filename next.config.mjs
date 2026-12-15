/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  devIndicators: false,
  async redirects() { return [{ source: '/showcase', destination: '/closet', permanent: true }]; },
};

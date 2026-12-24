// Backend address as seen from the Next.js server (inside Docker this is the
// backend container on the shared `nolemont-net` network).
const apiInternalUrl = (
  process.env.API_INTERNAL_URL || 'http://localhost:3005'
).replace(/\/$/, '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // The images are already small, and optimization would need the sharp package.
  images: { unoptimized: true },
  // The SWC minifier of this Next.js version breaks pdfmake, so Terser is used.
  swcMinify: false,
  // Stare adrese sa /nolemont prefiksom (sačuvani linkovi) i dalje rade.
  async redirects() {
    return [
      { source: '/nolemont', destination: '/tools', permanent: false },
      {
        source: '/nolemont/tool-categories',
        destination: '/categories',
        permanent: false,
      },
      {
        source: '/nolemont/:path*',
        destination: '/:path*',
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${apiInternalUrl}/api/v1/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;

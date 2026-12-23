// Backend address as seen from the Next.js server (inside Docker this is the
// backend container on the shared `nolemont-net` network).
const apiInternalUrl = (
  process.env.API_INTERNAL_URL || 'http://localhost:3005'
).replace(/\/$/, '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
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

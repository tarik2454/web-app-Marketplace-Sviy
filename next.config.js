const mediaBase =
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL;
const mediaPatterns = [];
if (mediaBase) {
  const { protocol, hostname, port } = new URL(mediaBase);
  mediaPatterns.push({
    protocol: protocol.slice(0, -1),
    hostname,
    port,
    pathname: '/**',
  });
}

const cloudinaryCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
if (cloudinaryCloud && /^[a-z0-9_-]+$/i.test(cloudinaryCloud)) {
  mediaPatterns.push({
    protocol: 'https',
    hostname: 'res.cloudinary.com',
    pathname: `/${cloudinaryCloud}/image/upload/**`,
    search: '',
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Next.js 16 uses Turbopack for the default dev and production builds.
  // Keep ?url imports as emitted assets and transform ordinary SVG imports
  // into React components.
  turbopack: {
    rules: {
      '*.svg': [
        {
          condition: { query: /[?&]url(?:=|&|$)/ },
          type: 'asset',
        },
        {
          condition: { not: { query: /[?&]url(?:=|&|$)/ } },
          loaders: [
            {
              loader: '@svgr/webpack',
              // Keep source viewBox values so shared icons scale correctly.
              options: { svgo: false },
            },
          ],
          as: '*.js',
        },
      ],
    },
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      oneOf: [
        {
          resourceQuery: /url/,
          type: 'asset/resource',
        },
        {
          use: [
            {
              loader: '@svgr/webpack',
              options: { svgo: false },
            },
          ],
        },
      ],
    });

    return config;
  },
  async rewrites() {
    // Use the same origin for browser API calls and relative product photos.
    // The Next.js auth BFF and the delivery directory keep their own routes.
    const upstream = process.env.MARKETPLACE_PROXY_ORIGIN;
    if (!upstream) return [];
    const origin = new URL(upstream);
    if (
      !['http:', 'https:'].includes(origin.protocol) ||
      origin.origin !== upstream
    ) {
      throw new Error(
        'MARKETPLACE_PROXY_ORIGIN must be an HTTP origin without a trailing slash'
      );
    }
    const paths = [
      '/api/catalog/:path*',
      '/api/orders/:path*',
      '/api/reviews/:path*',
      '/api/marketing/:path*',
      '/media/:path*',
      '/api/account/user/retrieve_me',
      '/api/account/user/update_me',
      '/api/account/user/set_password_me',
      '/api/account/user/disable_me',
    ];
    return paths.map((source) => ({
      source,
      destination: upstream + source,
    }));
  },
  images: {
    remotePatterns: mediaPatterns,
  },
};

module.exports = nextConfig;

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-dd9e0f3b08484e16a1de78204af5bdb6.r2.dev',
        pathname: '/organizations/**',
      },
      {
        protocol: 'https',
        hostname: 'pub-889c50cfeb1f4ae4a5351b90c072dd79.r2.dev',
        pathname: '/organizations/**',
      },
    ],
  },

  poweredByHeader: false,

  async headers() {
    const sensitiveRoutes = [
      '/acompanhar',
      '/pagar',
      '/avaliar',
      '/quote-share',
      '/mercado-pago/:path*',
      '/login',
      '/register',
      '/forgot-password',
      '/reset-password',
      '/verify-email',
      '/organization-invitations/:path*',
      '/onboarding/:path*',
      '/billing/return',
      '/settings/billing/return',
    ];

    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      ...sensitiveRoutes.map((source) => ({
        source,
        headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
        ],
      })),
    ];
  },
};

export default nextConfig;

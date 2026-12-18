import type { MetadataRoute } from 'next';

import { getSiteOrigin, isIndexableSite } from '@/lib/site-seo';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  if (!isIndexableSite() || !origin) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/personal-office',
        '/favorites',
        '/order-details',
        '/signin',
        '/signup',
        '/recover-password',
        '/test',
      ],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}

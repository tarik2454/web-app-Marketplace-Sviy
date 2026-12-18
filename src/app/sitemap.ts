import type { MetadataRoute } from 'next';

import { connection } from 'next/server';

import { getProductCardPath, ROUTES } from '@/constants/routes';
import { getSiteOrigin, isIndexableSite } from '@/lib/site-seo';
import { getSitemapProducts } from '@/server/public-products';

const PUBLIC_ROUTES = [
  ROUTES.HOME,
  ROUTES.CATALOGUE,
  ROUTES.ABOUT_US,
  ROUTES.CONTACTS,
  ROUTES.DELIVERY,
  ROUTES.MARKETING,
  ROUTES.QUESTIONS_ANSWERS,
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const origin = getSiteOrigin();
  if (!isIndexableSite() || !origin) return [];

  const products = await getSitemapProducts();
  return [
    ...PUBLIC_ROUTES.map((path) => ({ url: new URL(path, origin).href })),
    ...products.map((product) => ({
      url: new URL(getProductCardPath(product.id), origin).href,
    })),
  ];
}

import type { Metadata } from 'next';

import { notFound } from 'next/navigation';

import { getProductCardPath } from '@/constants/routes';
import { getSiteOrigin, isIndexableSite } from '@/lib/site-seo';
import { getPublicProduct } from '@/server/public-products';
import { parseRouteId } from '@/utils/positive-id';

import ProductDetailPage from './_components/ProductDetailPage';

type TProductPageProps = {
  params: Promise<{ id: string }>;
};

function productDescription(description: string, name: string): string {
  const text = description.replace(/\s+/g, ' ').trim();
  return (text || `${name} на маркетплейсі Свій.`).slice(0, 160);
}

export async function generateMetadata({
  params,
}: TProductPageProps): Promise<Metadata> {
  const productId = parseRouteId((await params).id);
  if (productId === null) return { robots: { index: false, follow: false } };

  const result = await getPublicProduct(productId);
  if (result.status !== 'ready') {
    return { robots: { index: false, follow: false } };
  }

  const { product } = result;
  const origin = getSiteOrigin();
  const canonical = origin
    ? new URL(getProductCardPath(product.id), origin).href
    : undefined;
  const title = `${product.name} | Маркетплейс Sviy`;
  const description = productDescription(product.description, product.name);
  const image = product.imageUrls[0];
  const imageUrl =
    image && /^https?:\/\//i.test(image)
      ? image
      : image && origin && image.startsWith('/media/')
        ? new URL(image, origin).href
        : undefined;

  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonical,
      images: imageUrl ? [{ url: imageUrl, alt: product.name }] : undefined,
    },
    robots: isIndexableSite() ? undefined : { index: false, follow: false },
  };
}

export default async function ProductCardById({ params }: TProductPageProps) {
  const productId = parseRouteId((await params).id);
  if (productId === null) notFound();

  const result = await getPublicProduct(productId);
  if (result.status === 'not-found') notFound();

  return (
    <ProductDetailPage
      key={productId}
      productId={productId}
      initialProduct={result.status === 'ready' ? result.product : undefined}
    />
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import { useBuyer } from '@/providers/BuyerProvider';
import type { Product } from '@/types/marketplace';
import RecentlyViewed from './RecentlyViewed';
import SellerProducts from './SellerProducts';
import TabMenu from './TabMenu';
import Container from '@/components/common/Container';
import PageWrapper from '@/components/common/PageWrapper';
import ProductInfo from './ProductInfo';

type ProductPageState =
  | { productId: number | null; status: 'loading' }
  | { productId: number | null; status: 'not-found' }
  | { productId: number | null; status: 'error'; message: string }
  | { productId: number | null; status: 'ready'; product: Product };

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object' || !('response' in error)) return false;
  const response = error.response;
  return Boolean(
    response &&
      typeof response === 'object' &&
      'status' in response &&
      response.status === 404
  );
}

function ProductNotice({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <PageWrapper showColorSpot={false}>
      <Container>
        <section className="mx-auto max-w-xl py-12 text-center" role="alert">
          <h1 className="mb-3 text-2xl text-blue-900">{title}</h1>
          <p className="mb-6 text-neutral-700">{message}</p>
          {children}
        </section>
      </Container>
    </PageWrapper>
  );
}

export default function ProductDetailPage({
  productId,
}: {
  productId: number | null;
}) {
  const { loadProduct, markViewed } = useBuyer();
  const [retryCount, setRetryCount] = useState(0);
  const [pageState, setPageState] = useState<ProductPageState>({
    productId,
    status: productId === null ? 'not-found' : 'loading',
  });
  const markedProductId = useRef<number | null>(null);

  useEffect(() => {
    if (productId === null) return;
    let active = true;

    void loadProduct(productId)
      .then(product => {
        if (!active) return;
        if (!product) {
          setPageState({ productId, status: 'not-found' });
          return;
        }
        if (markedProductId.current !== product.id) {
          markedProductId.current = product.id;
          markViewed(product);
        }
        setPageState({ productId, status: 'ready', product });
      })
      .catch(error => {
        if (!active) return;
        if (isNotFoundError(error)) {
          setPageState({ productId, status: 'not-found' });
          return;
        }
        setPageState({
          productId,
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Не вдалося завантажити оголошення. Спробуйте ще раз.',
        });
      });

    return () => {
      active = false;
    };
  }, [loadProduct, markViewed, productId, retryCount]);

  const visibleState =
    pageState.productId === productId
      ? pageState
      : { productId, status: 'loading' as const };

  if (visibleState.status === 'loading') {
    return (
      <PageWrapper showColorSpot={false}>
        <Container>
          <p role="status" className="py-12 text-center">Завантажуємо оголошення…</p>
        </Container>
      </PageWrapper>
    );
  }

  if (visibleState.status === 'not-found') {
    return (
      <ProductNotice
        title={productId === null ? 'Оголошення не вибрано' : 'Оголошення не знайдено'}
        message={
          productId === null
            ? 'Відкрийте товар із каталогу, щоб переглянути його картку.'
            : 'Перевірте посилання або поверніться до каталогу.'
        }
      >
        <Link href="/catalogue" className="text-blue-700 underline underline-offset-2">
          Перейти до каталогу
        </Link>
      </ProductNotice>
    );
  }

  if (visibleState.status === 'error') {
    return (
      <ProductNotice title="Не вдалося завантажити оголошення" message={visibleState.message}>
        <div className="flex justify-center gap-5">
          <button
            type="button"
            onClick={() => {
              setPageState({ productId, status: 'loading' });
              setRetryCount(count => count + 1);
            }}
            className="text-blue-700 underline underline-offset-2"
          >
            Спробувати ще раз
          </button>
          <Link href="/catalogue" className="text-blue-700 underline underline-offset-2">
            Перейти до каталогу
          </Link>
        </div>
      </ProductNotice>
    );
  }

  const { product } = visibleState;
  return (
    <PageWrapper showColorSpot={false}>
      <div data-testid="product-detail-page">
        <ProductInfo product={product} />
        <TabMenu product={product} />
        <SellerProducts
          sellerId={product.ownerId}
          currentProductId={product.id}
        />
        <RecentlyViewed excludeProductId={product.id} />
      </div>
    </PageWrapper>
  );
}

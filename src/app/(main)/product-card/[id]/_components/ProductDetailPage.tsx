'use client';

import { useEffect, useRef, useState } from 'react';

import Link from 'next/link';

import Container from '@/components/common/Container';
import PageWrapper from '@/components/common/PageWrapper';
import Section from '@/components/common/Section';
import Skeleton from '@/components/ui/Skeleton';
import { ROUTES } from '@/constants/routes';
import { useBuyer } from '@/providers/BuyerProvider';
import type { TProduct } from '@/types/marketplace';

import ProductInfo from './ProductInfo';
import RecentlyViewed from './RecentlyViewed';
import SellerProducts from './SellerProducts';
import TabMenu from './TabMenu';

type TProductPageState =
  | { productId: number | null; status: 'loading' }
  | { productId: number | null; status: 'not-found' }
  | { productId: number | null; status: 'error'; message: string }
  | { productId: number | null; status: 'ready'; product: TProduct };

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object' || !('response' in error))
    return false;
  const response = error.response;
  return Boolean(
    response &&
    typeof response === 'object' &&
    'status' in response &&
    response.status === 404
  );
}

const PRODUCT_NOT_FOUND_CONTENT = {
  noSelection: {
    title: 'Оголошення не вибрано',
    message: 'Відкрийте товар із каталогу, щоб переглянути його картку.',
  },
  unavailable: {
    title: 'Оголошення не знайдено',
    message: 'Перевірте посилання або поверніться до каталогу.',
  },
};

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
  initialProduct,
}: {
  productId: number | null;
  initialProduct?: TProduct;
}) {
  const { catalogueRevision, loadProduct, markViewed } = useBuyer();
  const initialRevision = useRef(catalogueRevision);
  const [retryCount, setRetryCount] = useState(0);
  const [pageState, setPageState] = useState<TProductPageState>(() => {
    if (initialProduct)
      return { productId, status: 'ready', product: initialProduct };
    return { productId, status: productId === null ? 'not-found' : 'loading' };
  });
  const markedProductId = useRef<number | null>(null);

  useEffect(() => {
    if (productId === null) return;
    if (initialProduct && catalogueRevision === initialRevision.current) {
      if (markedProductId.current !== initialProduct.id) {
        markedProductId.current = initialProduct.id;
        markViewed(initialProduct);
      }
      return;
    }
    let active = true;

    void loadProduct(productId)
      .then((product) => {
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
      .catch((error) => {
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
  }, [
    catalogueRevision,
    initialProduct,
    loadProduct,
    markViewed,
    productId,
    retryCount,
  ]);

  const visibleState =
    pageState.productId === productId
      ? pageState
      : { productId, status: 'loading' as const };

  if (visibleState.status === 'loading') {
    return (
      <PageWrapper breadcrumbClassName="mt-1 md:mt-0">
        <Section className="pt-10 md:pt-[88px] xl:pt-[98px]">
          <Container>
            <div role="status">
              <span className="sr-only">Завантажуємо оголошення…</span>
              <div className="flex flex-col gap-[30px] md:flex-row md:gap-4 xl:gap-6">
                <Skeleton className="h-[333px] w-full max-w-[343px] rounded-default md:h-[326px] md:w-[344px] md:max-w-none md:shrink-0 xl:h-[505px] xl:w-[628px]" />
                <div className="flex-1 space-y-5 xl:rounded-default xl:bg-white xl:px-6 xl:py-[22px]">
                  <Skeleton className="h-8 w-4/5 rounded" />
                  <Skeleton className="h-4 w-2/5 rounded" />
                  <Skeleton className="h-9 w-1/3 rounded" />
                  <Skeleton className="h-12 w-2/3 max-w-[186px] rounded-[20px]" />
                </div>
              </div>
            </div>
          </Container>
        </Section>
      </PageWrapper>
    );
  }

  if (visibleState.status === 'not-found') {
    const notice =
      PRODUCT_NOT_FOUND_CONTENT[
        productId === null ? 'noSelection' : 'unavailable'
      ];
    return (
      <ProductNotice title={notice.title} message={notice.message}>
        <Link
          href={ROUTES.CATALOGUE}
          className="text-blue-700 underline underline-offset-2"
        >
          Перейти до каталогу
        </Link>
      </ProductNotice>
    );
  }

  if (visibleState.status === 'error') {
    return (
      <ProductNotice
        title="Не вдалося завантажити оголошення"
        message={visibleState.message}
      >
        <div className="flex justify-center gap-5">
          <button
            type="button"
            onClick={() => {
              setPageState({ productId, status: 'loading' });
              setRetryCount((count) => count + 1);
            }}
            className="text-blue-700 underline underline-offset-2"
          >
            Спробувати ще раз
          </button>
          <Link
            href={ROUTES.CATALOGUE}
            className="text-blue-700 underline underline-offset-2"
          >
            Перейти до каталогу
          </Link>
        </div>
      </ProductNotice>
    );
  }

  const { product } = visibleState;
  return (
    <PageWrapper breadcrumbClassName="mt-1 md:mt-0">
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

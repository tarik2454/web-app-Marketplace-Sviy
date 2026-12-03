'use client';

import { useEffect, useMemo, useState } from 'react';

import { useBuyer } from '@/providers/BuyerProvider';
import type { Product } from '@/types/marketplace';
import Card from '@/components/common/Card';
import Container from '@/components/common/Container';
import Pagination from '@/components/ui/Pagination';
import Section from '@/components/common/Section';
import ScreenSize from '@/hooks/useMediaQuery';

type LoadedFavorites = { key: string; error: string | null } | null;

export default function FavoritesSection({
  isInPersonalOffice = false,
}: {
  isInPersonalOffice?: boolean;
}) {
  const { favoriteIds, products, loadProduct } = useBuyer();
  const { isOnMobile, isOnTablet } = ScreenSize();
  const [loadedFavorites, setLoadedFavorites] = useState<LoadedFavorites>(null);
  const requestKey = favoriteIds.join(',');

  useEffect(() => {
    let active = true;
    Promise.all(favoriteIds.map(id => loadProduct(id)))
      .then(() => {
        if (active) setLoadedFavorites({ key: requestKey, error: null });
      })
      .catch(error => {
        if (active) {
          setLoadedFavorites({
            key: requestKey,
            error:
              error instanceof Error
                ? error.message
                : 'Не вдалося завантажити обрані оголошення.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [favoriteIds, loadProduct, requestKey]);

  const favorites = useMemo(() => {
    const productsById = new Map(products.map(product => [product.id, product]));
    return favoriteIds.flatMap(id => {
      const product = productsById.get(id);
      return product ? [product] : [];
    });
  }, [favoriteIds, products]);

  const itemsPerPage = isInPersonalOffice
    ? isOnMobile
      ? 4
      : 6
    : isOnMobile
      ? 6
      : isOnTablet
        ? 8
        : 12;

  const content = () => {
    if (loadedFavorites?.key !== requestKey) {
      return <p role="status">Завантажуємо обрані оголошення…</p>;
    }
    if (loadedFavorites.error) {
      return <p role="alert">{loadedFavorites.error}</p>;
    }
    if (favorites.length === 0) return <p>В обраному ще немає оголошень.</p>;

    const renderProduct = (product: Product) => (
      <Card key={product.id} product={product} />
    );
    return (
      <Pagination
        itemsPerPage={itemsPerPage}
        array={favorites}
        styleUl={
          isInPersonalOffice
            ? 'mb-8 grid grid-cols-1 gap-6 md:mb-10 md:grid-cols-2 md:gap-4 xl:grid-cols-3 xl:gap-6'
            : 'mb-8 grid grid-cols-1 gap-6 md:mb-10 md:grid-cols-2 md:gap-4 xl:grid-cols-4 xl:gap-6'
        }
        renderItemLi={renderProduct}
      />
    );
  };

  if (isInPersonalOffice) return content();

  return (
    <Section className="pt-10 pb-[84px] md:pt-[64px] md:pb-[104px] xl:pt-[88px] xl:pb-[164px]">
      <Container>{content()}</Container>
    </Section>
  );
}

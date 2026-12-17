'use client';

import { useEffect, useMemo, useState } from 'react';

import { SearchIcon } from '@/assets/icons';
import Container from '@/components/common/Container';
import ProductCardListItem from '@/components/common/ProductCardListItem';
import Section from '@/components/common/Section';
import Dropdown from '@/components/ui/Dropdown';
import Pagination from '@/components/ui/Pagination';
import {
  BUYER_SORT_OPTIONS,
  EMPTY_CATALOGUE_FILTERS,
  type TBuyerSortKey,
} from '@/constants/marketplace';
import ScreenSize from '@/hooks/useMediaQuery';
import { useBuyer } from '@/providers/BuyerProvider';
import { fetchBuyerCategories } from '@/queries/category-options';
import type { TProduct } from '@/types/marketplace';
import { filterAndSortProducts } from '@/utils/filterAndSortProducts';

type TLoadedFavorites = { key: string; error: string | null } | null;

const FAVORITES_PAGE_SIZES = {
  personalOffice: { mobile: 4, tablet: 6, desktop: 6 },
  storefront: { mobile: 6, tablet: 8, desktop: 12 },
};

const FILTER_DROPDOWN_LAYOUT = {
  wrapperClassName: 'min-w-0 [&>label]:sr-only',
  stylesInput: 'flex h-[50px] items-center px-2.5 py-0 [&>div]:w-full',
  menuClassName: '-left-2.5 w-[calc(100%+20px)]',
};

export default function FavoritesSection({
  isInPersonalOffice = false,
}: {
  isInPersonalOffice?: boolean;
}) {
  const { favoriteIds, products, loadProduct } = useBuyer();
  const { isOnMobile, isOnTablet } = ScreenSize();
  const [loadedFavorites, setLoadedFavorites] =
    useState<TLoadedFavorites>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<TBuyerSortKey | null>(null);
  const [categoryLabels, setCategoryLabels] = useState<Map<string, string>>(
    () => new Map()
  );
  const requestKey = favoriteIds.join(',');

  useEffect(() => {
    let active = true;
    Promise.all(favoriteIds.map((id) => loadProduct(id)))
      .then(() => {
        if (active) setLoadedFavorites({ key: requestKey, error: null });
      })
      .catch((error) => {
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

  useEffect(() => {
    if (!isInPersonalOffice) return;
    let active = true;
    fetchBuyerCategories().then(
      (categories) => {
        if (active) {
          setCategoryLabels(
            new Map(categories.map(({ id, label }) => [id, label]))
          );
        }
      },
      () => undefined
    );
    return () => {
      active = false;
    };
  }, [isInPersonalOffice]);

  const favorites = useMemo(() => {
    const productsById = new Map(
      products.map((product) => [product.id, product])
    );
    return favoriteIds.flatMap((id) => {
      const product = productsById.get(id);
      return product ? [product] : [];
    });
  }, [favoriteIds, products]);

  const categoryOptions = useMemo(() => {
    const categoryIds = new Set(
      favorites.flatMap(({ categoryId }) =>
        categoryId === undefined ? [] : [String(categoryId)]
      )
    );
    return [
      { value: '', label: 'Всі категорії' },
      ...[...categoryIds].map((id) => ({
        value: id,
        label: categoryLabels.get(id) ?? `Категорія ${id}`,
      })),
    ];
  }, [categoryLabels, favorites]);
  const selectedCategory = categoryOptions.some(
    ({ value }) => value === category
  )
    ? category
    : '';
  const visibleFavorites = useMemo(() => {
    if (!isInPersonalOffice) return favorites;
    return filterAndSortProducts(
      favorites,
      { ...EMPTY_CATALOGUE_FILTERS, category: selectedCategory },
      query,
      sort ?? 'newest'
    );
  }, [favorites, isInPersonalOffice, query, selectedCategory, sort]);

  const pageSizes =
    FAVORITES_PAGE_SIZES[isInPersonalOffice ? 'personalOffice' : 'storefront'];
  let itemsPerPage = pageSizes.desktop;
  if (isOnMobile) {
    itemsPerPage = pageSizes.mobile;
  } else if (isOnTablet) {
    itemsPerPage = pageSizes.tablet;
  }

  const content = () => {
    if (loadedFavorites?.key !== requestKey) {
      return <p role="status">Завантажуємо обрані оголошення…</p>;
    }
    if (loadedFavorites.error) {
      return <p role="alert">{loadedFavorites.error}</p>;
    }
    if (favorites.length === 0) return <p>В обраному ще немає оголошень.</p>;
    if (visibleFavorites.length === 0)
      return <p>Оголошень за вибраними умовами не знайдено.</p>;

    const renderProduct = (product: TProduct) => (
      <ProductCardListItem key={product.id} product={product} />
    );
    return (
      <Pagination
        key={JSON.stringify([query, selectedCategory, sort])}
        itemsPerPage={itemsPerPage}
        array={visibleFavorites}
        styleUl={
          isInPersonalOffice
            ? 'mb-8 grid grid-cols-1 gap-5 md:mb-10 md:grid-cols-2 md:gap-x-4 xl:grid-cols-3 xl:gap-x-6'
            : 'mb-8 grid grid-cols-1 gap-6 md:mb-10 md:grid-cols-2 md:gap-4 xl:grid-cols-4 xl:gap-6'
        }
        renderItemLi={renderProduct}
      />
    );
  };

  if (isInPersonalOffice) {
    return (
      <>
        <div className="mb-5 space-y-5">
          <label className="flex h-[50px] items-center gap-2 rounded-default border border-blue-700 px-3">
            <SearchIcon aria-hidden="true" className="shrink-0 text-blue-700" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Пошук обраних оголошень"
              placeholder="Пошук оголошень"
              className="h-full min-w-0 flex-1 bg-transparent placeholder:text-neutral-600 focus-visible:outline-blue-700"
            />
          </label>
          <div className="relative z-20 flex flex-col gap-4 md:flex-row-reverse md:items-end md:justify-between">
            <div className="grid grid-cols-2 gap-2 md:w-[410px] md:gap-6">
              <Dropdown
                {...FILTER_DROPDOWN_LAYOUT}
                id="favorites-category"
                dropdownName="Категорія обраних оголошень"
                placeholder="Всі категорії"
                options={categoryOptions}
                value={selectedCategory}
                onChange={(option) => setCategory(option?.value ?? '')}
              />
              <Dropdown
                {...FILTER_DROPDOWN_LAYOUT}
                id="favorites-sort"
                dropdownName="Сортування обраних оголошень"
                placeholder="Сортувати"
                options={[...BUYER_SORT_OPTIONS]}
                value={sort}
                onChange={(option) =>
                  setSort(
                    BUYER_SORT_OPTIONS.find(
                      ({ value }) => value === option?.value
                    )?.value ?? null
                  )
                }
              />
            </div>
            <p aria-live="polite">Всього: {visibleFavorites.length}</p>
          </div>
        </div>
        {content()}
      </>
    );
  }

  return (
    <Section className="pb-[84px] pt-10 md:pb-[104px] md:pt-[64px] xl:pb-[164px] xl:pt-[88px]">
      <Container>{content()}</Container>
    </Section>
  );
}

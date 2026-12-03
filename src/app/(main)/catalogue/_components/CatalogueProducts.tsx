'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import Card from '@/components/common/Card';
import Container from '@/components/common/Container';
import FilterControlButtons from './FilterControlButtons';
import Pagination from '@/components/ui/Pagination';
import Section from '@/components/common/Section';
import Filter from './Filter';
import SortingMenu from './SortingMenu';
import ScreenSize from '@/hooks/useMediaQuery';
import { useBuyer } from '@/providers/BuyerProvider';
import { BUYER_SORT_OPTIONS, type BuyerSortKey } from '@/constants/marketplace';
import { fetchBuyerCategories, type BuyerCategory } from '@/queries/category-options';
import type { ProductPage } from '@/types/catalogue';
import type { CatalogueFilters } from '@/types/marketplace';
import { filterAndSortProducts } from '@/utils/filterAndSortProducts';

type LoadedPage = { key: string; page: ProductPage };
type LoadedCategories = { categories: BuyerCategory[]; error: string | null };

function parsePrice(value: string | null): string {
  if (value === null || value.trim() === '') return '';
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? String(parsed) : '';
}

function getSortKey(value: string | null): BuyerSortKey {
  return BUYER_SORT_OPTIONS.some(option => option.value === value)
    ? (value as BuyerSortKey)
    : 'newest';
}

function CatalogueLoading() {
  return <p role="status" className="px-4 py-10">Завантажуємо оголошення…</p>;
}

type CatalogueProductsProps = { ownerId?: number };

export default function CatalogueProducts({ ownerId }: CatalogueProductsProps) {
  return (
    <Suspense fallback={<CatalogueLoading />}>
      <CatalogueProductsContent ownerId={ownerId} />
    </Suspense>
  );
}

function CatalogueProductsContent({ ownerId }: CatalogueProductsProps) {
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [loadedPage, setLoadedPage] = useState<LoadedPage | null>(null);
  const [requestError, setRequestError] = useState<{ key: string; message: string } | null>(null);
  const [categoryState, setCategoryState] = useState<LoadedCategories>({
    categories: [],
    error: null,
  });

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchString = searchParams.toString();
  const { isOnMobile, isOnTablet } = ScreenSize();
  const { loadProducts } = useBuyer();

  const queryState = useMemo(() => {
    const params = new URLSearchParams(searchString);
    const filters: CatalogueFilters = {
      category: params.get('category') ?? '',
      area: params.get('area') ?? '',
      availability: ['available', 'order'].includes(params.get('availability') ?? '')
        ? params.get('availability') ?? ''
        : '',
      minPrice: parsePrice(params.get('minPrice')),
      maxPrice: parsePrice(params.get('maxPrice')),
    };
    const rawPage = Number(params.get('page'));
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    return {
      filters,
      query: params.get('q')?.trim() ?? '',
      sort: getSortKey(params.get('sort')),
      page,
    };
  }, [searchString]);

  const itemsPerPage = isOnMobile ? 6 : isOnTablet ? 8 : 9;
  const requestKey = useMemo(
    () =>
      JSON.stringify({
        ...queryState,
        ownerId,
        pageSize: itemsPerPage,
      }),
    [itemsPerPage, ownerId, queryState]
  );

  useEffect(() => {
    let active = true;
    fetchBuyerCategories()
      .then(categories => {
        if (active) setCategoryState({ categories, error: null });
      })
      .catch(error => {
        if (active) {
          setCategoryState({
            categories: [],
            error:
              error instanceof Error
                ? error.message
                : 'Не вдалося завантажити категорії.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const query = {
      ownerId,
      page: queryState.page,
      pageSize: itemsPerPage,
      q: queryState.query,
      category: queryState.filters.category,
      area: queryState.filters.area,
      availability: queryState.filters.availability,
      minPrice: queryState.filters.minPrice,
      maxPrice: queryState.filters.maxPrice,
      sort: queryState.sort,
    };
    loadProducts(query)
      .then(page => {
        if (active) {
          setLoadedPage({ key: requestKey, page });
          setRequestError(null);
        }
      })
      .catch(error => {
        if (active) {
          setRequestError({
            key: requestKey,
            message:
              error instanceof Error
                ? error.message
                : 'Не вдалося завантажити оголошення.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [itemsPerPage, loadProducts, ownerId, queryState, requestKey]);

  useEffect(() => {
    const shouldLockScroll = filterOpen || sortMenuOpen;
    if (!shouldLockScroll) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [filterOpen, sortMenuOpen]);

  const updateQuery = useCallback(
    (changes: Record<string, string | undefined>, resetPage = true) => {
      const nextParams = new URLSearchParams(searchString);
      for (const [key, value] of Object.entries(changes)) {
        if (value === undefined || value === '') nextParams.delete(key);
        else nextParams.set(key, value);
      }
      if (resetPage && !('page' in changes)) nextParams.delete('page');
      const next = nextParams.toString();
      router.push(next ? `${pathname}?${next}` : pathname, { scroll: false });
    },
    [pathname, router, searchString]
  );

  const currentPage = loadedPage?.key === requestKey ? loadedPage.page : null;
  const isLegacyArray = currentPage?.isPaginated === false;
  const legacyProducts = useMemo(
    () =>
      isLegacyArray && currentPage
        ? filterAndSortProducts(
            currentPage.products,
            queryState.filters,
            queryState.query,
            queryState.sort
          )
        : [],
    [currentPage, isLegacyArray, queryState]
  );
  const totalCount =
    isLegacyArray && currentPage ? legacyProducts.length : currentPage?.count ?? 0;
  const pageCount = Math.ceil(totalCount / itemsPerPage);
  const effectivePage = Math.min(queryState.page, Math.max(1, pageCount));
  const visibleProducts =
    isLegacyArray && currentPage
      ? legacyProducts.slice(
          (effectivePage - 1) * itemsPerPage,
          effectivePage * itemsPerPage
        )
      : currentPage?.products ?? [];

  useEffect(() => {
    if (currentPage && pageCount > 0 && queryState.page > pageCount) {
      updateQuery({ page: String(pageCount) }, false);
    }
  }, [currentPage, pageCount, queryState.page, updateQuery]);

  const categoryOptions = useMemo(() => {
    const categoriesById = new Map(
      categoryState.categories.map(category => [category.id, category.label])
    );
    const pageProducts = currentPage?.products ?? [];
    for (const product of pageProducts) {
      if (product.categoryId !== undefined && !categoriesById.has(String(product.categoryId))) {
        categoriesById.set(String(product.categoryId), `Категорія ${product.categoryId}`);
      }
    }
    return [...categoriesById].map(([value, label]) => ({ value, label }));
  }, [categoryState.categories, currentPage]);

  const currentError = requestError?.key === requestKey ? requestError.message : null;
  const isLoading = currentPage === null && currentError === null;

  const retry = () => {
    setRequestError(null);
    void loadProducts({
      ownerId,
      page: queryState.page,
      pageSize: itemsPerPage,
      q: queryState.query,
      category: queryState.filters.category,
      area: queryState.filters.area,
      availability: queryState.filters.availability,
      minPrice: queryState.filters.minPrice,
      maxPrice: queryState.filters.maxPrice,
      sort: queryState.sort,
    })
      .then(page => {
        setLoadedPage({ key: requestKey, page });
        setRequestError(null);
      })
      .catch(error => {
        setRequestError({
          key: requestKey,
          message:
            error instanceof Error
              ? error.message
              : 'Не вдалося завантажити оголошення.',
        });
      });
  };

  const updateFilters = (filters: CatalogueFilters) => {
    updateQuery({
      category: filters.category,
      area: filters.area,
      availability: filters.availability,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
    });
  };

  return (
    <Section className="relative pt-10 pb-[80px] md:pt-[64px] md:pb-[104px] xl:pt-[88px] xl:pb-[164px]">
      <Container>
        <div className="flex gap-6">
          <Filter
            display={filterOpen ? 'block' : 'hidden'}
            closeButtonClick={() => setFilterOpen(false)}
            filters={queryState.filters}
            categoryOptions={categoryOptions}
            onFiltersChange={updateFilters}
          />

          <div className="min-w-0 flex-1">
            <FilterControlButtons
              filterButtonClick={() => setFilterOpen(true)}
              sortingMenuButtonClick={() => setSortMenuOpen(true)}
              options={[...BUYER_SORT_OPTIONS]}
              sortValue={queryState.sort}
              onSortChange={sort => updateQuery({ sort })}
              productCount={currentPage?.count ?? 0}
            />

            {categoryState.error && (
              <p role="status" className="mb-4 text-sm text-neutral-600">
                Фільтр категорій тимчасово недоступний: {categoryState.error}
              </p>
            )}

            {isLoading ? (
              <p role="status">Завантажуємо оголошення…</p>
            ) : currentError ? (
              <div role="alert" className="flex items-center gap-4">
                <p>{currentError}</p>
                <button type="button" className="text-blue-700 underline" onClick={retry}>
                  Спробувати ще раз
                </button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <p>Оголошень за вибраними умовами не знайдено.</p>
            ) : (
              <Pagination
                itemsPerPage={itemsPerPage}
                array={visibleProducts}
                currentPage={effectivePage - 1}
                isPageData={true}
                onPageChange={page => updateQuery({ page: String(page + 1) }, false)}
                styleUl="mb-8 grid grid-cols-1 gap-6 md:mb-10 md:grid-cols-2 md:gap-4 xl:grid-cols-3 xl:gap-6"
                renderItemLi={product => <Card key={product.id} product={product} />}
                pageCount={pageCount}
              />
            )}
          </div>

          <SortingMenu
            display={sortMenuOpen ? 'block' : 'hidden'}
            sortValue={queryState.sort}
            closeButtonClick={() => setSortMenuOpen(false)}
            onSortChange={sort => {
              updateQuery({ sort });
              setSortMenuOpen(false);
            }}
          />
        </div>
      </Container>
    </Section>
  );
}

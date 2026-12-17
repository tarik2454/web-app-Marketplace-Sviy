'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';

import Container from '@/components/common/Container';
import ProductCardListItem from '@/components/common/ProductCardListItem';
import Section from '@/components/common/Section';
import Pagination from '@/components/ui/Pagination';
import { BUYER_SORT_OPTIONS } from '@/constants/marketplace';
import useScreenSize from '@/hooks/useMediaQuery';
import {
  fetchBuyerCategories,
  type TBuyerCategory,
} from '@/queries/category-options';

import Filter from './Filter';
import FilterControlButtons from './FilterControlButtons';
import SortingMenu from './SortingMenu';
import { useCatalogueResults } from '../_hooks/useCatalogueResults';

type TLoadedCategories = { categories: TBuyerCategory[]; error: string | null };

function CatalogueLoading() {
  return (
    <p role="status" className="px-4 py-10">
      Завантажуємо оголошення…
    </p>
  );
}

type TCatalogueProductsProps = { ownerId?: number };

function CatalogueProductsContent({ ownerId }: TCatalogueProductsProps) {
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [categoryState, setCategoryState] = useState<TLoadedCategories>({
    categories: [],
    error: null,
  });
  const { isOnMobile, isOnTablet, isOnDesktop } = useScreenSize();
  let itemsPerPage = 9;
  if (isOnMobile) itemsPerPage = 6;
  else if (isOnTablet) itemsPerPage = 8;

  const catalogue = useCatalogueResults(itemsPerPage, ownerId);
  const isFilterVisible = filterOpen && !isOnDesktop;
  const isSortMenuVisible = sortMenuOpen && isOnMobile;

  useEffect(() => {
    let active = true;
    fetchBuyerCategories()
      .then((categories) => {
        if (active) setCategoryState({ categories, error: null });
      })
      .catch((error) => {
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
    if (!isFilterVisible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFilterVisible]);

  const categoryOptions = useMemo(() => {
    const categoriesById = new Map(
      categoryState.categories.map((category) => [category.id, category.label])
    );
    const pageProducts = catalogue.pageProducts ?? [];
    for (const product of pageProducts) {
      if (
        product.categoryId !== undefined &&
        !categoriesById.has(String(product.categoryId))
      ) {
        categoriesById.set(
          String(product.categoryId),
          `Категорія ${product.categoryId}`
        );
      }
    }
    return [...categoriesById].map(([value, label]) => ({ value, label }));
  }, [categoryState.categories, catalogue.pageProducts]);

  const showResults = !catalogue.isLoading;
  const hasProducts = catalogue.visibleProducts.length > 0;

  return (
    <Section className="relative pb-[80px] pt-10 md:pb-[104px] md:pt-[64px] xl:pb-[164px] xl:pt-[88px]">
      <Container>
        <div className="flex gap-6">
          <Filter
            display={isFilterVisible ? 'block' : 'hidden'}
            closeButtonClick={() => setFilterOpen(false)}
            filters={catalogue.filters}
            categoryOptions={categoryOptions}
            onFiltersChange={catalogue.setFilters}
          />

          <div className="min-w-0 flex-1">
            <FilterControlButtons
              filterButtonClick={() => setFilterOpen(true)}
              sortingMenuButtonClick={() => setSortMenuOpen(true)}
              options={[...BUYER_SORT_OPTIONS]}
              sortValue={catalogue.sort}
              onSortChange={catalogue.setSort}
              productCount={catalogue.totalCount}
            />

            {categoryState.error && (
              <p role="status" className="mb-4 text-sm text-neutral-600">
                Фільтр категорій тимчасово недоступний: {categoryState.error}
              </p>
            )}

            {(catalogue.isLoading || catalogue.isPaging) && (
              <p
                role="status"
                className={catalogue.isPaging ? 'sr-only' : undefined}
              >
                Завантажуємо оголошення…
              </p>
            )}
            {showResults && !hasProducts && !catalogue.error && (
              <p>Оголошень за вибраними умовами не знайдено.</p>
            )}
            {showResults && hasProducts && (
              <div aria-busy={catalogue.isPaging}>
                <Pagination
                  itemsPerPage={itemsPerPage}
                  array={catalogue.visibleProducts}
                  currentPage={catalogue.page - 1}
                  isPageData={true}
                  onPageChange={(page) => catalogue.setPage(page + 1)}
                  styleUl="mb-8 grid grid-cols-1 gap-6 md:mb-10 md:grid-cols-2 md:gap-4 xl:grid-cols-3 xl:gap-6"
                  renderItemLi={(product) => (
                    <ProductCardListItem key={product.id} product={product} />
                  )}
                  pageCount={catalogue.pageCount}
                />
              </div>
            )}
            {catalogue.error && (
              <div role="alert" className="flex items-center gap-4">
                <p>{catalogue.error}</p>
                <button
                  type="button"
                  className="text-blue-700 underline"
                  onClick={catalogue.retry}
                >
                  Спробувати ще раз
                </button>
              </div>
            )}
          </div>

          <SortingMenu
            isOpen={isSortMenuVisible}
            sortValue={catalogue.sort}
            onClose={() => setSortMenuOpen(false)}
            onSortChange={(sort) => {
              catalogue.setSort(sort);
              setSortMenuOpen(false);
            }}
          />
        </div>
      </Container>
    </Section>
  );
}

export default function CatalogueProducts({
  ownerId,
}: TCatalogueProductsProps) {
  return (
    <Suspense fallback={<CatalogueLoading />}>
      <CatalogueProductsContent ownerId={ownerId} />
    </Suspense>
  );
}

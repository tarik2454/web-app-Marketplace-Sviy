'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';

import Container from '@/components/common/Container';
import ProductGridSkeleton from '@/components/common/ProductGridSkeleton';
import Section from '@/components/common/Section';
import { BUYER_SORT_OPTIONS } from '@/constants/marketplace';
import { useBuyerCategories } from '@/hooks/useBuyerCategories';
import useScreenSize from '@/hooks/useMediaQuery';

import CataloguePagination, {
  CATALOGUE_GRID_CLASSES,
} from './CataloguePagination';
import Filter from './Filter';
import FilterControlButtons from './FilterControlButtons';
import SortingMenu from './SortingMenu';
import { useCatalogueResults } from '../_hooks/useCatalogueResults';

function CatalogueLoading() {
  return (
    <Section className="pt-10 md:pt-[64px] xl:pt-[88px]">
      <Container>
        <ProductGridSkeleton count={3} className={CATALOGUE_GRID_CLASSES} />
      </Container>
    </Section>
  );
}

type TCatalogueProductsProps = { ownerId?: number };

function CatalogueProductsContent({ ownerId }: TCatalogueProductsProps) {
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const { isOnMobile, isOnTablet, isOnDesktop } = useScreenSize();
  let itemsPerPage = 9;
  if (isOnMobile) itemsPerPage = 6;
  else if (isOnTablet) itemsPerPage = 8;

  const catalogue = useCatalogueResults(itemsPerPage, ownerId);
  const { categories, error: categoryError } = useBuyerCategories();
  const isFilterVisible = filterOpen && !isOnDesktop;
  const isSortMenuVisible = sortMenuOpen && isOnMobile;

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
      categories.map((category) => [category.id, category.label])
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
  }, [categories, catalogue.pageProducts]);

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

            {categoryError && (
              <p role="status" className="mb-4 text-sm text-neutral-600">
                Фільтр категорій тимчасово недоступний: {categoryError}
              </p>
            )}

            {catalogue.isLoading && (
              <ProductGridSkeleton
                count={itemsPerPage}
                className={CATALOGUE_GRID_CLASSES}
              />
            )}
            {!catalogue.isLoading && catalogue.isPaging && (
              <p role="status" className="sr-only">
                Завантажуємо оголошення…
              </p>
            )}
            {showResults && !hasProducts && !catalogue.error && (
              <p>Оголошень за вибраними умовами не знайдено.</p>
            )}
            {showResults && hasProducts && (
              <CataloguePagination
                products={catalogue.visibleProducts}
                itemsPerPage={itemsPerPage}
                page={catalogue.page}
                pageCount={catalogue.pageCount}
                isPaging={catalogue.isPaging}
                onPageChange={catalogue.setPage}
              />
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

import { useCallback, useEffect, useMemo, useState } from 'react';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import {
  AVAILABLE_STATUSES,
  BUYER_SORT_OPTIONS,
} from '@/constants/marketplace';
import { useBuyer } from '@/providers/BuyerProvider';
import type { TProductPage } from '@/types/catalogue';
import type { TCatalogueFilters } from '@/types/marketplace';
import { filterAndSortProducts } from '@/utils/filterAndSortProducts';
import { parsePositiveId } from '@/utils/positive-id';

import { parseCataloguePriceRange } from '../_utils/catalogue-price';

const MAX_CATALOGUE_PAGE = 10_000;
const MAX_CATALOGUE_CATEGORY_ID = 99_999_999;
const MAX_CATALOGUE_TEXT_LENGTH = 100;

type TLoadedCataloguePage = {
  collectionKey: string;
  requestKey: string;
  pageNumber: number;
  data: TProductPage;
};

type TCatalogueError = { requestKey: string; message: string };

function readCatalogueQuery(searchString: string) {
  const params = new URLSearchParams(searchString);
  const categoryId = parsePositiveId(params.get('category'));
  const availability = params.get('availability') ?? '';
  const rawPage = parsePositiveId(params.get('page')) ?? 1;
  const priceRange = parseCataloguePriceRange(
    params.get('minPrice') ?? '',
    params.get('maxPrice') ?? ''
  );

  function readText(key: string) {
    const text = params.get(key)?.trim() ?? '';
    return Array.from(text)
      .slice(0, MAX_CATALOGUE_TEXT_LENGTH)
      .join('')
      .trimEnd();
  }

  const filters: TCatalogueFilters = {
    category:
      categoryId && categoryId <= MAX_CATALOGUE_CATEGORY_ID
        ? String(categoryId)
        : '',
    area: readText('area'),
    availability: AVAILABLE_STATUSES.has(availability) ? availability : '',
    minPrice: priceRange?.minPrice ?? '',
    maxPrice: priceRange?.maxPrice ?? '',
  };

  return {
    filters,
    query: readText('q'),
    sort:
      BUYER_SORT_OPTIONS.find((option) => option.value === params.get('sort'))
        ?.value ?? 'newest',
    page: rawPage <= MAX_CATALOGUE_PAGE ? rawPage : 1,
  };
}

export function useCatalogueResults(pageSize: number, ownerId?: number) {
  const router = useRouter();
  const pathname = usePathname();
  const searchString = useSearchParams().toString();
  const { loadProducts, catalogueRevision } = useBuyer();
  const [loadedResult, setLoadedResult] = useState<TLoadedCataloguePage | null>(
    null
  );
  const [requestError, setRequestError] = useState<TCatalogueError | null>(
    null
  );
  const [retryCount, setRetryCount] = useState(0);

  const query = useMemo(() => readCatalogueQuery(searchString), [searchString]);
  const { page: requestedPage, filters, query: search, sort } = query;
  const collectionQuery = useMemo(
    () => ({
      ownerId,
      pageSize,
      q: search,
      ...filters,
      sort,
    }),
    [ownerId, pageSize, search, filters, sort]
  );
  const collectionKey = JSON.stringify(collectionQuery);
  const requestKey = JSON.stringify([collectionKey, requestedPage, retryCount]);

  useEffect(() => {
    let active = true;
    loadProducts({ ...collectionQuery, page: requestedPage })
      .then((data) => {
        if (active) {
          setLoadedResult({
            collectionKey,
            requestKey,
            pageNumber: requestedPage,
            data,
          });
          setRequestError(null);
        }
      })
      .catch((error) => {
        if (!active) return;
        setRequestError({
          requestKey,
          message:
            error instanceof Error && error.message
              ? error.message
              : 'Не вдалося завантажити оголошення.',
        });
      });

    return () => {
      active = false;
    };
  }, [
    loadProducts,
    catalogueRevision,
    collectionQuery,
    collectionKey,
    requestedPage,
    requestKey,
  ]);

  const matchingResult =
    loadedResult?.collectionKey === collectionKey ? loadedResult : null;
  const loadedPage = matchingResult?.data;
  const error =
    requestError?.requestKey === requestKey ? requestError.message : null;
  const hasCurrentResult = matchingResult?.requestKey === requestKey;
  const products = useMemo(() => {
    if (!loadedPage) return [];
    if (loadedPage.isPaginated) return loadedPage.products;
    return filterAndSortProducts(loadedPage.products, filters, search, sort);
  }, [loadedPage, filters, search, sort]);

  let totalCount = products.length;
  if (loadedPage?.isPaginated) totalCount = loadedPage.count;
  const pageCount = Math.min(
    MAX_CATALOGUE_PAGE,
    Math.ceil(totalCount / pageSize)
  );
  const lastPage = Math.max(1, pageCount);
  const page = Math.min(requestedPage, lastPage);
  const needsPageCorrection = hasCurrentResult && requestedPage !== page;
  const displayedPage = matchingResult?.pageNumber ?? 1;

  const updateQuery = useCallback(
    (changes: Record<string, string>, replace = false) => {
      const nextParams = new URLSearchParams(searchString);
      for (const [key, value] of Object.entries(changes)) {
        if (value) nextParams.set(key, value);
        else nextParams.delete(key);
      }
      const next = nextParams.toString();
      if (next === searchString) return;
      const href = next ? `${pathname}?${next}` : pathname;
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    [pathname, router, searchString]
  );

  useEffect(() => {
    if (needsPageCorrection)
      updateQuery({ page: page > 1 ? String(page) : '' }, true);
  }, [needsPageCorrection, page, updateQuery]);

  let visibleProducts = products;
  if (loadedPage?.isPaginated === false) {
    visibleProducts = products.slice(
      (displayedPage - 1) * pageSize,
      displayedPage * pageSize
    );
  }

  const isPending = !hasCurrentResult && !error;
  const hasPreviousProducts =
    displayedPage <= lastPage && visibleProducts.length > 0;

  return {
    filters: query.filters,
    sort: query.sort,
    page,
    pageCount,
    totalCount,
    pageProducts: loadedPage?.products,
    visibleProducts,
    isLoading: needsPageCorrection || (isPending && !hasPreviousProducts),
    isPaging: isPending && hasPreviousProducts,
    error,
    setPage: (nextPage: number) =>
      updateQuery({ page: nextPage > 1 ? String(nextPage) : '' }),
    setFilters: (filters: TCatalogueFilters) =>
      updateQuery({ ...filters, page: '' }),
    setSort: (sort: string) => updateQuery({ sort, page: '' }),
    retry: () => setRetryCount((count) => count + 1),
  };
}

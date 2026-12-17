import type { TBuyerSortKey } from '@/constants/marketplace';
import type { TCatalogueFilters, TProduct } from '@/types/marketplace';

export function filterAndSortProducts(
  products: readonly TProduct[],
  filters: TCatalogueFilters,
  query: string,
  sort: TBuyerSortKey
): TProduct[] {
  const normalizedQuery = query.trim().toLocaleLowerCase('uk-UA');
  const normalizedArea = filters.area.trim().toLocaleLowerCase('uk-UA');
  const minPrice =
    filters.minPrice === '' ? undefined : Number(filters.minPrice);
  const maxPrice =
    filters.maxPrice === '' ? undefined : Number(filters.maxPrice);

  const filtered = products.filter((product) => {
    if (filters.category && String(product.categoryId) !== filters.category) {
      return false;
    }
    if (filters.availability && product.availability !== filters.availability) {
      return false;
    }
    if (
      normalizedArea &&
      product.location.trim().toLocaleLowerCase('uk-UA') !== normalizedArea
    ) {
      return false;
    }
    if (minPrice !== undefined && product.price < minPrice) return false;
    if (maxPrice !== undefined && product.price > maxPrice) return false;
    if (
      normalizedQuery &&
      !`${product.name} ${product.description} ${product.location}`
        .toLocaleLowerCase('uk-UA')
        .includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  if (sort === 'price-asc')
    return [...filtered].sort((a, b) => a.price - b.price);
  if (sort === 'price-desc')
    return [...filtered].sort((a, b) => b.price - a.price);

  const timestamps = filtered.map((product) =>
    Date.parse(product.createdAt ?? '')
  );
  if (timestamps.every(Number.isFinite)) {
    return [...filtered].sort(
      (a, b) => Date.parse(b.createdAt ?? '') - Date.parse(a.createdAt ?? '')
    );
  }
  return [...filtered];
}

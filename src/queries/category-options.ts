import type { TCatalogCategory } from '@/types/catalogue';

import { fetchCatalog } from './categories';

export type TBuyerCategory = { id: string; label: string };

export function flattenCategories(
  categories: readonly TCatalogCategory[]
): TBuyerCategory[] {
  return categories.flatMap((category) => [
    { id: String(category.id), label: category.name },
    ...flattenCategories(category.sub_categories),
  ]);
}

export async function fetchBuyerCategories(): Promise<TBuyerCategory[]> {
  return flattenCategories(await fetchCatalog());
}

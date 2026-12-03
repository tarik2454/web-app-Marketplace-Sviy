import { fetchCatalog } from './categories';
import type { CatalogCategory } from '@/types/catalogue';

export type BuyerCategory = { id: string; label: string };

export function flattenCategories(categories: readonly CatalogCategory[]): BuyerCategory[] {
  return categories.flatMap(category => [
    { id: String(category.id), label: category.name },
    ...flattenCategories(category.sub_categories),
  ]);
}

export async function fetchBuyerCategories(): Promise<BuyerCategory[]> {
  return flattenCategories(await fetchCatalog());
}

import { requestCategories } from '@/api/categories';
import type { TCatalogCategory } from '@/types/catalogue';

let catalogRequest: Promise<TCatalogCategory[]> | undefined;

export function fetchCatalog(): Promise<TCatalogCategory[]> {
  catalogRequest ??= requestCategories().catch((error) => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

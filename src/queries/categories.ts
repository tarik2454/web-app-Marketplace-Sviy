import { requestCategories } from '@/api/categories';
import type { CatalogCategory } from '@/types/catalogue';

let catalogRequest: Promise<CatalogCategory[]> | undefined;

export function fetchCatalog(): Promise<CatalogCategory[]> {
  catalogRequest ??= requestCategories().catch(error => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

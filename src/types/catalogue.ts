import type { Product } from './marketplace';
import type { BuyerSortKey } from '@/constants/marketplace';

export interface CatalogCategory {
  id: number;
  name: string;
  sub_categories: CatalogCategory[];
}

export type ProductQuery = {
  page: number;
  pageSize: number;
  ownerId?: number;
  q?: string;
  category?: string;
  area?: string;
  availability?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: BuyerSortKey;
};

export type ProductPage = {
  products: Product[];
  count: number;
  next: string | null;
  previous: string | null;
  page: number;
  pageSize: number;
  isPaginated: boolean;
};

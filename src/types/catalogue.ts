import type { TBuyerSortKey } from '@/constants/marketplace';

import type { TProduct } from './marketplace';

export type TCatalogCategory = {
  id: number;
  name: string;
  sub_categories: TCatalogCategory[];
};

export type TProductQuery = {
  page: number;
  pageSize: number;
  ownerId?: number;
  q?: string;
  category?: string;
  area?: string;
  availability?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: TBuyerSortKey;
};

export type TProductPage = {
  products: TProduct[];
  count: number;
  next: string | null;
  previous: string | null;
  page: number;
  pageSize: number;
  isPaginated: boolean;
};

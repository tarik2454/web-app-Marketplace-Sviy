import type { TCatalogueFilters } from '@/types/marketplace';

export const CURRENCY_SYMBOL = '₴';

export const UNIT_LABELS: Readonly<Record<string, string>> = {
  pcs: 'шт',
  kg: 'кг',
  g: 'г',
  l: 'л',
};

export const PRODUCT_AVAILABILITY_OPTIONS = [
  { value: 'available', label: 'В наявності' },
  { value: 'order', label: 'Під замовлення' },
];

export const AVAILABLE_STATUSES = new Set(
  PRODUCT_AVAILABILITY_OPTIONS.map((option) => option.value)
);

export function isProductPurchasable(availability: string): boolean {
  return AVAILABLE_STATUSES.has(availability.toLowerCase());
}

export const EMPTY_CATALOGUE_FILTERS: Readonly<TCatalogueFilters> = {
  category: '',
  area: '',
  availability: '',
  minPrice: '',
  maxPrice: '',
};

export const CART_STORAGE_KEY = 'sviy-buyer-cart-v1';
export const FAVORITES_STORAGE_KEY = 'sviy-buyer-favorites-v1';
export const RECENTLY_VIEWED_STORAGE_KEY = 'sviy-buyer-recent-v1';
export const MAX_CART_QUANTITY = 99;
export const MAX_PRODUCT_CACHE = 80;
export const MAX_CATALOG_PAGES = 12;
export const MAX_RECENTLY_VIEWED = 12;
export const DEFAULT_PRODUCT_PAGE_SIZE = 8;

export const BUYER_SORT_OPTIONS = [
  { value: 'newest', label: 'Новинки' },
  { value: 'price-desc', label: 'Від дорогих до дешевих' },
  { value: 'price-asc', label: 'Від дешевих до дорогих' },
] as const;

export type TBuyerSortKey = (typeof BUYER_SORT_OPTIONS)[number]['value'];

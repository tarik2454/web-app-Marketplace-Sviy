export const ACCOUNT_RECORD_PAGE_SIZES = {
  mobile: 1,
  tablet: 2,
  desktop: 3,
} as const;

export const ACCOUNT_RECORD_SORT_OPTIONS = [
  { value: '-created_at', label: 'За датою' },
  { value: 'number', label: 'За номером' },
  { value: 'total', label: 'За сумою' },
] as const;

export const ACCOUNT_ORDER_STATUS_OPTIONS = [
  { value: 'new', label: 'Нове' },
  { value: 'inprogress', label: 'В роботі' },
  { value: 'fulfilled', label: 'Виконано' },
  { value: 'canceled', label: 'Скасовано' },
] as const;

export const ACCOUNT_SALES_FILTER_OPTIONS = [
  { value: 'all', label: 'Всі замовлення' },
  { value: 'new', label: 'Нові' },
  { value: 'fulfilled', label: 'Виконані' },
  { value: 'canceled', label: 'Скасовані' },
] as const;

export const ACCOUNT_REVIEW_DIRECTION_OPTIONS = [
  { value: 'all', label: 'Всі відгуки' },
  { value: 'written', label: 'Залишені' },
  { value: 'received', label: 'Отримані' },
] as const;

export const ACCOUNT_RECORD_CURRENCY = '₴';

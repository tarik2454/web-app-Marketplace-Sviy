export const ALL_SALES_FILTER_OPTION = {
  value: 'all',
  label: 'Всі замовлення',
} as const;

export const ACCOUNT_SALES_FILTER_OPTIONS = [
  ALL_SALES_FILTER_OPTION,
  { value: 'new', label: 'Нові' },
  { value: 'fulfilled', label: 'Виконані' },
  { value: 'canceled', label: 'Скасовані' },
] as const;

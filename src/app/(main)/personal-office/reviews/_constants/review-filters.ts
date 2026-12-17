export const ALL_REVIEWS_FILTER_OPTION = {
  value: 'all',
  label: 'Всі відгуки',
} as const;

export const ACCOUNT_REVIEW_DIRECTION_OPTIONS = [
  ALL_REVIEWS_FILTER_OPTION,
  { value: 'written', label: 'Залишені' },
  { value: 'received', label: 'Отримані' },
] as const;

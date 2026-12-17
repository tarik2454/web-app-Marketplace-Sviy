export const ACCOUNT_RECORD_DEFAULT_ORDERING = '-created_at';

export const ACCOUNT_RECORD_SORT_OPTIONS = [
  { value: ACCOUNT_RECORD_DEFAULT_ORDERING, label: 'За датою' },
  { value: 'number', label: 'За номером' },
  { value: 'total', label: 'За сумою' },
] as const;

export const ACCOUNT_RECORD_MISSING_DATE = 'Дата не вказана';

export const ACCOUNT_ORDER_STATUS_LABELS = {
  new: 'Нове',
  inprogress: 'В роботі',
  fulfilled: 'Виконано',
  canceled: 'Скасовано',
} as const;

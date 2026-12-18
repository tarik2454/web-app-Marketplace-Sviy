import { CURRENCY_SYMBOL } from '@/constants/marketplace';
import type {
  TRecordId,
  TAccountContact,
  TAccountOrderItem,
  TAccountOrderRecord,
  TAccountReviewRecord,
  TRecordQuery,
  TRecordPage,
} from '@/types/account-records';
import { isJsonRecord } from '@/utils/json-record';

export class AccountRecordsResponseError extends Error {
  constructor() {
    super(
      'Сервер повернув некоректні дані. Оновіть сторінку та спробуйте ще раз.'
    );
    this.name = 'AccountRecordsResponseError';
  }
}

function parseId(value: unknown): TRecordId | null {
  if (typeof value === 'string' && value.trim()) return value;
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) {
    return value;
  }
  return null;
}

function optionalText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function parseContact(value: unknown): TAccountContact | undefined {
  if (!isJsonRecord(value)) return undefined;
  return {
    name: optionalText(value.name ?? value.full_name),
    email: optionalText(value.email),
    phone: optionalText(value.phone),
    location: optionalText(value.location),
  };
}

function parseOrderItem(value: unknown): TAccountOrderItem | null {
  if (!isJsonRecord(value)) return null;
  const id = parseId(value.id);
  const name = optionalText(value.name);
  if (id === null || !name) return null;

  const advertId = optionalNumber(value.advert_id);
  return {
    id,
    ...(advertId && Number.isSafeInteger(advertId) ? { advertId } : {}),
    name,
    quantity: optionalNumber(value.quantity) ?? 1,
    unitPrice: optionalNumber(value.unit_price),
    total: optionalNumber(value.total),
    imageUrl: optionalText(value.image_url),
  };
}

export function parseAccountOrder(value: unknown): TAccountOrderRecord | null {
  if (!isJsonRecord(value)) return null;
  const id = parseId(value.id);
  const status = optionalText(value.status);
  if (id === null || !status) return null;

  let items: TAccountOrderItem[] = [];
  if (Array.isArray(value.items)) {
    items = value.items.flatMap((item) => {
      const parsed = parseOrderItem(item);
      return parsed ? [parsed] : [];
    });
  }
  let delivery: TAccountOrderRecord['delivery'];
  if (isJsonRecord(value.delivery)) {
    delivery = Object.fromEntries(
      Object.entries(value.delivery).flatMap(([key, item]) => {
        const text = optionalText(item);
        return text ? [[key, text]] : [];
      })
    );
  }

  return {
    id,
    number: optionalText(value.number) ?? String(id),
    status,
    createdAt: optionalText(value.created_at) ?? '',
    total: optionalNumber(value.total),
    currency: optionalText(value.currency) ?? CURRENCY_SYMBOL,
    items,
    paymentMethod: optionalText(value.payment_method),
    delivery,
    comment: optionalText(value.comment),
    buyer: parseContact(value.buyer ?? value.customer),
    seller: parseContact(value.seller),
  };
}

export function parseAccountReview(
  value: unknown
): TAccountReviewRecord | null {
  if (!isJsonRecord(value)) return null;
  const id = parseId(value.id);
  const direction = value.direction;
  const rating = optionalNumber(value.rating);
  if (
    id === null ||
    (direction !== 'written' && direction !== 'received') ||
    rating === undefined ||
    rating > 5
  ) {
    return null;
  }

  const product = isJsonRecord(value.product) ? value.product : {};
  const productId = optionalNumber(product.id);
  return {
    id,
    direction,
    createdAt: optionalText(value.created_at) ?? '',
    rating,
    comment: optionalText(value.comment) ?? '',
    status: optionalText(value.status) ?? 'published',
    canDelete: value.can_delete === true,
    product: {
      ...(productId && Number.isSafeInteger(productId)
        ? { id: productId }
        : {}),
      name: optionalText(product.name) ?? '',
      imageUrl: optionalText(product.image_url),
    },
    author: parseContact(value.author) ?? {},
  };
}

export function parseAccountRecordsPage<T extends { id: TRecordId }>(
  value: unknown,
  query: TRecordQuery,
  parseItem: (item: unknown) => T | null
): TRecordPage<T> {
  const envelope = isJsonRecord(value) ? value : null;
  const items = envelope ? envelope.results : value;
  if (!Array.isArray(items)) throw new AccountRecordsResponseError();

  const unique = new Map<string, T>();
  for (const raw of items) {
    const item = parseItem(raw);
    if (!item) throw new AccountRecordsResponseError();
    unique.set(String(item.id), item);
  }
  const results = [...unique.values()];
  const reportedCount = envelope?.count;
  const count =
    typeof reportedCount === 'number' &&
    Number.isSafeInteger(reportedCount) &&
    reportedCount >= results.length
      ? reportedCount
      : results.length;

  return {
    results,
    count,
    page: query.page,
    pageSize: query.pageSize,
    paginated: Boolean(envelope && typeof reportedCount === 'number'),
  };
}

export function validateCanceledOrderResponse(
  value: unknown,
  id: TRecordId
): void {
  if (value === undefined || value === null || value === '') return;
  if (
    !isJsonRecord(value) ||
    String(value.id) !== String(id) ||
    value.status !== 'canceled'
  ) {
    throw new AccountRecordsResponseError();
  }
}

export function parseUpdatedSaleStatus(
  value: unknown,
  id: TRecordId,
  status: string
): string {
  if (
    !isJsonRecord(value) ||
    String(value.id) !== String(id) ||
    typeof value.status !== 'string' ||
    value.status.trim() !== status
  ) {
    throw new AccountRecordsResponseError();
  }
  return value.status;
}

export function parseCreatedOrderReview(
  value: unknown,
  rating: number
): TAccountReviewRecord {
  const review = parseAccountReview(value);
  if (!review || review.direction !== 'written' || review.rating !== rating) {
    throw new AccountRecordsResponseError();
  }
  return review;
}

export function validateDeletedReviewResponse(
  value: unknown,
  id: TRecordId
): void {
  if (isJsonRecord(value) && String(value.id) !== String(id)) {
    throw new AccountRecordsResponseError();
  }
}

import { isJsonRecord } from '@/utils/json-record';
import axios from 'axios';

import { API } from './client';

import type { RecordId, AccountContact, AccountOrderItem, AccountOrderRecord, AccountReviewRecord, RecordQuery, RecordPage } from '@/types/account-records';

export class AccountRecordsResponseError extends Error {
  constructor() {
    super('Сервер повернув некоректні дані. Оновіть сторінку та спробуйте ще раз.');
    this.name = 'AccountRecordsResponseError';
  }
}

function parseId(value: unknown): RecordId | null {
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

function parseContact(value: unknown): AccountContact | undefined {
  if (!isJsonRecord(value)) return undefined;
  return {
    name: optionalText(value.name ?? value.full_name),
    email: optionalText(value.email),
    phone: optionalText(value.phone),
    location: optionalText(value.location),
  };
}

function parseOrderItem(value: unknown): AccountOrderItem | null {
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

export function parseAccountOrder(value: unknown): AccountOrderRecord | null {
  if (!isJsonRecord(value)) return null;
  const id = parseId(value.id);
  const status = optionalText(value.status);
  if (id === null || !status) return null;

  const items = Array.isArray(value.items)
    ? value.items.flatMap(item => {
        const parsed = parseOrderItem(item);
        return parsed ? [parsed] : [];
      })
    : [];
  const delivery = isJsonRecord(value.delivery)
    ? Object.fromEntries(
        Object.entries(value.delivery).flatMap(([key, item]) => {
          const text = optionalText(item);
          return text ? [[key, text]] : [];
        })
      )
    : undefined;

  return {
    id,
    number: optionalText(value.number) ?? String(id),
    status,
    createdAt: optionalText(value.created_at) ?? '',
    total: optionalNumber(value.total),
    currency: optionalText(value.currency) ?? '₴',
    items,
    paymentMethod: optionalText(value.payment_method),
    delivery,
    comment: optionalText(value.comment),
    buyer: parseContact(value.buyer ?? value.customer),
    seller: parseContact(value.seller),
  };
}

export function parseAccountReview(value: unknown): AccountReviewRecord | null {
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
      ...(productId && Number.isSafeInteger(productId) ? { id: productId } : {}),
      name: optionalText(product.name) ?? '',
      imageUrl: optionalText(product.image_url),
    },
    author: parseContact(value.author) ?? {},
  };
}

function parsePage<T extends { id: RecordId }>(
  value: unknown,
  query: RecordQuery,
  parseItem: (item: unknown) => T | null
): RecordPage<T> {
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

function buildParams(query: RecordQuery): URLSearchParams {
  const params = new URLSearchParams({
    page: String(Math.max(1, query.page)),
    page_size: String(Math.max(1, query.pageSize)),
  });
  if (query.search?.trim()) params.set('search', query.search.trim());
  if (query.ordering) params.set('ordering', query.ordering);
  if (query.status && query.status !== 'all') params.set('status', query.status);
  if (query.direction && query.direction !== 'all') {
    params.set('direction', query.direction);
  }
  return params;
}

async function fetchPage<T extends { id: RecordId }>(
  path: string,
  query: RecordQuery,
  parseItem: (value: unknown) => T | null,
  signal?: AbortSignal
): Promise<RecordPage<T>> {
  const response = await API.get<unknown>(path, {
    params: buildParams(query),
    signal,
  });
  return parsePage(response.data, query, parseItem);
}

export function fetchPurchases(
  query: RecordQuery,
  signal?: AbortSignal
): Promise<RecordPage<AccountOrderRecord>> {
  return fetchPage('/api/orders/mine/', query, parseAccountOrder, signal);
}

export function fetchSales(
  query: RecordQuery,
  signal?: AbortSignal
): Promise<RecordPage<AccountOrderRecord>> {
  return fetchPage('/api/orders/selling/', query, parseAccountOrder, signal);
}

export function fetchReviews(
  query: RecordQuery,
  signal?: AbortSignal
): Promise<RecordPage<AccountReviewRecord>> {
  return fetchPage('/api/reviews/mine/', query, parseAccountReview, signal);
}

export async function cancelOrder(id: RecordId): Promise<void> {
  const response = await API.post<unknown>(
    `/api/orders/${encodeURIComponent(id)}/cancel/`
  );
  const body: unknown = response.data;
  if (body === undefined || body === null || body === '') return;
  if (!isJsonRecord(body) || String(body.id) !== String(id) || body.status !== 'canceled') {
    throw new AccountRecordsResponseError();
  }
}

export async function updateSaleStatus(
  id: RecordId,
  status: string
): Promise<string> {
  const response = await API.patch<unknown>(
    `/api/orders/${encodeURIComponent(id)}/status/`,
    { status }
  );
  if (
    !isJsonRecord(response.data) ||
    String(response.data.id) !== String(id) ||
    typeof response.data.status !== 'string' ||
    response.data.status.trim() !== status
  ) {
    throw new AccountRecordsResponseError();
  }
  return response.data.status;
}

export async function createOrderReview(input: {
  orderId: RecordId;
  itemId: RecordId;
  rating: number;
  comment: string;
}): Promise<AccountReviewRecord> {
  const response = await API.post<unknown>('/api/reviews/', {
    order_id: input.orderId,
    item_id: input.itemId,
    rating: input.rating,
    comment: input.comment,
  });
  const review = parseAccountReview(response.data);
  if (!review || review.direction !== 'written' || review.rating !== input.rating) {
    throw new AccountRecordsResponseError();
  }
  return review;
}

export async function deleteReview(id: RecordId): Promise<void> {
  const response = await API.delete<unknown>(
    `/api/reviews/${encodeURIComponent(id)}/`
  );
  const body: unknown = response.data;
  if (isJsonRecord(body) && String(body.id) !== String(id)) {
    throw new AccountRecordsResponseError();
  }
}

export function getRecordErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (isJsonRecord(body)) {
      const message = body.detail ?? body.message ?? body.error;
      if (typeof message === 'string' && message.trim()) return message;
    }
    if (error.response?.status === 401) return 'Увійдіть знову, щоб переглянути записи.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Не вдалося виконати запит. Спробуйте ще раз.';
}

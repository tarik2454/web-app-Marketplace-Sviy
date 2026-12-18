import axios from 'axios';

import type {
  TRecordId,
  TAccountOrderRecord,
  TAccountReviewRecord,
  TRecordQuery,
  TRecordPage,
} from '@/types/account-records';
import { isJsonRecord } from '@/utils/json-record';

import {
  parseAccountOrder,
  parseAccountRecordsPage,
  parseAccountReview,
  parseCreatedOrderReview,
  parseUpdatedSaleStatus,
  validateCanceledOrderResponse,
  validateDeletedReviewResponse,
} from './account-records.parsers';
import { API } from './client';

export {
  AccountRecordsResponseError,
  parseAccountOrder,
  parseAccountReview,
} from './account-records.parsers';

function buildParams(query: TRecordQuery): URLSearchParams {
  const params = new URLSearchParams({
    page: String(Math.max(1, query.page)),
    page_size: String(Math.max(1, query.pageSize)),
  });
  if (query.search?.trim()) params.set('search', query.search.trim());
  if (query.ordering) params.set('ordering', query.ordering);
  if (query.status && query.status !== 'all')
    params.set('status', query.status);
  if (query.direction && query.direction !== 'all') {
    params.set('direction', query.direction);
  }
  return params;
}

async function fetchPage<T extends { id: TRecordId }>(
  path: string,
  query: TRecordQuery,
  parseItem: (value: unknown) => T | null,
  signal?: AbortSignal
): Promise<TRecordPage<T>> {
  const response = await API.get<unknown>(path, {
    params: buildParams(query),
    signal,
  });
  return parseAccountRecordsPage(response.data, query, parseItem);
}

export function fetchPurchases(
  query: TRecordQuery,
  signal?: AbortSignal
): Promise<TRecordPage<TAccountOrderRecord>> {
  return fetchPage('/api/orders/mine/', query, parseAccountOrder, signal);
}

export function fetchSales(
  query: TRecordQuery,
  signal?: AbortSignal
): Promise<TRecordPage<TAccountOrderRecord>> {
  return fetchPage('/api/orders/selling/', query, parseAccountOrder, signal);
}

export function fetchReviews(
  query: TRecordQuery,
  signal?: AbortSignal
): Promise<TRecordPage<TAccountReviewRecord>> {
  return fetchPage('/api/reviews/mine/', query, parseAccountReview, signal);
}

export async function cancelOrder(id: TRecordId): Promise<void> {
  const response = await API.post<unknown>(
    `/api/orders/${encodeURIComponent(id)}/cancel/`
  );
  validateCanceledOrderResponse(response.data, id);
}

export async function updateSaleStatus(
  id: TRecordId,
  status: string
): Promise<string> {
  const response = await API.patch<unknown>(
    `/api/orders/${encodeURIComponent(id)}/status/`,
    { status }
  );
  return parseUpdatedSaleStatus(response.data, id, status);
}

export async function createOrderReview(input: {
  orderId: TRecordId;
  itemId: TRecordId;
  rating: number;
  comment: string;
}): Promise<TAccountReviewRecord> {
  const response = await API.post<unknown>('/api/reviews/', {
    order_id: input.orderId,
    item_id: input.itemId,
    rating: input.rating,
    comment: input.comment,
  });
  return parseCreatedOrderReview(response.data, input.rating);
}

export async function deleteReview(id: TRecordId): Promise<void> {
  const response = await API.delete<unknown>(
    `/api/reviews/${encodeURIComponent(id)}/`
  );
  validateDeletedReviewResponse(response.data, id);
}

export function getRecordErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (isJsonRecord(body)) {
      const message = body.detail ?? body.message ?? body.error;
      if (typeof message === 'string' && message.trim()) return message;
    }
    if (error.response?.status === 401)
      return 'Увійдіть знову, щоб переглянути записи.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Не вдалося виконати запит. Спробуйте ще раз.';
}

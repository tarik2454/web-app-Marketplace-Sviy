import { API } from './client';
import type { CreateOrderRequest, CreatedOrder } from '@/types/marketplace';

export class InvalidOrderResponseError extends Error {
  constructor() {
    super('Сервер повернув некоректне підтвердження замовлення. Спробуйте ще раз.');
    this.name = 'InvalidOrderResponseError';
  }
}

export function parseCreatedOrder(value: unknown): CreatedOrder {
  if (!value || typeof value !== 'object') {
    throw new InvalidOrderResponseError();
  }

  const record = value as Record<string, unknown>;
  const id = record.id;
  const hasValidId =
    (typeof id === 'string' && id.trim().length > 0) ||
    (typeof id === 'number' && Number.isSafeInteger(id) && id > 0);
  const status =
    typeof record.status === 'string' ? record.status.trim().toLowerCase() : '';

  if (!hasValidId || (status !== 'created' && status !== 'accepted')) {
    throw new InvalidOrderResponseError();
  }

  const hasTotal = record.total !== undefined;
  const hasCurrency = record.currency !== undefined;
  if (hasTotal !== hasCurrency) throw new InvalidOrderResponseError();

  if (hasTotal) {
    const total =
      typeof record.total === 'number'
        ? record.total
        : typeof record.total === 'string' && record.total.trim() !== ''
          ? Number(record.total)
          : Number.NaN;
    if (
      !Number.isFinite(total) ||
      total < 0 ||
      typeof record.currency !== 'string' ||
      record.currency.trim().length === 0
    ) {
      throw new InvalidOrderResponseError();
    }

    return {
      id: id as string | number,
      status,
      total,
      currency: record.currency.trim(),
    };
  }

  return { id: id as string | number, status };
}

export async function createOrder(
  payload: CreateOrderRequest,
  idempotencyKey: string
): Promise<CreatedOrder> {
  const response = await API.post<unknown>('/api/orders/', payload, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return parseCreatedOrder(response.data);
}

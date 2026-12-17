'use client';

import Image from 'next/image';

import { ACCOUNT_ORDER_STATUS_LABELS } from '@/constants/account-records';
import { CURRENCY_SYMBOL } from '@/constants/marketplace';
import type {
  TAccountOrderItem,
  TAccountOrderRecord,
  TAccountReviewRecord,
} from '@/types/account-records';

export function RecordPagination({
  page,
  pageCount,
  onChange,
  label,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  label: string;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav
      aria-label={label}
      className="mt-6 flex items-center justify-center gap-5"
    >
      <button
        type="button"
        className="rounded border border-blue-700 px-3 py-2 text-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Попередня
      </button>
      <span aria-live="polite">
        {page} / {pageCount}
      </span>
      <button
        type="button"
        className="rounded border border-blue-700 px-3 py-2 text-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        Наступна
      </button>
    </nav>
  );
}

const RECORD_STATUS_STYLES: Record<
  string,
  { label: string; borderClassName: string }
> = {
  new: {
    label: ACCOUNT_ORDER_STATUS_LABELS.new,
    borderClassName: 'border-blue-700',
  },
  created: {
    label: ACCOUNT_ORDER_STATUS_LABELS.new,
    borderClassName: 'border-blue-700',
  },
  accepted: {
    label: ACCOUNT_ORDER_STATUS_LABELS.new,
    borderClassName: 'border-blue-700',
  },
  inprogress: {
    label: ACCOUNT_ORDER_STATUS_LABELS.inprogress,
    borderClassName: 'border-amber-500',
  },
  fulfilled: {
    label: ACCOUNT_ORDER_STATUS_LABELS.fulfilled,
    borderClassName: 'border-green-700',
  },
  canceled: {
    label: ACCOUNT_ORDER_STATUS_LABELS.canceled,
    borderClassName: 'border-neutral-400',
  },
  published: { label: 'Опубліковано', borderClassName: 'border-blue-700' },
  pending: { label: 'Очікує перевірки', borderClassName: 'border-amber-500' },
};

export function RecordStatus({ status }: { status: string }) {
  const known = RECORD_STATUS_STYLES[status.toLowerCase()];
  return (
    <span className="text-sm text-gray-900">{known?.label ?? status}</span>
  );
}

export function getRecordStatusBorderClassName(status: string) {
  return (
    RECORD_STATUS_STYLES[status.toLowerCase()]?.borderClassName ??
    'border-neutral-400'
  );
}

function safeImageUrl(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(
      value,
      typeof window === 'undefined'
        ? 'https://localhost'
        : window.location.origin
    );
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return value;
  } catch {
    return null;
  }
}

export function OrderItemThumbnails({ items }: { items: TAccountOrderItem[] }) {
  const images = items.flatMap((item) => {
    const src = safeImageUrl(item.imageUrl);
    return src ? [{ id: item.id, name: item.name, src }] : [];
  });

  if (images.length === 0) {
    return (
      <div
        aria-hidden="true"
        className="h-[60px] w-[57px] shrink-0 rounded-[10px] bg-gray-100"
      />
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-2.5">
      {images.slice(0, 3).map((image, index) => (
        <Image
          key={image.id}
          src={image.src}
          alt={image.name}
          width={57}
          height={60}
          unoptimized
          className={`h-[60px] w-[57px] shrink-0 rounded-[10px] object-cover ${index === 2 ? 'hidden md:block' : ''}`}
        />
      ))}
    </div>
  );
}

export function OrderItems({ items }: { items: TAccountOrderItem[] }) {
  if (items.length === 0) {
    return (
      <p className="py-4 text-sm text-gray-600">
        У цьому замовленні немає даних про товари.
      </p>
    );
  }
  return (
    <ul className="w-full">
      {items.map((item) => {
        const image = safeImageUrl(item.imageUrl);
        const price = item.unitPrice ?? item.total;
        return (
          <li
            key={item.id}
            className="mb-4 flex min-w-0 justify-between gap-4 border-b border-gray-300 pb-4 md:mb-6 md:pb-6"
          >
            <div className="flex min-w-0 items-center gap-4 md:gap-6">
              {image ? (
                <Image
                  className="h-[57px] w-[57px] shrink-0 rounded-2xl object-cover md:h-[81px] md:w-[84px]"
                  src={image}
                  alt={item.name}
                  width={84}
                  height={81}
                  unoptimized
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="h-[57px] w-[57px] shrink-0 rounded-2xl bg-gray-100 md:h-[81px] md:w-[84px]"
                />
              )}
              <div className="min-w-0">
                <p className="break-words text-gray-900 md:text-xl">
                  {item.name}
                </p>
                <p className="text-sm text-gray-500 md:text-base">
                  Ціна:{' '}
                  {price === undefined ? '—' : `${price} ${CURRENCY_SYMBOL}`}
                </p>
                <p className="text-sm text-gray-500 md:text-base">
                  Кількість: {item.quantity}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end justify-end">
              <p className="text-sm text-gray-500 md:text-base">Сума</p>
              <p className="text-sm md:text-base">
                {item.total === undefined
                  ? '—'
                  : `${item.total} ${CURRENCY_SYMBOL}`}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function OrderSummary({
  order,
  includeComment = true,
}: {
  order: TAccountOrderRecord;
  includeComment?: boolean;
}) {
  return (
    <dl className="grid min-w-0 gap-3 sm:grid-cols-2">
      <div>
        <dt className="text-sm text-gray-500">Оплата</dt>
        <dd className="break-words">{order.paymentMethod ?? 'Не вказано'}</dd>
      </div>
      <div>
        <dt className="text-sm text-gray-500">Доставка</dt>
        <dd className="break-words">
          {order.delivery?.method ?? 'Не вказано'}
        </dd>
      </div>
      <div>
        <dt className="text-sm text-gray-500">Разом</dt>
        <dd>
          {order.total === undefined ? '—' : `${order.total} ${order.currency}`}
        </dd>
      </div>
      {includeComment && order.comment && (
        <div className="sm:col-span-2">
          <dt className="text-sm text-gray-500">Коментар</dt>
          <dd className="break-words">{order.comment}</dd>
        </div>
      )}
    </dl>
  );
}

export function ContactDetails({
  title,
  contact,
}: {
  title: string;
  contact?: {
    name?: string;
    email?: string;
    phone?: string;
    location?: string;
  };
}) {
  if (!contact) return null;
  const entries = [
    contact.name,
    contact.location,
    contact.phone,
    contact.email,
  ].filter(Boolean);
  if (entries.length === 0) return null;
  return (
    <section className="min-w-0">
      <h3 className="mb-3 text-lg">{title}</h3>
      <address className="space-y-2 break-words text-sm not-italic">
        {entries.map((entry) => (
          <p key={entry}>{entry}</p>
        ))}
      </address>
    </section>
  );
}

export function ReviewProductImage({
  review,
}: {
  review: TAccountReviewRecord;
}) {
  const image = safeImageUrl(review.product.imageUrl);
  return image ? (
    <Image
      src={image}
      alt={review.product.name}
      width={85}
      height={81}
      unoptimized
      className="h-[81px] w-[85px] shrink-0 rounded-[10px] object-cover"
    />
  ) : (
    <div
      aria-hidden="true"
      className="h-[81px] w-[85px] shrink-0 rounded-[10px] bg-gray-100"
    />
  );
}

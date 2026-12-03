'use client';

import { useState } from 'react';
import Image from 'next/image';

import type { AccountOrderRecord } from '@/types/account-records';
import { RecordStatus } from '@/app/(main)/personal-office/_components/AccountRecords';
import InfoAboutOrder from './InfoAboutOrder';
import MyOrderItemsList from './MyOrderItemsList';
import MyOrderPaymentDetails from './MyOrderPaymentDetails';

type Props = {
  order: AccountOrderRecord;
  onCancel: (order: AccountOrderRecord) => Promise<void>;
};

function safeImageUrl(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, typeof window === 'undefined' ? 'https://localhost' : window.location.origin);
    return url.protocol === 'http:' || url.protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
}

export default function MyOrderList({ order, onCancel }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const detailsId = `purchase-details-${encodeURIComponent(String(order.id))}`;
  const images = order.items.flatMap(item => {
    const image = safeImageUrl(item.imageUrl);
    return image ? [{ id: item.id, name: item.name, src: image }] : [];
  });

  return (
    <li className="w-full">
      <article className="w-full rounded-[20px] border-l-4 border-blue-700 bg-white p-4 shadow">
        <div className="flex min-w-0 flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex shrink-0 -space-x-2">
              {images.slice(0, 3).map(image => (
                <Image
                  key={image.id}
                  src={image.src}
                  alt={image.name}
                  width={57}
                  height={60}
                  unoptimized
                  className="h-[57px] w-[57px] rounded-[10px] border-2 border-white object-cover"
                />
              ))}
              {images.length === 0 && <div aria-hidden="true" className="h-[57px] w-[57px] rounded-[10px] bg-gray-100" />}
            </div>
            <div className="min-w-0">
              <p className="font-medium">Замовлення №{order.number}</p>
              <p className="text-sm text-gray-600">{order.createdAt || 'Дата не вказана'}</p>
            </div>
          </div>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 md:justify-end">
            <RecordStatus status={order.status} />
            <p className="font-medium">
              {order.total === undefined ? '—' : `${order.total} ${order.currency}`}
            </p>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={detailsId}
              onClick={() => setIsOpen(value => !value)}
              className="rounded-full px-3 py-2 text-blue-800 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {isOpen ? 'Згорнути' : 'Деталі'}
            </button>
          </div>
        </div>
        {isOpen && (
          <div id={detailsId} className="mt-5 space-y-6 border-t border-gray-200 pt-5">
            <InfoAboutOrder order={order} />
            <MyOrderItemsList items={order.items} />
            <MyOrderPaymentDetails order={order} onCancel={onCancel} />
          </div>
        )}
      </article>
    </li>
  );
}

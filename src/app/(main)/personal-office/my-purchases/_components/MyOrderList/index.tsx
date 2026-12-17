'use client';

import {
  getRecordStatusBorderClassName,
  OrderItems,
  RecordStatus,
} from '@/app/(main)/personal-office/_components/AccountRecords';
import OrderRecordHeader from '@/app/(main)/personal-office/_components/OrderRecordHeader';
import { useAccountRecordDetails } from '@/hooks/useAccountRecordDetails';
import type { TAccountOrderRecord } from '@/types/account-records';

import InfoAboutOrder from './InfoAboutOrder';
import MyOrderPaymentDetails from './MyOrderPaymentDetails';

type TProps = {
  order: TAccountOrderRecord;
  onCancel: (order: TAccountOrderRecord) => Promise<void>;
};

export default function MyOrderList({ order, onCancel }: TProps) {
  const details = useAccountRecordDetails(order.id, 'purchase');

  return (
    <li className="w-full">
      <article
        className={`w-full rounded-[20px] border-l-4 ${getRecordStatusBorderClassName(order.status)} bg-white p-4 shadow`}
      >
        <OrderRecordHeader order={order} kind="purchase" details={details}>
          <RecordStatus status={order.status} />
        </OrderRecordHeader>
        {details.isOpen && (
          <div
            id={details.detailsId}
            className="mt-5 space-y-6 border-t border-gray-200 pt-5"
          >
            <InfoAboutOrder order={order} />
            <OrderItems items={order.items} />
            <MyOrderPaymentDetails order={order} onCancel={onCancel} />
          </div>
        )}
      </article>
    </li>
  );
}

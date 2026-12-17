import { OrderSummary } from '@/app/(main)/personal-office/_components/AccountRecords';
import OrderContacts from '@/app/(main)/personal-office/_components/OrderContacts';
import OrderDeliveryDetails from '@/app/(main)/personal-office/_components/OrderDeliveryDetails';
import type { TAccountOrderRecord } from '@/types/account-records';

export default function InfoAboutSales({
  order,
}: {
  order: TAccountOrderRecord;
}) {
  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <OrderSummary order={order} />
        <OrderDeliveryDetails delivery={order.delivery} title="Дані доставки" />
      </div>
      <OrderContacts order={order} />
    </div>
  );
}

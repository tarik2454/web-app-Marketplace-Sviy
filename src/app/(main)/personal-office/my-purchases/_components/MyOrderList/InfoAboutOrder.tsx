import OrderContacts from '@/app/(main)/personal-office/_components/OrderContacts';
import OrderDeliveryDetails from '@/app/(main)/personal-office/_components/OrderDeliveryDetails';
import type { TAccountOrderRecord } from '@/types/account-records';

export default function InfoAboutOrder({
  order,
}: {
  order: TAccountOrderRecord;
}) {
  return (
    <div className="grid min-w-0 gap-6 md:grid-cols-2">
      <OrderDeliveryDetails
        delivery={order.delivery}
        title="Інформація про замовлення"
        emptyMessage="Дані доставки не надані."
      />
      <OrderContacts order={order} />
    </div>
  );
}

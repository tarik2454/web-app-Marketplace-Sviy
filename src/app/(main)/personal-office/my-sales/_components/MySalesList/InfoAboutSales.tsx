import type { AccountOrderRecord } from '@/types/account-records';
import { ContactDetails, OrderSummary } from '@/app/(main)/personal-office/_components/AccountRecords';

export default function InfoAboutSales({
  order,
}: {
  order: AccountOrderRecord;
}) {
  const deliveryDetails = Object.entries(order.delivery ?? {}).filter(
    ([key, value]) => key !== 'method' && Boolean(value)
  );

  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <OrderSummary order={order} />
        {deliveryDetails.length > 0 && (
          <section>
            <h3 className="mb-3 text-lg">Дані доставки</h3>
            <dl className="space-y-2 break-words text-sm">
              {deliveryDetails.map(([key, value]) => (
                <div key={key}>
                  <dt className="capitalize text-gray-500">{key.replace(/_/g, ' ')}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
      <div className="grid min-w-0 gap-6 sm:grid-cols-2">
        <ContactDetails title="Покупець" contact={order.buyer} />
        <ContactDetails title="Продавець" contact={order.seller} />
      </div>
    </div>
  );
}

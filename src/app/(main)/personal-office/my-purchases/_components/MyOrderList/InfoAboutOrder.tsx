import type { AccountOrderRecord } from '@/types/account-records';
import { ContactDetails } from '@/app/(main)/personal-office/_components/AccountRecords';

export default function InfoAboutOrder({ order }: { order: AccountOrderRecord }) {
  const deliveryDetails = Object.entries(order.delivery ?? {}).filter(
    ([key, value]) => key !== 'method' && Boolean(value)
  );

  return (
    <div className="grid min-w-0 gap-6 md:grid-cols-2">
      <section className="min-w-0">
        <h3 className="mb-3 text-lg">Інформація про замовлення</h3>
        {deliveryDetails.length > 0 ? (
          <dl className="space-y-2 break-words text-sm">
            {deliveryDetails.map(([key, value]) => (
              <div key={key}>
                <dt className="capitalize text-gray-500">{key.replaceAll('_', ' ')}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-gray-600">Дані доставки не надані.</p>
        )}
      </section>
      <div className="grid min-w-0 gap-6 sm:grid-cols-2">
        <ContactDetails title="Покупець" contact={order.buyer} />
        <ContactDetails title="Продавець" contact={order.seller} />
      </div>
    </div>
  );
}

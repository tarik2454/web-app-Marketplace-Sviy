import type { TAccountOrderRecord } from '@/types/account-records';

export default function OrderDeliveryDetails({
  delivery,
  title,
  emptyMessage,
}: {
  delivery: TAccountOrderRecord['delivery'];
  title: string;
  emptyMessage?: string;
}) {
  const details = Object.entries(delivery ?? {}).filter(
    ([key, value]) => key !== 'method' && Boolean(value)
  );

  if (details.length === 0 && !emptyMessage) return null;

  return (
    <section className="min-w-0">
      <h3 className="mb-3 text-lg">{title}</h3>
      {details.length > 0 && (
        <dl className="space-y-2 break-words text-sm">
          {details.map(([key, value]) => (
            <div key={key}>
              <dt className="capitalize text-gray-500">
                {key.replace(/_/g, ' ')}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {details.length === 0 && emptyMessage && (
        <p className="text-sm text-gray-600">{emptyMessage}</p>
      )}
    </section>
  );
}

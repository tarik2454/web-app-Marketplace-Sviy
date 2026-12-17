import type { TAccountOrderRecord } from '@/types/account-records';

import { ContactDetails } from './AccountRecords';

export default function OrderContacts({
  order,
}: {
  order: TAccountOrderRecord;
}) {
  return (
    <div className="grid min-w-0 gap-6 sm:grid-cols-2">
      <ContactDetails title="Покупець" contact={order.buyer} />
      <ContactDetails title="Продавець" contact={order.seller} />
    </div>
  );
}

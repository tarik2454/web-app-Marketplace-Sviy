import { OrderItems } from '@/app/(main)/personal-office/_components/AccountRecords';
import type { TAccountOrderRecord } from '@/types/account-records';

import InfoAboutSales from './InfoAboutSales';

export default function MySalesListOpen({
  order,
  id,
}: {
  order: TAccountOrderRecord;
  id: string;
}) {
  return (
    <div id={id} className="mt-5 space-y-6 border-t border-gray-200 pt-5">
      <InfoAboutSales order={order} />
      <OrderItems items={order.items} />
    </div>
  );
}

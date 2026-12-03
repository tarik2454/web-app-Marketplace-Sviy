import type { AccountOrderRecord } from '@/types/account-records';
import InfoAboutSales from './InfoAboutSales';
import MySalesItemsList from './MySalesItemList';

export default function MySalesListOpen({
  order,
  id,
}: {
  order: AccountOrderRecord;
  id: string;
}) {
  return (
    <div id={id} className="mt-5 space-y-6 border-t border-gray-200 pt-5">
      <InfoAboutSales order={order} />
      <MySalesItemsList items={order.items} />
    </div>
  );
}

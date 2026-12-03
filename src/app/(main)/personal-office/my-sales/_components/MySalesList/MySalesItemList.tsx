import type { AccountOrderItem } from '@/types/account-records';
import { OrderItems } from '@/app/(main)/personal-office/_components/AccountRecords';

export default function MySalesItemsList({
  items,
}: {
  items: AccountOrderItem[];
}) {
  return <OrderItems items={items} />;
}

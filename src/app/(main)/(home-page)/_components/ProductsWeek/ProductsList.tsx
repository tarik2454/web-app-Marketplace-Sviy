import BuyerProductShelf from '@/components/common/BuyerProductShelf';
import { ROUTES } from '@/constants/routes';

export default function ProductsList() {
  return <BuyerProductShelf pageLink={ROUTES.CATALOGUE} />;
}

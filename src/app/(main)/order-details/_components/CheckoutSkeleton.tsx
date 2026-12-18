import CartItemsSkeleton from '@/components/common/CartItems/CartItemsSkeleton';
import Skeleton from '@/components/ui/Skeleton';
import { CART_LOADING_MESSAGE } from '@/constants/cart';

export default function CheckoutSkeleton() {
  return (
    <div role="status" className="grid gap-10 md:grid-cols-2 md:gap-4">
      <span className="sr-only">{CART_LOADING_MESSAGE}</span>
      <div aria-hidden="true" className="flex flex-col gap-5">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-14 w-full rounded-[20px]" />
        <Skeleton className="h-14 w-full rounded-[20px]" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="flex flex-col gap-5 rounded-default bg-white p-5 shadow-default">
          <Skeleton className="h-7 w-40" />
          <CartItemsSkeleton variant="checkout" />
          <Skeleton className="h-5 w-full" />
        </div>
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-14 w-full rounded-[20px]" />
      </div>
      <div
        aria-hidden="true"
        className="flex h-fit flex-col gap-6 rounded-default bg-white p-5 shadow-default"
      >
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-10 w-full rounded-full" />
      </div>
    </div>
  );
}

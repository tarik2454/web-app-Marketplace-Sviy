import Skeleton from '@/components/ui/Skeleton';

export default function CartItemsSkeleton({
  variant = 'cart',
}: {
  variant?: 'cart' | 'checkout';
}) {
  const isCart = variant === 'cart';

  return (
    <div aria-hidden="true" className="flex min-w-0 flex-1 flex-col gap-4">
      {Array.from({ length: 2 }, (_, index) => (
        <div
          key={index}
          className={
            isCart
              ? 'flex min-h-[154px] items-center gap-3 rounded-default bg-white p-4 shadow-default md:min-h-[88px] xl:min-h-[132px] xl:gap-6'
              : 'flex items-center gap-4 border-b border-neutral-300 py-2 md:gap-6 md:pb-6'
          }
        >
          <Skeleton
            className={
              isCart
                ? 'h-[86px] w-[93px] shrink-0 rounded-default md:h-[66px] md:w-[60px] xl:h-[100px] xl:w-[114px]'
                : 'h-[82px] w-[82px] shrink-0 rounded-default md:h-[100px] md:w-[136px]'
            }
          />
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <Skeleton className="h-5 w-3/4 max-w-56" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

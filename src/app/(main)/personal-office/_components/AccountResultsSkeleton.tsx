import Skeleton from '@/components/ui/Skeleton';

export default function AccountResultsSkeleton({
  message,
  variant = 'records',
}: {
  message: string;
  variant?: 'records' | 'ads';
}) {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">{message}</span>
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex min-h-[112px] items-center gap-4 rounded-[20px] bg-white p-4 shadow md:gap-6"
        >
          <Skeleton className="h-[81px] w-[85px] shrink-0 rounded-[10px]" />
          <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-3/4 max-w-56" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton
              className={
                variant === 'ads'
                  ? 'h-5 w-20 shrink-0'
                  : 'h-9 w-20 shrink-0 rounded-lg'
              }
            />
          </div>
        </div>
      ))}
    </div>
  );
}

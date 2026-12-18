import Skeleton from '@/components/ui/Skeleton';

type TProductGridSkeletonProps = {
  count: number;
  className: string;
  message?: string;
};

export default function ProductGridSkeleton({
  count,
  className,
  message = 'Завантажуємо оголошення…',
}: TProductGridSkeletonProps) {
  return (
    <div role="status">
      <span className="sr-only">{message}</span>
      <ul aria-hidden="true" className={className}>
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            className="flex min-h-[455px] w-full max-w-[344px] flex-col overflow-hidden rounded-default bg-white shadow-default"
          >
            <Skeleton className="h-[216px] w-full" />
            <div className="flex flex-1 flex-col gap-3 p-[18px]">
              <Skeleton className="h-5 w-4/5 rounded" />
              <Skeleton className="h-5 w-3/5 rounded" />
              <Skeleton className="h-3 w-2/5 rounded" />
              <Skeleton className="h-7 w-1/3 rounded" />
              <Skeleton className="mt-auto h-12 w-2/3 rounded-[20px]" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

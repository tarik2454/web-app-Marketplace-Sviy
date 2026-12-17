export default function Counter({ count }: { count: number }) {
  return (
    <div className="absolute left-auto right-0 top-0 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-orange-500 px-0.5">
      <div className="text-center text-xs font-normal text-neutral-100">
        {count > 99 ? '99+' : count}
      </div>
    </div>
  );
}

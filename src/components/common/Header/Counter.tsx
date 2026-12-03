export default function Counter({ count }: { count: number }) {
  return (
    <div className="flex absolute top-0 left-auto right-0 min-w-3.5 h-3.5 px-0.5 bg-orange-500 rounded-full items-center justify-center">
      <div className="text-center text-neutral-100 text-xs font-normal">
        {count > 99 ? '99+' : count}
      </div>
    </div>
  );
}

export default function Counter({ count }: { count: number }) {
  if (count < 1) return null;

  return (
    <div className="flex absolute top-0 left-auto right-0 w-3.5 h-3.5 p-1 bg-orange-500 rounded-circle items-center">
      <div className="text-center text-neutral-100 text-xs font-normal">
        {count > 99 ? '99+' : count}
      </div>
    </div>
  );
}

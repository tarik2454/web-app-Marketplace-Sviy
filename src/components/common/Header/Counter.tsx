export default function Counter({ count }: { count: number }) {
  if (count < 1) return null;

  return (
    <div className="absolute right-0 top-0 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-amber-500 px-0.5">
      <div className="text-center text-xs leading-none text-white">
        {count > 99 ? '99+' : count}
      </div>
    </div>
  );
}

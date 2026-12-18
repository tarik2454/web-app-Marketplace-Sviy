export default function Skeleton({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`bg-neutral-200 motion-safe:animate-pulse ${className}`}
    />
  );
}

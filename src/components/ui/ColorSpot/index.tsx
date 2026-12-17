export default function ColorSpot({ home = false }: { home?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-[2] h-[980px] overflow-hidden"
    >
      <div
        className={`absolute rounded-full bg-blue-200 blur-[150px] ${
          home
            ? '-left-[143px] -top-[23px] size-[368px] md:-left-[304px] md:-top-[334px] md:size-[729px] xl:-left-[388px] xl:-top-[289px] xl:size-[867px]'
            : '-left-[380px] -top-[435px] size-[979px] md:-left-[289px] md:-top-[329px] md:size-[729px] xl:-left-[380px] xl:-top-[435px] xl:size-[979px]'
        }`}
      />
    </div>
  );
}

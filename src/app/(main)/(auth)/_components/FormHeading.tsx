export default function FormHeading({
  heading,
  additionalText,
}: {
  heading: string;
  additionalText?: string;
}) {
  return (
    <div className="mx-auto mb-6 flex max-w-[410px] flex-col gap-5 text-center md:mb-10">
      <h1 className="text-xl font-normal md:text-2xl">{heading}</h1>
      {additionalText && (
        <p className="text-center font-lato text-sm font-normal leading-snug text-neutral-800">
          {additionalText}
        </p>
      )}
    </div>
  );
}

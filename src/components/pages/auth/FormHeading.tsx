import { twMerge } from 'tailwind-merge';

export default function FormHeading({
  heading,
  additionalText,
  headingClassName,
  headingGapClassName,
}: {
  heading: string;
  additionalText?: string;
  headingClassName?: string;
  headingGapClassName?: string;
}) {
  if (additionalText) {
    return (
      <div
        className={twMerge(
          'mx-auto mb-6 flex max-w-[410px] flex-col gap-4 md:mb-10 md:gap-5',
          headingGapClassName
        )}
      >
        <h1 className={twMerge(
          'text-center font-lato text-xl font-normal leading-8 text-neutral-800 md:text-2xl md:leading-[38px]',
          headingClassName
        )}>
          {heading}
        </h1>
        <p className="text-center text-neutral-800 text-sm font-normal font-lato leading-snug">
          {additionalText}
        </p>
      </div>
    );
  } else {
    return (
      <div className="mx-auto mb-8 block max-w-[410px] md:mb-10">
        <h1 className="text-center font-lato text-xl font-normal leading-8 text-neutral-800 md:text-2xl md:leading-[38px]">
          {heading}
        </h1>
      </div>
    );
  }
}

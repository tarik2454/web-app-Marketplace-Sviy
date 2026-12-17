import { ReactNode } from 'react';

import { twMerge } from 'tailwind-merge';

export default function SectionTitle({
  name,
  className,
}: {
  name?: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={twMerge(
        'mb-10 font-lato text-[24px]/[38px] font-normal md:font-lora md:text-[32px]/[41px] xl:mb-[88px] xl:text-[40px]/[51px]',
        className
      )}
    >
      {name}
    </h2>
  );
}

import { twMerge } from 'tailwind-merge';

type PageTitleProps = { name: string; stylesPageTitle?: string };

export default function PageTitle({ name, stylesPageTitle }: PageTitleProps) {
  return (
    <h1
      className={twMerge(
        `font-lora text-[32px] font-normal leading-[1.28] text-neutral-800 xl:text-[40px]`,
        stylesPageTitle
      )}
    >
      {name}
    </h1>
  );
}

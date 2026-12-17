import { twMerge } from 'tailwind-merge';

type TPageTitleProps = { name: string; stylesPageTitle?: string };

export default function PageTitle({ name, stylesPageTitle }: TPageTitleProps) {
  return (
    <h1
      className={twMerge(
        'font-lora text-[32px]/[41px] font-normal text-neutral-800 xl:text-[40px]/[51px]',
        stylesPageTitle
      )}
    >
      {name}
    </h1>
  );
}

import { twMerge } from 'tailwind-merge';

type Props = {
  cssSettings?: string;
};

const ColorSpot = ({ cssSettings }: Props) => {
  return (
    <div
      aria-hidden="true"
      className={twMerge(
        'pointer-events-none absolute -z-[2] -left-[143px] -top-[23px] size-[368px] rounded-full bg-blue-200 blur-[150px] md:-left-[304px] md:-top-[434px] md:size-[729px] xl:-left-[388px] xl:-top-[389px] xl:size-[867px]',
        cssSettings
      )}
    ></div>
  );
};

export default ColorSpot;

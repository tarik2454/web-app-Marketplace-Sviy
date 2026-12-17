import { twMerge } from 'tailwind-merge';

import { MinusIcon, PlusIcon } from '@/assets/icons';

type TButtonCounterProps = {
  stylesWrapper?: string;
  handleMinusClick: () => void;
  handlePlusClick: () => void;
  counter: number;
  productName: string;
  minusDisabled?: boolean;
  plusDisabled?: boolean;
};

export default function ButtonCounter({
  stylesWrapper,
  handleMinusClick,
  handlePlusClick,
  counter,
  productName,
  minusDisabled = false,
  plusDisabled = false,
}: TButtonCounterProps) {
  return (
    <div className={twMerge(`flex items-center gap-[13px]`, stylesWrapper)}>
      <button
        type="button"
        aria-label={`Зменшити кількість ${productName}`}
        disabled={minusDisabled}
        className="rounded-circle border border-gray-600 p-[10px] text-neutral-600 transition-all hover:border-[#BBDEFB] hover:bg-[#BBDEFB] active:border-blue-900 active:bg-blue-900 active:text-white disabled:cursor-not-allowed disabled:opacity-40"
        onClick={handleMinusClick}
      >
        <MinusIcon />
      </button>
      <output
        aria-live="polite"
        aria-label={`Кількість ${productName}`}
        className="text-xl text-[#656565]"
      >
        {counter}
      </output>
      <button
        type="button"
        aria-label={`Збільшити кількість ${productName}`}
        disabled={plusDisabled}
        className="rounded-circle border border-gray-600 p-[10px] text-neutral-600 transition-all hover:border-[#BBDEFB] hover:bg-[#BBDEFB] active:border-blue-900 active:bg-blue-900 active:text-white disabled:cursor-not-allowed disabled:opacity-40"
        onClick={handlePlusClick}
      >
        <PlusIcon />
      </button>
    </div>
  );
}

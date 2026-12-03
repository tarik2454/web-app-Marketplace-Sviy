import { twMerge } from 'tailwind-merge';
import { MinusIcon, PlusIcon } from '@/assets/icons';

interface ButtonCounterProps {
  stylesWrapper?: string;
  handleMinusClick: () => void;
  handlePlusClick: () => void;
  counter: number;
  productName: string;
  minusDisabled?: boolean;
  plusDisabled?: boolean;
}

export default function ButtonCounter({
  stylesWrapper,
  handleMinusClick,
  handlePlusClick,
  counter,
  productName,
  minusDisabled = false,
  plusDisabled = false,
}: ButtonCounterProps) {
  return (
    <div className={twMerge(`flex items-center gap-[13px]`, stylesWrapper)}>
      <button
        type="button"
        aria-label={`Зменшити кількість ${productName}`}
        disabled={minusDisabled}
        className="p-[10px] border border-gray-600 rounded-circle text-neutral-600 transition-all
        active:text-white
        hover:border-[#BBDEFB] hover:bg-[#BBDEFB] 
        active:border-blue-900 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-40"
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
        className="p-[10px] border border-gray-600 rounded-circle text-neutral-600 transition-all
        active:text-white
        hover:border-[#BBDEFB] hover:bg-[#BBDEFB] 
        active:border-blue-900 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-40"
        onClick={handlePlusClick}
      >
        <PlusIcon />
      </button>
    </div>
  );
}

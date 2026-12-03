import { ChevronDownIcon, FilterIcon } from '@/assets/icons';
import { MouseEventHandler } from 'react';
import Dropdown from '@/components/ui/Dropdown';

type FilterControlButtonsProps = {
  filterButtonClick: MouseEventHandler<HTMLButtonElement>;
  sortingMenuButtonClick: MouseEventHandler<HTMLButtonElement>;
  options: Array<{ value: string; label: string }>;
  productCount: number;
  sortValue: string;
  onSortChange: (value: string) => void;
};

export default function FilterControlButtons({
  filterButtonClick,
  sortingMenuButtonClick,
  options,
  productCount,
  sortValue,
  onSortChange,
}: FilterControlButtonsProps) {
  return (
    <div className="block flex-row-reverse items-center md:flex md:mb-10 xl:mb-6">
      <div className="flex mb-5 md:gap-6 md:mb-0 ">
        <button
          onClick={filterButtonClick}
          className="flex items-center gap-2 py-[10px] pl-[10px] pr-[80px] max-sm:pr-5 mr-auto bg-white border-[1px] border-slate-300 rounded-default xl:hidden"
        >
          <FilterIcon />
          <p>Фільтр</p>
        </button>

        <button
          onClick={sortingMenuButtonClick}
          className="flex items-center gap-[33px] max-sm:gap-2 py-[10px] px-[10px] bg-white border-2 rounded-default md:hidden"
        >
          <p>Сортування</p>
          <ChevronDownIcon className="text-neutral-400" />
        </button>

        <Dropdown
          value={sortValue}
          onChange={option => option && onSortChange(option.value)}
          options={options}
          placeholder="Сортувати"
          id="novelties"
          wrapperClassName="hidden min-w-[302px] md:block"
          menuClassName="min-w-[302px]"
        />
      </div>
      <p className="mb-5 md:mt-0 md:mr-auto md:mb-0">Всього: {productCount}</p>
    </div>
  );
}

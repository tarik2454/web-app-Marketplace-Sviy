import { MouseEventHandler } from 'react';

import { ChevronDownIcon, FilterIcon } from '@/assets/icons';
import Dropdown from '@/components/ui/Dropdown';
import type { TSelectOption } from '@/types/select-option';

type TFilterControlButtonsProps = {
  filterButtonClick: MouseEventHandler<HTMLButtonElement>;
  sortingMenuButtonClick: MouseEventHandler<HTMLButtonElement>;
  options: TSelectOption[];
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
}: TFilterControlButtonsProps) {
  return (
    <div className="flex flex-col gap-5 md:mb-10 md:flex-row-reverse md:items-center xl:mb-6">
      <div className="grid grid-cols-2 gap-4 xl:flex">
        <button
          onClick={filterButtonClick}
          className="flex h-[46px] items-center gap-2 rounded-default border border-slate-300 bg-white px-2.5 xl:hidden"
        >
          <FilterIcon />
          <p>Фільтр</p>
        </button>

        <button
          onClick={sortingMenuButtonClick}
          className="flex h-[46px] items-center justify-between gap-1 rounded-default border border-slate-300 bg-white px-2.5 md:hidden"
        >
          <p>Сортування</p>
          <ChevronDownIcon className="text-neutral-400" />
        </button>

        <Dropdown
          value={sortValue}
          onChange={(option) => option && onSortChange(option.value)}
          options={options}
          placeholder="Сортувати"
          id="novelties"
          wrapperClassName="hidden w-[164px] md:block xl:w-[302px]"
          stylesInput="px-2.5 py-[3px]"
          menuClassName="-left-2.5 w-[calc(100%+20px)]"
        />
      </div>
      <p className="mb-5 md:mb-0 md:mr-auto">Всього: {productCount}</p>
    </div>
  );
}

'use client';

import CloseButton from '@/components/ui/Buttons/CloseButton';
import { BUYER_SORT_OPTIONS, type BuyerSortKey } from '@/constants/marketplace';
import type { MouseEventHandler } from 'react';

type Props = {
  display: string;
  sortValue: BuyerSortKey;
  closeButtonClick: MouseEventHandler<HTMLButtonElement>;
  onSortChange: (value: BuyerSortKey) => void;
};

export default function SortingMenu({
  display,
  sortValue,
  closeButtonClick,
  onSortChange,
}: Props) {
  return (
    <div
      className={`${display} fixed bottom-0 left-0 z-[70] h-[304px] w-full bg-white px-4 py-6`}
      aria-label="Сортування оголошень"
    >
      <div className="flex items-center border-b-2 pb-[10px]">
        <h2 className="mr-auto text-2xl">Сортування</h2>
        <CloseButton closeButtonClick={closeButtonClick} />
      </div>
      <ul className="mt-6 rounded-default bg-neutral-50">
        {BUYER_SORT_OPTIONS.map(option => (
          <li key={option.value} className="p-[10px]">
            <button
              type="button"
              aria-pressed={sortValue === option.value}
              onClick={() => onSortChange(option.value)}
              className="w-full text-left"
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

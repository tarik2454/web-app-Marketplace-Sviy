'use client';

import Modal from '@/components/ui/Modal';
import {
  BUYER_SORT_OPTIONS,
  type TBuyerSortKey,
} from '@/constants/marketplace';

type TProps = {
  isOpen: boolean;
  sortValue: TBuyerSortKey;
  onClose: () => void;
  onSortChange: (value: TBuyerSortKey) => void;
};

export default function SortingMenu({
  isOpen,
  sortValue,
  onClose,
  onSortChange,
}: TProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy="catalogue-sort-title"
      stylesDialog="backdrop:bg-transparent backdrop:bg-[linear-gradient(transparent_80px,rgba(0,0,0,0.5)_80px)]"
      stylesWrapper="bottom-0 left-0 top-auto min-h-[304px] w-full max-w-none translate-x-0 translate-y-0 rounded-none bg-white px-4 py-6"
      stylesCloseButton="right-4 top-6 grid size-10 place-items-center"
    >
      <h2
        id="catalogue-sort-title"
        className="flex h-12 items-start border-b border-neutral-400 pr-12 text-2xl"
      >
        Сортування
      </h2>
      <ul className="mt-6 divide-y divide-slate-300 overflow-hidden rounded-default border border-slate-300 bg-neutral-50">
        {BUYER_SORT_OPTIONS.map((option) => (
          <li key={option.value}>
            <button
              type="button"
              aria-pressed={sortValue === option.value}
              onClick={() => onSortChange(option.value)}
              className="h-[46px] w-full px-2.5 text-left hover:bg-blue-200 aria-pressed:bg-blue-200 aria-pressed:text-blue-700"
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

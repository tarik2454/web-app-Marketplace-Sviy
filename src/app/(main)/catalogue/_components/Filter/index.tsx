'use client';

import { useState } from 'react';
import type { MouseEventHandler } from 'react';

import CloseButton from '@/components/ui/Buttons/CloseButton';
import Dropdown from '@/components/ui/Dropdown';
import { advertLocations } from '@/constants/districts';
import { EMPTY_CATALOGUE_FILTERS } from '@/constants/marketplace';
import type { TCatalogueFilters } from '@/types/marketplace';
import type { TSelectOption } from '@/types/select-option';

import FilterOptions from './FilterOptions';
import OptionsButtons from './OptionsButtons';
import PriceButtons from './PriceButtons';
import { parseCataloguePriceRange } from '../../_utils/catalogue-price';

type TProps = {
  display: string;
  closeButtonClick: MouseEventHandler<HTMLButtonElement>;
  filters: TCatalogueFilters;
  categoryOptions: TSelectOption[];
  onFiltersChange: (filters: TCatalogueFilters) => void;
};

export default function Filter({
  display,
  closeButtonClick,
  filters,
  categoryOptions,
  onFiltersChange,
}: TProps) {
  const [priceError, setPriceError] = useState('');

  const change = (patch: Partial<TCatalogueFilters>) =>
    onFiltersChange({ ...filters, ...patch });

  const applyPrice = (minPrice: string, maxPrice: string) => {
    const range = parseCataloguePriceRange(minPrice, maxPrice);
    if (!range) {
      setPriceError('Перевірте межі ціни.');
      return;
    }
    setPriceError('');
    change(range);
  };

  return (
    <aside
      className={`${display} fixed left-0 top-0 z-[60] h-dvh w-full overflow-auto bg-white px-4 py-6 md:left-auto md:right-0 md:w-[375px] xl:relative xl:z-0 xl:block xl:h-fit xl:w-[302px] xl:shrink-0 xl:overflow-visible xl:rounded-default xl:shadow-default`}
      aria-label="Фільтр оголошень"
    >
      <div className="mb-10 flex items-center border-b-2 text-2xl xl:hidden">
        <h2 className="mr-auto">Фільтр</h2>
        <CloseButton closeButtonClick={closeButtonClick} />
      </div>
      <h2 className="hidden text-2xl xl:block">Фільтр</h2>

      <FilterOptions
        filters={filters}
        categoryLabel={
          categoryOptions.find((option) => option.value === filters.category)
            ?.label
        }
        clearAll={() => {
          setPriceError('');
          onFiltersChange({ ...EMPTY_CATALOGUE_FILTERS });
        }}
        onChange={onFiltersChange}
      />

      <div className="mt-8 flex flex-col gap-8">
        <OptionsButtons
          availability={filters.availability}
          onChange={(availability) => change({ availability })}
        />
        <Dropdown
          options={categoryOptions}
          value={filters.category || null}
          placeholder="Усі категорії"
          id="filter-category"
          dropdownName="Категорія"
          onChange={(option) => change({ category: option?.value ?? '' })}
          menuClassName="min-w-[275px]"
        />
        <Dropdown
          options={advertLocations}
          value={filters.area || null}
          placeholder="Будь-який район"
          id="filter-area"
          dropdownName="Район"
          onChange={(option) => change({ area: option?.value ?? '' })}
          menuClassName="min-w-[275px]"
        />
        <div>
          <PriceButtons
            key={`${filters.minPrice}|${filters.maxPrice}`}
            initialMinPrice={filters.minPrice}
            initialMaxPrice={filters.maxPrice}
            onApply={applyPrice}
          />
          {priceError && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {priceError}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

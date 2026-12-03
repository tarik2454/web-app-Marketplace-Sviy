'use client';

import { useState } from 'react';
import type { MouseEventHandler } from 'react';

import CloseButton from '@/components/ui/Buttons/CloseButton';
import Dropdown from '@/components/ui/Dropdown';
import { advertLocations } from '@/constants/districts';
import FilterOptions from './FilterOptions';
import OptionsButtons from './OptionsButtons';
import PriceButtons from './PriceButtons';
import type { CatalogueFilters } from '@/types/marketplace';

type CategoryOption = { value: string; label: string };

type Props = {
  display: string;
  closeButtonClick: MouseEventHandler<HTMLButtonElement>;
  filters: CatalogueFilters;
  categoryOptions: CategoryOption[];
  onFiltersChange: (filters: CatalogueFilters) => void;
};

export default function Filter({
  display,
  closeButtonClick,
  filters,
  categoryOptions,
  onFiltersChange,
}: Props) {
  const [priceError, setPriceError] = useState('');

  const change = (patch: Partial<CatalogueFilters>) =>
    onFiltersChange({ ...filters, ...patch });

  const applyPrice = (minPrice: string, maxPrice: string) => {
    const min = minPrice === '' ? undefined : Number(minPrice);
    const max = maxPrice === '' ? undefined : Number(maxPrice);
    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0)) ||
      (min !== undefined && max !== undefined && min > max)
    ) {
      setPriceError('Перевірте межі ціни.');
      return;
    }
    setPriceError('');
    change({ minPrice, maxPrice });
  };

  return (
    <aside
      className={`${display} fixed left-0 top-0 z-[60] h-screen w-full overflow-auto bg-white px-4 py-6 md:left-auto md:right-0 md:w-fit xl:relative xl:block xl:h-fit xl:min-w-fit xl:overflow-visible xl:rounded-default xl:z-0`}
      aria-label="Фільтр оголошень"
    >
      <div className="mb-10 flex items-center border-b-2 text-2xl xl:hidden">
        <h2 className="mr-auto">Фільтр</h2>
        <CloseButton closeButtonClick={closeButtonClick} />
      </div>
      <h2 className="hidden text-2xl xl:block">Фільтр</h2>

      <FilterOptions
        filters={filters}
        categoryLabel={categoryOptions.find(option => option.value === filters.category)?.label}
        clearAll={() => {
          setPriceError('');
          onFiltersChange({
            category: '',
            area: '',
            availability: '',
            minPrice: '',
            maxPrice: '',
          });
        }}
        onChange={onFiltersChange}
      />

      <div className="mt-8 flex flex-col gap-7">
        <OptionsButtons
          availability={filters.availability}
          onChange={availability => change({ availability })}
        />
        <Dropdown
          options={categoryOptions}
          value={filters.category || null}
          placeholder="Усі категорії"
          id="filter-category"
          dropdownName="Категорія"
          onChange={option => change({ category: option?.value ?? '' })}
          menuClassName="min-w-[275px]"
        />
        <Dropdown
          options={advertLocations}
          value={filters.area || null}
          placeholder="Будь-який район"
          id="filter-area"
          dropdownName="Район"
          onChange={option => change({ area: option?.value ?? '' })}
          menuClassName="min-w-[275px]"
        />
        <div>
          <PriceButtons
            key={`${filters.minPrice}|${filters.maxPrice}`}
            initialMinPrice={filters.minPrice}
            initialMaxPrice={filters.maxPrice}
            onApply={applyPrice}
          />
          {priceError && <p role="alert" className="mt-2 text-sm text-red-700">{priceError}</p>}
        </div>
      </div>
    </aside>
  );
}

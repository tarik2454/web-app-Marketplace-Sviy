import { CloseIcon } from '@/assets/icons';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { PRODUCT_AVAILABILITY_OPTIONS } from '@/constants/marketplace';
import type { TCatalogueFilters } from '@/types/marketplace';

function FilterOptionButton({
  buttonText,
  onClick,
}: {
  buttonText: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-fit items-center gap-2 rounded-default border-2 px-5 py-[10px]"
    >
      <span>{buttonText}</span>
      <CloseIcon className="text-neutral-400" aria-hidden="true" />
    </button>
  );
}

type TProps = {
  filters: TCatalogueFilters;
  categoryLabel?: string;
  clearAll: () => void;
  onChange: (filters: TCatalogueFilters) => void;
};

export default function FilterOptions({
  filters,
  categoryLabel,
  clearAll,
  onChange,
}: TProps) {
  const hasFilters = Object.values(filters).some(Boolean);
  if (!hasFilters) return null;

  return (
    <div className="mt-10 flex flex-col gap-4">
      <OrangeButton onClick={clearAll} cssSettings="w-fit">
        Скинути все
      </OrangeButton>
      {filters.category && (
        <FilterOptionButton
          onClick={() => onChange({ ...filters, category: '' })}
          buttonText={categoryLabel ?? `Категорія ${filters.category}`}
        />
      )}
      {filters.area && (
        <FilterOptionButton
          onClick={() => onChange({ ...filters, area: '' })}
          buttonText={filters.area}
        />
      )}
      {filters.availability && (
        <FilterOptionButton
          onClick={() => onChange({ ...filters, availability: '' })}
          buttonText={
            PRODUCT_AVAILABILITY_OPTIONS.find(
              (option) => option.value === filters.availability
            )?.label ?? PRODUCT_AVAILABILITY_OPTIONS[1].label
          }
        />
      )}
      {(filters.minPrice || filters.maxPrice) && (
        <FilterOptionButton
          onClick={() => onChange({ ...filters, minPrice: '', maxPrice: '' })}
          buttonText={`Ціна: ${filters.minPrice || '0'} — ${filters.maxPrice || '∞'}`}
        />
      )}
    </div>
  );
}

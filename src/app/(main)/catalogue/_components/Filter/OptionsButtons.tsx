import { PRODUCT_AVAILABILITY_OPTIONS } from '@/constants/marketplace';
import type { TCatalogueFilters } from '@/types/marketplace';

type TProps = {
  availability: TCatalogueFilters['availability'];
  onChange: (availability: TCatalogueFilters['availability']) => void;
};

export default function OptionsButtons({ availability, onChange }: TProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {PRODUCT_AVAILABILITY_OPTIONS.map((option) => {
        const selected = availability === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? '' : option.value)}
            className={`rounded-default border-2 px-7 py-3 ${
              selected ? 'border-blue-700 bg-blue-50' : 'border-gray-300'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

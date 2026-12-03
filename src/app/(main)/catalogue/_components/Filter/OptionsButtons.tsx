import type { CatalogueFilters } from '@/types/marketplace';

type Props = {
  availability: CatalogueFilters['availability'];
  onChange: (availability: CatalogueFilters['availability']) => void;
};

const options = [
  { value: 'available', label: 'В наявності' },
  { value: 'order', label: 'Під замовлення' },
] as const;

export default function OptionsButtons({ availability, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {options.map(option => {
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

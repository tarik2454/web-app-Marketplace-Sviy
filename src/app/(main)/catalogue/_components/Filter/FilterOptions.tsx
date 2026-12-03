import type { CatalogueFilters } from '@/types/marketplace';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FilterOptionButton from './FilterOptionButton';

type Props = {
  filters: CatalogueFilters;
  categoryLabel?: string;
  clearAll: () => void;
  onChange: (filters: CatalogueFilters) => void;
};

export default function FilterOptions({
  filters,
  categoryLabel,
  clearAll,
  onChange,
}: Props) {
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
          buttonText={filters.availability === 'available' ? 'В наявності' : 'Під замовлення'}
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

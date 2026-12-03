import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CatalogCategory } from '@/types/catalogue';
import { flattenCategories } from '@/queries/category-options';
import { districts } from '@/constants/districts';
import Container from '@/components/common/Container';
import { FilterIcon, SearchIcon } from '@/assets/icons';

export default function SearchProducts({ toggleSearchVisibility, categories }: {
  toggleSearchVisibility: () => void;
  categories: CatalogCategory[];
}) {
  const router = useRouter();
  const [showFilters, setShowFilters] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  return (
    <div className="absolute inset-x-0 top-[var(--header-height)] z-20 max-h-[calc(100dvh-var(--header-height))] overflow-auto rounded-b-default bg-neutral-50">
      <Container>
        <form role="search" className="my-6 flex flex-col gap-3 md:flex-row md:items-center md:rounded-default md:border md:border-blue-700 md:px-4"
          onSubmit={event => {
            event.preventDefault();
            const params = new URLSearchParams();
            if (area) params.set('area', area);
            if (category) params.set('category', category);
            if (query.trim()) params.set('q', query.trim());
            toggleSearchVisibility();
            router.push('/catalogue' + (params.size ? '?' + params : ''));
          }}>
          <div className="flex h-[50px] items-center gap-2 rounded-default border border-blue-700 px-3 md:order-2 md:flex-1 md:border-0">
            <button type="submit" className="text-blue-700" aria-label="Шукати"><SearchIcon width={24} height={24} /></button>
            <input type="search" aria-label="Пошук оголошень" placeholder="Я шукаю"
              className="min-w-0 flex-1 bg-transparent placeholder:text-neutral-800"
              value={query} onChange={event => setQuery(event.target.value)} />
            <button type="button" className="text-blue-700 md:hidden" aria-label="Фільтри пошуку"
              aria-expanded={showFilters} aria-controls="search-filters" onClick={() => setShowFilters(!showFilters)}>
              <FilterIcon width={24} height={24} />
            </button>
          </div>
          <div id="search-filters" className={`${showFilters ? 'grid' : 'hidden'} grid-cols-2 gap-3 md:grid md:max-w-[55%]`}>
            <select aria-label="Район" value={area} onChange={event => setArea(event.target.value)} className="min-w-0 max-w-full rounded-lg bg-transparent py-2">
              <option value="">Всі райони</option>
              {districts.map(district => <option key={district}>{district}</option>)}
            </select>
            <select aria-label="Категорія" value={category} onChange={event => setCategory(event.target.value)} className="min-w-0 max-w-full rounded-lg bg-transparent py-2">
              <option value="">Всі категорії</option>
              {flattenCategories(categories).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </div>
        </form>
      </Container>
    </div>
  );
}

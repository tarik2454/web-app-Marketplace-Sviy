import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CatalogCategory } from '@/types/catalogue';
import { flattenCategories } from '@/queries/category-options';
import { districts } from '@/constants/districts';
import Container from '@/components/common/Container';
import {
  CatalogIcon,
  ChevronDownIcon,
  FilterIcon,
  MapPinIcon,
  SearchIcon,
} from '@/assets/icons';

export default function SearchProducts({
  toggleSearchVisibility,
  categories,
}: {
  toggleSearchVisibility: () => void;
  categories: CatalogCategory[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const selectClass =
    'min-w-0 flex-1 appearance-none bg-transparent px-2 py-1 text-neutral-800 md:min-h-[38px]';

  return (
    <div className="w-full rounded-b-default bg-neutral-50 absolute z-20 left-0 top-[80px] md:top-[113px]">
      <Container>
        <form
          role="search"
          className="py-6"
          onSubmit={event => {
            event.preventDefault();
            const params = new URLSearchParams();
            if (area) params.set('area', area);
            if (category) params.set('category', category);
            if (query.trim()) params.set('q', query.trim());
            toggleSearchVisibility();
            router.push('/catalogue' + (params.size ? '?' + params : ''));
          }}
        >
          <div className="flex flex-col gap-2 xl:flex-row xl:gap-0 xl:rounded-default xl:border-2 xl:border-blue-700">
            <div
              className={`${filtersOpen ? 'flex' : 'hidden'} order-2 min-w-0 flex-col rounded-default border-2 border-blue-700 md:order-none md:flex md:flex-row xl:w-[36rem] xl:shrink-0 xl:rounded-none xl:border-0`}
            >
              <label className="flex min-w-0 flex-1 items-center px-2 py-2 text-blue-700 md:border-r-2 md:border-blue-700 xl:w-72">
                <MapPinIcon />
                <select
                  aria-label="Район"
                  value={area}
                  onChange={event => setArea(event.target.value)}
                  className={selectClass}
                >
                  <option value="">Район</option>
                  {districts.map(district => (
                    <option key={district}>{district}</option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none size-5 text-neutral-800" />
              </label>
              <label className="flex min-w-0 flex-1 items-center px-2 py-2 text-blue-700 xl:w-72 xl:border-r-2 xl:border-blue-700">
                <CatalogIcon />
                <select
                  aria-label="Категорія"
                  value={category}
                  onChange={event => setCategory(event.target.value)}
                  className={selectClass}
                >
                  <option value="">Всі категорії</option>
                  {flattenCategories(categories).map(item => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none size-5 text-neutral-800" />
              </label>
            </div>
            <div className="flex min-w-0 grow items-center rounded-default border-2 border-blue-700 px-3 py-2 md:py-3 xl:border-0 xl:py-2">
              <button
                type="submit"
                className="shrink-0 text-blue-700"
                aria-label="Шукати"
              >
                <SearchIcon />
              </button>
              <input
                type="search"
                aria-label="Пошук оголошень"
                placeholder="Пошук оголошень"
                className="min-w-0 grow bg-transparent px-2 text-neutral-800 placeholder-neutral-800"
                value={query}
                onChange={event => setQuery(event.target.value)}
              />
              <button
                type="button"
                className="text-blue-700 md:hidden"
                aria-label="Фільтри пошуку"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen(open => !open)}
              >
                <FilterIcon />
              </button>
            </div>
          </div>
        </form>
      </Container>
    </div>
  );
}

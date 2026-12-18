import { useState } from 'react';

import { useRouter } from 'next/navigation';

import {
  CatalogIcon,
  ChevronDownIcon,
  FilterIcon,
  MapPinIcon,
  SearchIcon,
} from '@/assets/icons';
import Container from '@/components/common/Container';
import { districts } from '@/constants/districts';
import { ROUTES } from '@/constants/routes';
import { flattenCategories } from '@/server/categories';
import type { TCatalogCategory } from '@/types/catalogue';

export default function SearchProducts({
  toggleSearchVisibility,
  categories,
}: {
  toggleSearchVisibility: () => void;
  categories: TCatalogCategory[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const selectClass =
    'min-w-0 flex-1 appearance-none bg-transparent px-2 py-1 text-neutral-800';

  return (
    <div className="absolute left-0 top-[var(--header-height)] z-20 w-full rounded-b-default bg-neutral-50">
      <Container>
        <form
          role="search"
          className="py-6"
          onSubmit={(event) => {
            event.preventDefault();
            const params = new URLSearchParams();
            if (area) params.set('area', area);
            if (category) params.set('category', category);
            if (query.trim()) params.set('q', query.trim());
            toggleSearchVisibility();
            router.push(ROUTES.CATALOGUE + (params.size ? '?' + params : ''));
          }}
        >
          <div className="flex flex-col gap-3 xl:h-[50px] xl:flex-row xl:gap-0 xl:rounded-default xl:border xl:border-blue-700">
            <div
              className={`${filtersOpen ? 'flex' : 'hidden'} order-2 min-w-0 flex-col rounded-default border border-blue-700 md:order-none md:flex md:h-[50px] md:flex-row xl:h-auto xl:w-[624px] xl:shrink-0 xl:rounded-none xl:border-0`}
            >
              <label className="flex min-w-0 flex-1 items-center border-blue-700 px-3 py-2 text-blue-700 md:border-r">
                <MapPinIcon />
                <select
                  aria-label="Район"
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                  className={selectClass}
                >
                  <option value="">Район</option>
                  {districts.map((district) => (
                    <option key={district}>{district}</option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none size-5 text-neutral-800" />
              </label>
              <label className="flex min-w-0 flex-1 items-center px-3 py-2 text-blue-700 xl:border-r xl:border-blue-700">
                <CatalogIcon />
                <select
                  aria-label="Категорія"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className={selectClass}
                >
                  <option value="">Всі категорії</option>
                  {flattenCategories(categories).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none size-5 text-neutral-800" />
              </label>
            </div>
            <div className="flex h-[50px] min-w-0 grow items-center rounded-default border border-blue-700 px-3 xl:h-auto xl:border-0">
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
                onChange={(event) => setQuery(event.target.value)}
              />
              <button
                type="button"
                className="text-blue-700 md:hidden"
                aria-label="Фільтри пошуку"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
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

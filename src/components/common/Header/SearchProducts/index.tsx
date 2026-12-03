import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CatalogCategory } from '@/types/catalogue';
import { flattenCategories } from '@/queries/category-options';
import { districts } from '@/constants/districts';
import Container from '@/components/common/Container';
import { SearchIcon } from '@/assets/icons';

export default function SearchProducts({ toggleSearchVisibility, categories }: {
  toggleSearchVisibility: () => void;
  categories: CatalogCategory[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  return (
    <div className="w-full rounded-b-default bg-neutral-50 absolute z-20 left-0 top-[80px] md:top-[113px]">
      <Container>
        <form role="search" className="my-6 flex flex-wrap items-center gap-3 border-2 border-blue-700 rounded-default bg-white px-4 py-2"
          onSubmit={event => {
            event.preventDefault();
            const params = new URLSearchParams();
            if (area) params.set('area', area);
            if (category) params.set('category', category);
            if (query.trim()) params.set('q', query.trim());
            toggleSearchVisibility();
            router.push('/catalogue' + (params.size ? '?' + params : ''));
          }}>
          <select aria-label="Район" value={area} onChange={event => setArea(event.target.value)} className="max-w-full">
            <option value="">Всі райони</option>
            {districts.map(district => <option key={district}>{district}</option>)}
          </select>
          <select aria-label="Категорія" value={category} onChange={event => setCategory(event.target.value)} className="max-w-full">
            <option value="">Всі категорії</option>
            {flattenCategories(categories).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <input type="search" aria-label="Пошук оголошень" placeholder="Пошук оголошень" className="min-w-0 flex-1 p-2"
            value={query} onChange={event => setQuery(event.target.value)} />
          <button type="submit" className="text-blue-700" aria-label="Шукати"><SearchIcon /></button>
        </form>
      </Container>
    </div>
  );
}

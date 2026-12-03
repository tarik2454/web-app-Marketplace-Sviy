'use client';

import type { MouseEventHandler } from 'react';
import Link from 'next/link';
import CatalogItem from './CatalogItem';
import Container from '@/components/common/Container';
import CloseButton from '@/components/ui/Buttons/CloseButton';
import type { CatalogCategory } from '@/types/catalogue';

type CatalogProps = {
  displayCategories: string;
  onNavigate: () => void;
  closeCatalogClick?: MouseEventHandler<HTMLButtonElement>;
  closeButtonClick?: MouseEventHandler<HTMLButtonElement>;
  catalogData: CatalogCategory[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
};

export default function Catalog({
  displayCategories,
  onNavigate,
  closeCatalogClick,
  closeButtonClick,
  catalogData,
  isLoading = false,
  error,
  onRetry,
}: CatalogProps) {
  const stylesCatalog = 'absolute inset-x-0 top-0 z-20 mx-auto h-full overflow-y-auto bg-neutral-50 shadow-default md:top-[var(--header-height)] md:h-[584px] md:max-h-[calc(100dvh-var(--header-height))] md:w-[calc(100%-64px)] md:max-w-[1280px] md:rounded-b-default xl:w-[calc(100%-160px)]';

  return (
    <div className={`${displayCategories} ${stylesCatalog}`}>
      <div className="border-b py-5 md:hidden">
        <Container>
          <div className="flex items-center justify-between">
            <p className="text-xl">Категорії товарів</p>
            <CloseButton
              closeButtonClick={closeButtonClick}
              closeCatalogClick={closeCatalogClick}
            />
          </div>
        </Container>
      </div>

      <nav className="py-5 md:px-10 md:py-4">
        <Link className="block px-4 py-2 text-blue-700" href="/catalogue" onClick={onNavigate}>Увесь каталог</Link>
        {isLoading && (
          <p className="px-4 py-2 text-gray-600" role="status">
            Завантажуємо категорії…
          </p>
        )}
        {error && (
          <div className="flex flex-wrap items-center gap-3 px-4 py-2" role="alert">
            <p className="text-red-700">{error}</p>
            {onRetry && (
              <button
                type="button"
                className="text-blue-800 underline"
                onClick={onRetry}
              >
                Спробувати ще раз
              </button>
            )}
          </div>
        )}
        {!isLoading && !error && catalogData.length === 0 && (
          <p className="px-4 py-2 text-gray-600" role="status">
            Категорій поки немає.
          </p>
        )}
        <ul className="relative md:w-1/3">
          {catalogData.map(category => <CatalogItem category={category} key={category.id} onNavigate={onNavigate} />)}
        </ul>
      </nav>
    </div>
  );
}

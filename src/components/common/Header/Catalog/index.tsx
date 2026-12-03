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
  const stylesCatalog = `w-full md:w-[704px] xl:w-[1280px] h-full md:h-[80vh] my-0 mx-auto bg-neutral-50 md:rounded-br-default md:rounded-bl-default shadow-[2px_2px_12px_0_rgba(186,186,186,0.40)] absolute top-0 md:top-[113px] left-[50%] z-20 -translate-x-2/4`;

  return (
    <div className={`${displayCategories} ${stylesCatalog}`}>
      <div className="h-full md:h-[80vh] overflow-y-auto">
        <div className="xl:hidden py-5 border-b-2">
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

        <nav className="max-w-[375px] my-0 mx-auto md:mx-0 py-5 md:w-full md:px-8 md:py-4">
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
          <ul>
            {catalogData.map(category => <CatalogItem category={category} key={category.id} onNavigate={onNavigate} />)}
          </ul>
        </nav>
      </div>
    </div>
  );
}

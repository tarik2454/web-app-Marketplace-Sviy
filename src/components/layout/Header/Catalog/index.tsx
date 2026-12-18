'use client';

import { useState, type MouseEventHandler } from 'react';

import Link from 'next/link';

import { ChevronLeftIcon } from '@/assets/icons';
import Container from '@/components/common/Container';
import CloseButton from '@/components/ui/Buttons/CloseButton';
import Skeleton from '@/components/ui/Skeleton';
import { getCatalogueCategoryPath, ROUTES } from '@/constants/routes';
import useScreenSize from '@/hooks/useMediaQuery';
import type { TCatalogCategory } from '@/types/catalogue';

import CatalogItem from './CatalogItem';

type TCatalogProps = {
  displayCategories: string;
  onNavigate: () => void;
  closeCatalogClick?: MouseEventHandler<HTMLButtonElement>;
  closeButtonClick?: MouseEventHandler<HTMLButtonElement>;
  catalogData: TCatalogCategory[];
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
}: TCatalogProps) {
  const { isOnMobile, isOnTablet } = useScreenSize();
  const [path, setPath] = useState<TCatalogCategory[]>([]);
  const columns = [
    catalogData,
    ...path.map((category) => category.sub_categories),
  ];
  const last = columns.length - 1;
  let first = 0;
  if (isOnMobile) first = last;
  else if (isOnTablet) first = Math.max(0, last - 1);

  function select(category: TCatalogCategory, level: number) {
    if (path[level]?.id === category.id) return;
    if (category.sub_categories.length)
      setPath([...path.slice(0, level), category]);
    else if (path[level]) setPath(path.slice(0, level));
  }

  const stylesCatalog = `w-full md:w-[704px] xl:w-[1280px] h-full md:h-[80vh] my-0 mx-auto bg-neutral-50 md:rounded-br-default md:rounded-bl-default shadow-default absolute top-0 md:top-[var(--header-height)] left-1/2 z-20 -translate-x-1/2`;

  return (
    <div className={`${displayCategories} ${stylesCatalog}`}>
      <div className="h-full overflow-y-auto md:h-[80vh]">
        <div className="border-b-2 py-5 xl:hidden">
          <Container>
            <div className="flex items-center justify-between">
              <button
                type="button"
                className="flex items-center gap-3 text-xl leading-8"
                onClick={(event) => {
                  if (path.length) setPath(path.slice(0, -1));
                  else closeCatalogClick?.(event);
                }}
              >
                <ChevronLeftIcon />
                {path.at(-1)?.name ?? 'Категорії товарів'}
              </button>
              <CloseButton
                closeButtonClick={closeButtonClick}
                closeCatalogClick={closeCatalogClick}
              />
            </div>
          </Container>
        </div>

        <nav
          aria-label="Каталог товарів"
          className="mx-auto max-w-[375px] py-5 md:mx-0 md:max-w-none md:px-8 md:py-4"
        >
          {isLoading && (
            <div className="max-w-[302px] space-y-3 px-4 py-2" role="status">
              <span className="sr-only">Завантажуємо категорії…</span>
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-8 w-full rounded-default" />
              ))}
            </div>
          )}
          {error && (
            <div
              className="flex flex-wrap items-center gap-3 px-4 py-2"
              role="alert"
            >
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
          <div
            className="grid items-start gap-2 md:grid-cols-[repeat(2,302px)] xl:grid-cols-[repeat(auto-fit,302px)]"
            onPointerLeave={(event) => {
              if (!isOnMobile && event.pointerType === 'mouse') setPath([]);
            }}
          >
            {columns.map((items, level) => {
              if (level < first) return null;
              const parent = path[level - 1];
              // On tablet the third level replaces the first column and the middle level stays in place.
              let tabletColumn = '';
              if (isOnTablet)
                tabletColumn =
                  level % 2 === 1 ? 'md:col-start-2' : 'md:col-start-1';
              return (
                <div
                  key={parent?.id ?? 'root'}
                  className={tabletColumn + ' md:row-start-1 xl:row-auto'}
                >
                  <ul aria-label={parent?.name ?? 'Категорії товарів'}>
                    {items.map((category) => (
                      <CatalogItem
                        key={category.id}
                        category={category}
                        active={path[level]?.id === category.id}
                        mobile={isOnMobile}
                        select={() => select(category, level)}
                        onNavigate={onNavigate}
                      />
                    ))}
                  </ul>
                  {(!parent || isOnMobile) && (
                    <Link
                      href={
                        parent
                          ? getCatalogueCategoryPath(parent.id)
                          : ROUTES.CATALOGUE
                      }
                      onClick={onNavigate}
                      className="block px-4 py-2 text-blue-700 md:px-5"
                    >
                      {parent ? 'Усі товари: ' + parent.name : 'Увесь каталог'}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

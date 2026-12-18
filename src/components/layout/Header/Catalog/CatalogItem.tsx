import Link from 'next/link';

import { ChevronRightIcon } from '@/assets/icons';
import { getCatalogueCategoryPath } from '@/constants/routes';
import type { TCatalogCategory } from '@/types/catalogue';

type TCatalogItemProps = {
  category: TCatalogCategory;
  active: boolean;
  mobile: boolean;
  select: () => void;
  onNavigate: () => void;
};

export default function CatalogItem({
  category,
  active,
  mobile,
  select,
  onNavigate,
}: TCatalogItemProps) {
  const hasChildren = category.sub_categories.length > 0;
  const showMobileCategoryButton = mobile && hasChildren;
  const href = getCatalogueCategoryPath(category.id);
  const label =
    'flex min-w-0 flex-1 items-center px-4 py-2.5 text-left md:pl-5';
  const arrow = (
    <ChevronRightIcon className="shrink-0 text-[#333] [&_path]:stroke-1" />
  );

  return (
    <li
      data-active={active}
      className="flex items-stretch bg-neutral-50 text-black focus-within:bg-blue-200 hover:bg-blue-200 data-[active=true]:bg-blue-200 md:bg-white"
      onPointerEnter={(event) => {
        if (!mobile && event.pointerType === 'mouse') select();
      }}
    >
      {showMobileCategoryButton && (
        <button
          type="button"
          className={label + ' justify-between gap-2'}
          onClick={select}
        >
          {category.name}
          {arrow}
        </button>
      )}
      {!showMobileCategoryButton && (
        <>
          <Link
            href={href}
            onClick={onNavigate}
            className={label + (hasChildren ? ' pr-0' : '')}
          >
            {category.name}
          </Link>
          {hasChildren && (
            <button
              type="button"
              aria-expanded={active}
              aria-label={'Підкатегорії: ' + category.name}
              className="flex items-center pr-4 md:pr-5"
              onClick={select}
            >
              {arrow}
            </button>
          )}
        </>
      )}
    </li>
  );
}

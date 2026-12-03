'use client';

import { CatalogIcon, CloseIcon } from '@/assets/icons';
import { MouseEventHandler } from 'react';

export default function CatalogButton({
  catalogueClick,
  isClicked,
}: {
  catalogueClick?: MouseEventHandler<HTMLButtonElement>;
  isClicked: boolean;
}) {
  const Icon = isClicked ? CloseIcon : CatalogIcon;

  return (
    <button
      aria-expanded={isClicked}
      onClick={catalogueClick}
      className={`hidden h-[50px] items-center gap-2 pl-8 pr-5 xl:pl-5 xl:pr-8 md:flex border border-blue-700 text-blue-700 rounded-default transition-all ${
        (isClicked && 'text-neutral-50 bg-blue-700') || null
      } `}
    >
      <Icon />

      <p>Каталог</p>
    </button>
  );
}

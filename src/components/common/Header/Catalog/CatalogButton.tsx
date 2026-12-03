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
      className={`hidden md:flex gap-2 py-3 pl-5 pr-8 border-2 border-blue-700 text-blue-700 rounded-default transition-all ${
        (isClicked && 'text-neutral-50 bg-blue-700') || null
      } `}
    >
      <Icon />

      <p>Каталог</p>
    </button>
  );
}

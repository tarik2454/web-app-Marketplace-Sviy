'use client';

import { MouseEventHandler } from 'react';

import { CatalogIcon, CloseIcon } from '@/assets/icons';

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
      className={`hidden items-center gap-2 justify-self-start rounded-default border border-blue-700 py-[11px] pl-8 pr-5 transition-colors md:flex ${
        isClicked ? 'bg-blue-700 text-neutral-50' : 'text-blue-700'
      }`}
    >
      <Icon />

      <p>Каталог</p>
    </button>
  );
}

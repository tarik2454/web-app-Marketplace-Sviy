import { MouseEventHandler } from 'react';

import { CatalogIcon } from '@/assets/icons';

export default function CatalogueButton({
  catalogueClick,
}: {
  catalogueClick?: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <button
      onClick={catalogueClick}
      className="flex min-h-11 w-full items-center gap-4 bg-white px-4"
    >
      <CatalogIcon />
      <p>Каталог</p>
    </button>
  );
}

import { CatalogIcon } from '@/assets/icons';
import { MouseEventHandler } from 'react';

export default function CatalogueButton({
  catalogueClick,
}: {
  catalogueClick?: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <button onClick={catalogueClick} className="flex w-full gap-4 md:gap-2">
      <CatalogIcon />
      <p>Каталог</p>
    </button>
  );
}
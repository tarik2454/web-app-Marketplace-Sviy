import { twMerge } from 'tailwind-merge';

import { HeartIcon } from '@/assets/icons';
import type { TProduct } from '@/types/marketplace';

export default function ButtonAddFavorite({
  stylesWrapper,
  product,
  isFavorite,
  onClick,
}: {
  stylesWrapper?: string;
  product: TProduct;
  isFavorite: boolean;
  onClick: () => void;
}) {
  const dynamicStyles = {
    boxShadow: '2px 2px 12px 0 rgba(186, 186, 186, 0.12)',
  };

  return (
    <button
      type="button"
      aria-label={
        isFavorite
          ? `Видалити ${product.name} з обраного`
          : `Додати ${product.name} в обране`
      }
      aria-pressed={isFavorite}
      onClick={onClick}
      className={twMerge(
        `shrink-0 rounded-circle bg-white p-2 text-blue-900`,
        stylesWrapper
      )}
      style={dynamicStyles}
    >
      <HeartIcon
        className={`text-orange-500 ${isFavorite ? 'fill-current' : 'fill-none'}`}
      />
    </button>
  );
}

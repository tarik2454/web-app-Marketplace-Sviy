import Image from 'next/image';

import type { TProduct } from '@/types/marketplace';

const IMAGE_LAYOUTS = {
  thumbnail: {
    className: 'h-full w-full',
    sizes: '(min-width: 1280px) 84px, 64px',
  },
  detail: {
    className: 'aspect-square w-full max-w-[520px]',
    sizes: '(max-width: 552px) calc(100vw - 32px), 520px',
  },
  card: {
    className: 'h-[216px] w-full',
    sizes: '(max-width: 375px) calc(100vw - 32px), 343px',
  },
};

export default function ProductImage({
  product,
  detail = false,
  src,
  thumbnail = false,
  className,
}: {
  product: TProduct;
  detail?: boolean;
  src?: string;
  thumbnail?: boolean;
  className?: string;
}) {
  const image = src ?? product.imageUrls[0];
  let layout = IMAGE_LAYOUTS.card;
  if (thumbnail) {
    layout = IMAGE_LAYOUTS.thumbnail;
  } else if (detail) {
    layout = IMAGE_LAYOUTS.detail;
  }
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-t-default bg-neutral-100 ${layout.className} ${className ?? ''}`}
    >
      {image && (
        <Image
          src={image}
          alt={product.name}
          fill
          className="object-cover"
          sizes={layout.sizes}
        />
      )}
      {!image && (
        <span className="text-sm text-neutral-500">Фото товару не надано</span>
      )}
    </div>
  );
}

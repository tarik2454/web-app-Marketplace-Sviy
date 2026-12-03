import Image from 'next/image';
import type { Product } from '@/types/marketplace';

export default function ProductImage({
  product,
  detail = false,
  src,
  thumbnail = false,
  className,
}: {
  product: Product;
  detail?: boolean;
  src?: string;
  thumbnail?: boolean;
  className?: string;
}) {
  const image = src ?? product.imageUrls[0];
  const size = thumbnail
    ? 'h-full w-full'
    : detail
      ? 'aspect-square w-full max-w-[520px] xl:h-[505px] xl:aspect-auto'
      : 'h-[216px] w-full';
  const imageSizes = thumbnail
    ? '(min-width: 1280px) 84px, 64px'
    : detail
      ? '(max-width: 552px) calc(100vw - 32px), 520px'
      : '(max-width: 375px) calc(100vw - 32px), 343px';
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-t-default bg-neutral-100 ${size} ${className ?? ''}`}
    >
      {image ? (
        <Image
          src={image}
          alt={product.name}
          fill
          className="object-cover"
          sizes={imageSizes}
        />
      ) : (
        <span className="text-sm text-neutral-500">Фото товару не надано</span>
      )}
    </div>
  );
}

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
      ? 'h-[333px] w-full max-w-[520px] md:h-[326px] xl:h-[505px]'
      : 'h-[216px] w-full';
  const imageSizes = thumbnail
    ? '(min-width: 1440px) 84px, 64px'
    : detail
      ? '(max-width: 767px) calc(100vw - 32px), (max-width: 1439px) 344px, 520px'
      : '(max-width: 375px) calc(100vw - 32px), (max-width: 1439px) 344px, 302px';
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

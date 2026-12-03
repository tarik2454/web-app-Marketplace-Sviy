'use client';

import { useState } from 'react';

import ProductImage from '@/components/common/ProductImage';
import type { Product } from '@/types/marketplace';

export default function SliderInfo({ product }: { product: Product }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const imageUrls = product.imageUrls;

  return (
    <div
      className="flex min-w-0 flex-col md:w-full xl:flex-row xl:gap-6"
      data-testid="product-gallery"
    >
      <ProductImage
        product={product}
        detail
        src={imageUrls[selectedImage]}
        className="order-1 xl:order-2"
      />
      {imageUrls.length > 1 && (
        <div className="order-2 mt-3 flex gap-3 overflow-x-auto pb-2 xl:order-1 xl:mt-0 xl:h-full xl:w-[84px] xl:shrink-0 xl:flex-col xl:justify-between xl:gap-0 xl:overflow-x-hidden xl:overflow-y-auto xl:pb-0">
          {imageUrls.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              aria-label={`Фото ${index + 1} для ${product.name}`}
              aria-pressed={selectedImage === index}
              onClick={() => setSelectedImage(index)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded border xl:h-[90px] xl:w-[84px] ${
                selectedImage === index ? 'border-blue-700' : 'border-gray-300'
              }`}
            >
              <ProductImage product={product} detail thumbnail src={image} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';

import ProductImage from '@/components/common/ProductImage';
import type { Product } from '@/types/marketplace';

export default function SliderInfo({ product }: { product: Product }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const imageUrls = product.imageUrls;

  return (
    <div className="min-w-0 md:w-1/2 xl:max-w-[520px]" data-testid="product-gallery">
      <ProductImage product={product} detail src={imageUrls[selectedImage]} />
      {imageUrls.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
          {imageUrls.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              aria-label={`Фото ${index + 1} для ${product.name}`}
              aria-pressed={selectedImage === index}
              onClick={() => setSelectedImage(index)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded border ${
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

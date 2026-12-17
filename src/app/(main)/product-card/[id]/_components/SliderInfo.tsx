'use client';

import { useRef, useState } from 'react';

import { Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import { CurvedArrowLeftIcon, CurvedArrowRightIcon } from '@/assets/icons';
import ProductImage from '@/components/common/ProductImage';
import { useBuyer } from '@/providers/BuyerProvider';
import type { TProduct } from '@/types/marketplace';

import ButtonAddFavorite from './ProductDetails/ButtonAddFavorite';

import type { Swiper as SwiperInstance } from 'swiper';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const TABLET_THUMBNAIL_COUNT = 4;
const DESKTOP_THUMBNAIL_COUNT = 5;
const THUMBNAIL_SIZE = 'h-16 w-16 shrink-0 xl:h-auto xl:w-[84px]';

export default function SliderInfo({ product }: { product: TProduct }) {
  const galleryRef = useRef<SwiperInstance | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const { favoriteIds, toggleFavorite } = useBuyer();
  const isFavorite = favoriteIds.includes(product.id);
  const imageUrls = product.imageUrls;
  const galleryImages = imageUrls.length ? imageUrls : [undefined];
  const placeholderCount = Math.max(
    0,
    DESKTOP_THUMBNAIL_COUNT - imageUrls.length
  );
  const tabletPlaceholderCount = Math.max(
    0,
    TABLET_THUMBNAIL_COUNT - imageUrls.length
  );
  const hasMultipleImages = imageUrls.length > 1;

  return (
    <div
      className="flex max-w-full flex-col gap-3 md:shrink-0 xl:w-[628px] xl:flex-row-reverse xl:justify-start xl:gap-6 xl:self-start"
      data-testid="product-gallery"
    >
      <div className="relative flex min-w-0 flex-col">
        <ButtonAddFavorite
          product={product}
          isFavorite={isFavorite}
          onClick={() => toggleFavorite(product)}
          stylesWrapper="absolute right-4 top-4 z-20 xl:hidden"
        />

        <Swiper
          modules={[Navigation, Pagination]}
          navigation={{ nextEl: '.mySwiper2-next', prevEl: '.mySwiper2-prev' }}
          pagination={hasMultipleImages && { clickable: true }}
          spaceBetween={10}
          onSwiper={(swiper) => {
            galleryRef.current = swiper;
          }}
          onSlideChange={(swiper) => setSelectedImage(swiper.realIndex)}
          className="mySwiper2 max-w-full"
        >
          {galleryImages.map((image, index) => (
            <SwiperSlide key={`${image ?? 'empty'}-${index}`}>
              <ProductImage
                product={product}
                detail
                src={image}
                className="!aspect-auto !h-full !max-w-none !rounded-[20px]"
              />
            </SwiperSlide>
          ))}

          {hasMultipleImages && (
            <div className="absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 gap-[399px] xl:flex">
              <button
                type="button"
                className="mySwiper2-prev rounded-full border border-neutral-400 p-[10px] transition-colors hover:border-transparent hover:bg-blue-200 active:border-transparent active:bg-blue-700 active:text-white"
                aria-label="Попереднє фото"
              >
                <CurvedArrowLeftIcon className="h-6 w-6" />
              </button>
              <button
                type="button"
                className="mySwiper2-next rounded-full border border-neutral-400 p-[10px] transition-colors hover:border-transparent hover:bg-blue-200 active:border-transparent active:bg-blue-700 active:text-white"
                aria-label="Наступне фото"
              >
                <CurvedArrowRightIcon className="h-6 w-6" />
              </button>
            </div>
          )}
        </Swiper>
      </div>

      <ul
        aria-label="Мініатюри товару"
        className="hidden max-w-full shrink-0 gap-2 overflow-x-auto md:flex xl:grid xl:auto-rows-fr xl:grid-cols-1 xl:gap-[13.75px] xl:overflow-visible"
      >
        {imageUrls.map((image, index) => (
          <li key={image} className={THUMBNAIL_SIZE}>
            <button
              type="button"
              aria-label={`Показати фото ${index + 1} для ${product.name}`}
              aria-pressed={selectedImage === index}
              onClick={() => galleryRef.current?.slideTo(index)}
              className="h-full w-full overflow-hidden rounded-xl border-2 border-transparent opacity-70 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700 aria-pressed:border-blue-700 aria-pressed:opacity-100"
            >
              <ProductImage product={product} thumbnail src={image} />
            </button>
          </li>
        ))}
        {Array.from({ length: placeholderCount }, (_, index) => (
          <li
            key={`placeholder-${index}`}
            aria-hidden="true"
            data-testid="product-gallery-placeholder"
            className={`${THUMBNAIL_SIZE} flex items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-100/80 px-1 text-center text-xs leading-tight text-neutral-500 ${index >= tabletPlaceholderCount ? 'max-xl:hidden' : ''}`}
          >
            Немає фото
          </li>
        ))}
      </ul>
    </div>
  );
}

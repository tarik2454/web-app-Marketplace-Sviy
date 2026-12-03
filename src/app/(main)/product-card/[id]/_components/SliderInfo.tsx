'use client';

import { useState } from 'react';
import { FreeMode, Navigation, Pagination, Thumbs } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import { Swiper, SwiperSlide } from 'swiper/react';

import { CurvedArrowLeftIcon, CurvedArrowRightIcon } from '@/assets/icons';
import ProductImage from '@/components/common/ProductImage';
import { useBuyer } from '@/providers/BuyerProvider';
import type { Product } from '@/types/marketplace';

import ButtonAddFavorite from './ProductDetails/ButtonAddFavorite';

import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';

export default function SliderInfo({ product }: { product: Product }) {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperInstance | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const { favoriteIds, toggleFavorite } = useBuyer();
  const isFavorite = favoriteIds.includes(product.id);
  const imageUrls = product.imageUrls;
  const galleryImages: Array<string | undefined> = imageUrls.length
    ? imageUrls
    : [undefined];

  return (
    <div className="max-w-full md:flex md:flex-row-reverse md:justify-start md:gap-6" data-testid="product-gallery">
      <div className="relative flex min-w-0 flex-col">
        <ButtonAddFavorite
          product={product}
          isFavorite={isFavorite}
          onClick={() => toggleFavorite(product)}
          stylesWrapper="absolute right-4 top-4 z-20 xl:hidden"
        />

        <Swiper
          modules={[Navigation, Pagination, Thumbs]}
          navigation={{ nextEl: '.mySwiper2-next', prevEl: '.mySwiper2-prev' }}
          pagination={{ clickable: true }}
          spaceBetween={10}
          thumbs={{
            swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
          }}
          onSlideChange={swiper => setSelectedImage(swiper.realIndex)}
          className="mySwiper2 max-w-full"
        >
          {galleryImages.map((image, index) => (
            <SwiperSlide key={`${image ?? 'empty'}-${index}`}>
              <ProductImage
                product={product}
                detail
                src={image}
                className="!h-full !max-w-none !rounded-[20px] !aspect-auto"
              />
            </SwiperSlide>
          ))}

          <div className="absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 gap-[399px] xl:flex">
            <button
              type="button"
              className="mySwiper2-prev rounded-full border border-neutral-400 p-[10px] transition-colors hover:border-transparent hover:bg-blue-100 active:border-transparent active:bg-blue-700 active:text-white"
              aria-label="Попереднє фото"
            >
              <CurvedArrowLeftIcon className="h-6 w-6" />
            </button>
            <button
              type="button"
              className="mySwiper2-next rounded-full border border-neutral-400 p-[10px] transition-colors hover:border-transparent hover:bg-blue-100 active:border-transparent active:bg-blue-700 active:text-white"
              aria-label="Наступне фото"
            >
              <CurvedArrowRightIcon className="h-6 w-6" />
            </button>
          </div>
        </Swiper>
      </div>

      {imageUrls.length > 1 && (
        <div className="hidden xl:block">
          <Swiper
            onSwiper={setThumbsSwiper}
            onSlideChange={swiper => setSelectedImage(swiper.realIndex)}
            spaceBetween={10}
            slidesPerView={4}
            freeMode
            watchSlidesProgress
            modules={[FreeMode, Navigation, Thumbs]}
            className="mySwiper3"
          >
            {imageUrls.map((image, index) => (
              <SwiperSlide key={`${image}-${index}`}>
                <button
                  type="button"
                  aria-label={`Показати фото ${index + 1} для ${product.name}`}
                  aria-pressed={selectedImage === index}
                  onClick={() => setSelectedImage(index)}
                  className="h-full w-full"
                >
                  <ProductImage product={product} detail thumbnail src={image} />
                </button>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
    </div>
  );
}

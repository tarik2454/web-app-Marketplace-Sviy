'use client';

import { Navigation, Pagination, A11y, Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/autoplay';

import { ChevronLeftIcon, ChevronRightIcon } from '@/assets/icons';
import ButtonAllAds from '@/components/common/ButtonAllAds';
import Card from '@/components/common/Card';
import styles from '@/styles/Slider.module.css';
import paginationStyles from '@/styles/swiper-pagination.module.css';
import type { TProduct } from '@/types/marketplace';

export default function Slider({
  data,
  pageLink,
}: {
  data: readonly TProduct[];
  pageLink?: string;
}) {
  return (
    <>
      <Swiper
        modules={[Navigation, Pagination, A11y, Autoplay]}
        navigation={{
          nextEl: `.${styles.nextButton}`,
          prevEl: `.${styles.previousButton}`,
        }}
        pagination={{ clickable: true }}
        autoplay={{ delay: 3000 }}
        className={`${styles.slider} ${paginationStyles.withPagination}`}
        breakpoints={{
          // when window width is >= 320px
          320: {
            slidesPerView: 1,
            spaceBetween: 24,
          },
          // when window width is >= 768px
          768: {
            slidesPerView: 2,
            spaceBetween: 16,
          },
          // when window width is >= 1440px
          1440: {
            slidesPerView: 4,
            spaceBetween: 24,
          },
        }}
      >
        <div className="swiper-wrapper">
          {data.slice(0, 6).map((product, index) => (
            <SwiperSlide
              key={`${product.id}-${index}`}
              className="swiper-slide1"
            >
              <Card product={product} />
            </SwiperSlide>
          ))}
        </div>
      </Swiper>

      <ButtonAllAds pageLink={pageLink}>
        <div className="hidden gap-3 md:flex">
          <button
            type="button"
            className={styles.previousButton}
            aria-label="Попередні товари"
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className={styles.nextButton}
            aria-label="Наступні товари"
          >
            <ChevronRightIcon />
          </button>
        </div>
      </ButtonAllAds>
    </>
  );
}

import React from 'react';

import Image from 'next/image';

import grayJacket from '@/assets/images/hero-section/rating/gray-jacket.jpg';
import longHair from '@/assets/images/hero-section/rating/long-hair.jpg';
import orangeShirt from '@/assets/images/hero-section/rating/orange-shirt.jpg';
import sunset from '@/assets/images/hero-section/rating/sunset.jpg';
import whitePolo from '@/assets/images/hero-section/rating/white-polo.jpg';

import Rating from './Rating';

const CommonRating = () => {
  const avatarsArr = [orangeShirt, grayJacket, whitePolo, sunset, longHair];
  return (
    <div className="absolute left-[577px] top-[557px] hidden h-fit w-fit flex-col items-center justify-center gap-2 rounded-default bg-white px-4 py-3 xl:flex">
      <div className="flex">
        {avatarsArr.map((img, index) => (
          <Image
            key={index}
            className={
              'block h-[40px] w-[40px] rounded-[100%]' +
              (index > 0 ? '-mr-[4px]' : '')
            }
            src={img}
            alt={`User number ${index}`}
          />
        ))}
      </div>
      <Rating cssSettings="xl:w-6 xl:h-6" />
    </div>
  );
};

export default CommonRating;

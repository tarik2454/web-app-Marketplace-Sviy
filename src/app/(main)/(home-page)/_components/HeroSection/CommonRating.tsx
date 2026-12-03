import Image from 'next/image';
import React from 'react';
import orangeShirt from '@/assets/images/hero-section/rating/orange-shirt.jpg';
import grayJacket from '@/assets/images/hero-section/rating/gray-jacket.jpg';
import whitePolo from '@/assets/images/hero-section/rating/white-polo.jpg';
import sunset from '@/assets/images/hero-section/rating/sunset.jpg';
import longHair from '@/assets/images/hero-section/rating/long-hair.jpg';
import Rating from './Rating';

const CommonRating = () => {
  const avatarsArr = [orangeShirt, grayJacket, whitePolo, sunset, longHair];
  return (
    <div className="hidden absolute top-[557px] left-[577px]  flex-col items-center justify-center gap-2 w-fit h-fit px-4 py-3 bg-white rounded-default xl:flex">
      <div className="flex">
        {avatarsArr.map((img, index) => (
          <Image
            key={index}
            className={
              'block rounded-[100%] w-[40px] h-[40px]' +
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

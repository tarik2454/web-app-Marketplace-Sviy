import React from 'react';

import Image, { StaticImageData } from 'next/image';

import Rating from './Rating';

type TProps = {
  text: string;
  uName: string;
  avatar: StaticImageData;
  styleSetting?: string;
  reverse?: string;
};

const Response = ({ text, uName, avatar, styleSetting, reverse }: TProps) => {
  return (
    <div
      className={
        'absolute flex items-center justify-center gap-3 rounded-default bg-white/70 p-3 xl:bg-white/100 xl:px-4 ' +
        `${styleSetting} ${reverse ? reverse : ''}`
      }
    >
      <Image
        className="h-[43px] w-[43px] rounded-[100%] xl:h-[58px] xl:w-[58px]"
        src={avatar}
        alt={uName}
      />
      <div
        className={
          'al flex flex-col gap-1 font-lato font-normal xl:leading-[120%]' +
          ' ' +
          `${reverse ? 'xl:items-end' : ''}`
        }
      >
        <p className="text-[8px] text-cyan-700 xl:text-[12px]">{uName}</p>
        <Rating />
        <p className="max-w-[84px] text-[10px] text-stone-900 xl:max-w-[114px] xl:text-[14px]">
          {text}
        </p>
      </div>
    </div>
  );
};

export default Response;

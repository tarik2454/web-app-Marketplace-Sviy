import React from 'react';

import { StarGradientIcon } from '@/assets/icons';

type TProps = {
  cssSettings?: string;
};

const Rating = ({ cssSettings }: TProps) => {
  return (
    <ul className="flex w-fit items-center justify-center gap-[3px]">
      <li className={'h-2 w-2 md:h-3 md:w-3' + ' ' + cssSettings}>
        <StarGradientIcon />
      </li>
      <li className={'h-2 w-2 md:h-3 md:w-3' + ' ' + cssSettings}>
        <StarGradientIcon />
      </li>
      <li className={'h-2 w-2 md:h-3 md:w-3' + ' ' + cssSettings}>
        <StarGradientIcon />
      </li>
      <li className={'h-2 w-2 md:h-3 md:w-3' + ' ' + cssSettings}>
        <StarGradientIcon />
      </li>
      <li className={'h-2 w-2 md:h-3 md:w-3' + ' ' + cssSettings}>
        <StarGradientIcon />
      </li>
    </ul>
  );
};

export default Rating;

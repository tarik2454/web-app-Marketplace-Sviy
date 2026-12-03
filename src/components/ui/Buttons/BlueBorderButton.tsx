'use client';

import type { ButtonHTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

type Props = Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type' | 'onClick'> & {
  cssSettings?: string;
  smallButton?: boolean;
};

export default function BlueBorderButton({
  children,
  cssSettings,
  type = 'button',
  onClick,
  smallButton,
}: Props) {
  return (
    <button
      type={type}
      className={twMerge(
        'flex h-[38px] items-center justify-center rounded-default border border-blue-700 px-4 text-sm text-blue-700 transition-colors hover:bg-blue-700 hover:text-white md:px-8 xl:text-base',
        smallButton ? 'xl:h-[46px]' : 'xl:h-[58px]',
        cssSettings
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

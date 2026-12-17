'use client';

import type { ButtonHTMLAttributes } from 'react';

type TProps = Pick<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'type' | 'onClick'
> & {
  cssSettings?: string;
  smallButton?: boolean;
};

export default function BlueBorderButton({
  children,
  cssSettings,
  type = 'button',
  onClick,
  smallButton,
}: TProps) {
  return (
    <button
      type={type}
      className={`flex items-center justify-center rounded-[20px] border-2 border-solid border-blue-900 px-[15px] text-sm text-blue-900 transition-all hover:bg-blue-900 hover:text-white active:bg-blue-900 md:px-[32px] md:py-3 md:text-base md:leading-[1.6] ${cssSettings} ${
        smallButton
          ? 'py-[8px] md:py-1 xl:py-[7px]'
          : 'py-[10px] md:py-2 xl:py-[16px]'
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

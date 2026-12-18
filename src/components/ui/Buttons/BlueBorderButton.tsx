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
      className={`flex items-center justify-center rounded-[20px] border-2 border-solid border-brand px-[15px] text-sm text-brand transition-all hover:bg-brand hover:text-white active:bg-brand md:px-[32px] md:py-3 md:text-base md:leading-[1.6] ${cssSettings} ${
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

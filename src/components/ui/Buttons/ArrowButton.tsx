import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import Link from 'next/link';

import { ArrowUpRightIcon } from '@/assets/icons';

const baseClassName =
  'text-general px-[18px] py-3 flex gap-3 rounded-full group hover:bg-blue-200 active:bg-blue-700 active:text-white transition-all';

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-7 w-7 items-center justify-center rounded-full bg-blue-700 text-white transition-all group-hover:rotate-[50deg] group-active:bg-white group-active:text-blue-700 xl:h-[34px] xl:w-[34px] ${className}`}
    >
      <ArrowUpRightIcon />
    </span>
  );
}

type TArrowButtonProps = Omit<
  ComponentPropsWithoutRef<'button'>,
  'className'
> & {
  cssSettings?: string;
  svgCssSettings?: string;
};

export default function ArrowButton({
  type = 'button',
  cssSettings = '',
  svgCssSettings,
  children,
  ...buttonProps
}: TArrowButtonProps) {
  return (
    <button
      className={`${baseClassName} ${cssSettings}`}
      type={type}
      {...buttonProps}
    >
      {children}
      <ArrowIcon className={svgCssSettings} />
    </button>
  );
}

export function ArrowLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={baseClassName}>
      {children}
      <ArrowIcon />
    </Link>
  );
}

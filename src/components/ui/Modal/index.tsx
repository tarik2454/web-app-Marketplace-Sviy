'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { twMerge } from 'tailwind-merge';

import { CloseIcon } from '@/assets/icons';

type TProps = {
  isOpen: boolean;
  onClose: () => void;
  children?: ReactNode;
  stylesWrapper?: string;
  stylesCloseButton?: string;
  stylesDialog?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
};

export default function Modal({
  isOpen,
  onClose,
  children,
  stylesWrapper,
  stylesCloseButton,
  stylesDialog,
  ariaLabel,
  ariaLabelledBy,
}: TProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!isOpen || !dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <dialog
      ref={ref}
      aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? 'Діалогове вікно')}
      aria-labelledby={ariaLabelledBy}
      className={twMerge(
        'fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0 text-inherit backdrop:bg-black/50',
        stylesDialog
      )}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={twMerge(
          'fixed left-1/2 top-1/2 max-h-[100dvh] w-[96%] max-w-[530px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-default bg-white px-4 pb-10 pt-[72px] md:pb-16 md:pt-20',
          stylesWrapper
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити діалогове вікно"
          className={twMerge(
            'absolute right-4 top-5 text-gray-600 hover:text-gray-800',
            stylesCloseButton
          )}
        >
          <CloseIcon className="text-neutral-400" />
        </button>
        {children}
      </div>
    </dialog>
  );
}

'use client';

import React from 'react';

import { useRouter } from 'next/navigation';

import ArrowButton from '@/components/ui/Buttons/ArrowButton';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { ROUTES } from '@/constants/routes';

type TModalProps = {
  isDeleteModal: boolean;
  handleClose: () => void;
  handleDelete: () => void;
};

export default function ModalForm({
  isDeleteModal,
  handleClose,
  handleDelete,
}: TModalProps) {
  const router = useRouter();

  if (!isDeleteModal) {
    return (
      <div className="px-2 sm:px-6">
        <h2 className="mb-6 flex flex-wrap justify-center text-xl text-gray-900 md:mb-10 xl:text-2xl">
          Ви дійсно бажаєте скасувати створення оголошення?
        </h2>
        <div className="flex flex-wrap justify-center gap-3 md:gap-6">
          <OrangeButton
            cssSettings="text-white text-sm px-5 xl:px-8 xl:text-base"
            onClick={handleClose}
          >
            Назад
          </OrangeButton>
          <ArrowButton
            cssSettings="text-sm xl:text-base !py-1 xl:!py-3"
            onClick={handleDelete}
          >
            Скасувати
          </ArrowButton>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-6 flex justify-center text-xl md:mb-10 md:text-2xl">
        Оголошення додано
      </h2>
      <div className="mb-5 flex justify-center">
        <OrangeButton
          cssSettings="text-white w-full max-w-[215px] !py-3"
          onClick={() => router.push(ROUTES.MY_ADS)}
        >
          Мої оголошення
        </OrangeButton>
      </div>
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';

import { useFormik } from 'formik';

import FormInput from '@/components/ui/FormInput';
import Modal from '@/components/ui/Modal';
import { useAppSelector } from '@/hooks/useAppStore';
import { selectAuth } from '@/stores/auth/authSlice';
import type { TAddress, TUpdateProfileValues } from '@/types/profile';

import ButtonProfile from './ButtonProfile';
import ModalPersonalDataSuccess from './ModalPersonalDataSuccess';
import profileValidationSchema from '../../_utils/profileValidationSchema';

type TFormPersonalDataValues = {
  full_name: string;
  lastName?: string;
  address?: TAddress;
  phone: string;
  email: string;
};

export default function FormPersonalData() {
  const [showModal, setShowModal] = useState(false);
  const [updateProfile, setUpdateProfile] = useState(false);
  const [deleteProfile, setDeleteProfile] = useState(false);
  const [dataToSubmitUpdate, setDataToSubmitUpdate] =
    useState<TUpdateProfileValues | null>(null);

  const { full_name, phone, email, address } = useAppSelector(selectAuth);

  const initialValues = useMemo<TFormPersonalDataValues>(() => {
    const nameParts = (full_name ?? '').trim().split(/\s+/).filter(Boolean);
    return {
      full_name: nameParts[0] ?? '',
      lastName: nameParts.slice(1).join(' '),
      address: {
        city: address?.city || '',
        street: address?.street || '',
        number: address?.number || '',
      },
      phone: phone || '',
      email: email || '',
    };
  }, [
    full_name,
    phone,
    email,
    address?.city,
    address?.street,
    address?.number,
  ]);

  const handleSubmit = (values: TFormPersonalDataValues) => {
    const { full_name, lastName, address, ...formData } = values;

    const combinedFullName = `${full_name} ${lastName}`.trim();

    let updatedAddress;
    if (address && address.city && address.street && address.number) {
      updatedAddress = {
        ...address,
      };
    }

    const data: TUpdateProfileValues = {
      ...formData,
      full_name: combinedFullName,
      email,
    };

    if (updatedAddress) {
      data.address = updatedAddress;
    }

    setDataToSubmitUpdate(data);
    setShowModal(true);
    setUpdateProfile(true);
    setDeleteProfile(false);
  };

  const formik = useFormik<TFormPersonalDataValues>({
    initialValues,
    validationSchema: profileValidationSchema,
    onSubmit: handleSubmit,
    enableReinitialize: true,
  });

  const handleUpdateProfileButton = () => {
    formik.handleSubmit();
  };

  const handleDeleteProfileButton = () => {
    setDeleteProfile(true);
    setUpdateProfile(false);
    setShowModal(true);
  };

  return (
    <div className="pb-2 md:pb-0">
      <h3 className="mb-6 text-2xl md:mb-10 xl:mb-7">Персональні дані</h3>

      <form
        className="flex flex-col gap-8 md:gap-10"
        onSubmit={formik.handleSubmit}
      >
        <div className="flex flex-col gap-6">
          <FormInput
            formik={formik}
            name="full_name"
            label={`Ім'я`}
            classNameLogin="mb-2 ml-0"
            placeholder={`Ім'я`}
            inputType="text"
          />
          <FormInput
            formik={formik}
            name="lastName"
            label="Прізвище"
            classNameLogin="mb-2 ml-0"
            placeholder="Прізвище"
            inputType="text"
          />
          <FormInput
            formik={formik}
            name="phone"
            label="Телефон"
            classNameLogin="mb-2 ml-0"
            inputType="tel"
          />

          <FormInput
            formik={formik}
            name="address.city"
            label="Місто/село"
            classNameLogin="mb-2 ml-0"
            placeholder="Місто/село"
            inputType="text"
          />
          <div className="grid grid-cols-[_2.1fr,_0.9fr]">
            <FormInput
              formik={formik}
              name="address.street"
              label="Вулиця"
              classNameLogin="mb-2 ml-0"
              stylesInputWrapper="rounded-br-none rounded-tr-none"
              placeholder="Вулиця"
              inputType="text"
            />
            <FormInput
              formik={formik}
              name="address.number"
              label="Номер"
              classNameLogin="mb-2 ml-0"
              stylesInputWrapper="border-l-0 rounded-bl-none rounded-tl-none"
              placeholder="Номер"
              inputType="text"
            />
          </div>
        </div>

        <ButtonProfile
          handleUpdateProfileButton={handleUpdateProfileButton}
          handleDeleteProfileButton={handleDeleteProfileButton}
        />
      </form>

      {showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <ModalPersonalDataSuccess
            setShowModal={setShowModal}
            updateProfile={updateProfile}
            dataToSubmitUpdate={dataToSubmitUpdate}
            deleteProfile={deleteProfile}
          />
        </Modal>
      )}
    </div>
  );
}

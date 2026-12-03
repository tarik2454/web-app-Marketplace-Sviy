'use client';

import { useState } from 'react';
import { FormikHelpers, useFormik } from 'formik';

import { selectAuth } from '@/stores/auth/authSlice';
import { useAppSelector } from '@/hooks/useAppStore';

import validationLoginPassword from '../../_utils/validationLoginPassword';

import BlueBorderButton from '@/components/ui/Buttons/BlueBorderButton';
import FormInput from '@/components/ui/FormInput';
import ModalPersonalDataSuccess from './ModalPersonalDataSuccess';
import Modal from '@/components/ui/Modal';

type FormLoginPasswordValues = {
  email: string | undefined;
  password: string;
  new_password: string;
  repeatPassword: string;
};

export default function FormLoginPassword() {
  const [showModal, setShowModal] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  const [passwordToSubmitUpdate, setPasswordToSubmitUpdate] = useState<{
    password: string;
    new_password: string;
  } | null>(null);

  const { email } = useAppSelector(selectAuth);

  const handleShowModal = (show: boolean) => {
    setShowModal(show);
    if (!show) setPasswordToSubmitUpdate(null);
  };

  const handleSubmit = (
    values: FormLoginPasswordValues,
    actions: FormikHelpers<FormLoginPasswordValues>
  ) => {
    const { password, new_password } = values;

    setPasswordToSubmitUpdate({
      password: password,
      new_password: new_password,
    });

    actions.resetForm();
    handleShowModal(true);
    setChangePassword(true);
  };

  const formik = useFormik<FormLoginPasswordValues>({
    initialValues: {
      email: email,
      password: '',
      new_password: '',
      repeatPassword: '',
    },
    validationSchema: validationLoginPassword,
    onSubmit: handleSubmit,
    enableReinitialize: true,
  });

  return (
    <>
      <h3 className="mb-6 text-xl leading-8 md:mb-10 md:text-2xl md:leading-[1.6] xl:mb-10">Емейл та пароль</h3>

      <form
        className="flex flex-col gap-8 md:gap-10"
        onSubmit={formik.handleSubmit}
      >
        <div className="flex flex-col gap-6">
          <FormInput
            formik={formik}
            name="email"
            label={'Емейл'}
            inputType="email"
            classNameLogin="mb-2 ml-0"
            readOnly
          />
          <FormInput
            formik={formik}
            name="password"
            label={'Поточний пароль'}
            inputType="password"
            classNameLogin="mb-2 ml-0"
          />
          <FormInput
            formik={formik}
            name="new_password"
            label={'Новий пароль'}
            inputType="password"
            classNameLogin="mb-2 ml-0"
          />
          <FormInput
            formik={formik}
            name="repeatPassword"
            label={'Повторіть пароль'}
            inputType="password"
            classNameLogin="mb-2 ml-0"
          />
        </div>

        <BlueBorderButton
          smallButton={true}
          cssSettings="text-nowrap xl:max-w-[164px]"
          type="submit"
        >
          Змінити пароль
        </BlueBorderButton>
      </form>

      {showModal && (
        <Modal isOpen={showModal} onClose={() => handleShowModal(false)}>
          <ModalPersonalDataSuccess
            setShowModal={handleShowModal}
            changePassword={changePassword}
            passwordToSubmitUpdate={passwordToSubmitUpdate ?? undefined}
          />
        </Modal>
      )}
    </>
  );
}

'use client';

import { useState } from 'react';

import Link from 'next/link';

import { useFormik } from 'formik';
import { toast } from 'react-toastify';

import AuthSuccessMessage from '@/app/(main)/(auth)/_components/AuthSuccessMessage';
import FormHeading from '@/app/(main)/(auth)/_components/FormHeading';
import GoogleAuthAlternative from '@/app/(main)/(auth)/_components/GoogleAuthAlternative';
import Section from '@/components/common/Section';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FormInput from '@/components/ui/FormInput';
import Modal from '@/components/ui/Modal';
import { ROUTES } from '@/constants/routes';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { selectAuth } from '@/stores/auth/authSlice';
import { loginThunk } from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';

import validationSchemaSignin from '../_utils/validationSchemaSignin';

type TSigninFormValues = {
  email: string | undefined;
  password: string;
};

export default function SigninForm() {
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const { email, isLoggedIn } = useAppSelector(selectAuth);
  const dispatch = useAppDispatch();

  const handleSubmit = (values: TSigninFormValues) => {
    const { ...formData } = values;

    dispatch(loginThunk(formData))
      .unwrap()
      .then(() => {
        setShowModal(true);
        setIsFormSubmitted(true);
      })
      .catch((error) => {
        toast.error(getFailureMessage(error));
      });
  };

  const formik = useFormik<TSigninFormValues>({
    initialValues: {
      email: email,
      password: '',
    },
    validationSchema: validationSchemaSignin,
    onSubmit: handleSubmit,
  });

  return (
    <>
      <Section className="pb-20 pt-[109px] md:pb-[104px] md:pt-[38px] xl:pb-[164px] xl:pt-[98px]">
        <FormHeading
          heading="Увійти в акаунт"
          additionalText="Увійдіть, щоб мати можливість додавати товари до обраного та бачити свої замовлення."
        />
        <form
          className="mx-auto flex max-w-[410px] flex-col gap-4 md:gap-5"
          onSubmit={formik.handleSubmit}
        >
          <FormInput
            formik={formik}
            name="email"
            label="Електронна пошта"
            inputType="email"
            autoComplete="email"
          />
          <FormInput
            formik={formik}
            name="password"
            label="Пароль"
            inputType="password"
            autoComplete="current-password"
          />
          <div className="flex items-center justify-end">
            <Link
              href={ROUTES.FORGOT_PASSWORD}
              className="text-sm text-blue-900"
            >
              Нагадати пароль
            </Link>
          </div>

          <div className="mx-auto mt-2 pb-6 md:mt-5 md:pb-10">
            <OrangeButton type="submit" cssSettings="xl:py-3">
              Увійти
            </OrangeButton>
          </div>
        </form>

        <GoogleAuthAlternative returnTo={ROUTES.SIGN_IN} />

        <div className="flex items-baseline justify-center">
          <p className="pr-6">Немає профілю?</p>
          <Link href={ROUTES.SIGN_UP} className="text-sm text-blue-90">
            Зареєструйся
          </Link>
        </div>
      </Section>

      {isFormSubmitted && showModal && isLoggedIn && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <AuthSuccessMessage />
        </Modal>
      )}
    </>
  );
}

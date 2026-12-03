'use client';

import { useFormik } from 'formik';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'react-toastify';

import { selectAuth } from '@/stores/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { loginThunk } from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';

import validationSchemaSignin from '../_utils/validationSchemaSignin';

import FormInput from '@/components/ui/FormInput';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FormHeading from '@/components/pages/auth/FormHeading';
import Section from '@/components/common/Section';
import { GoogleSignInIcon } from '@/assets/icons';
import Modal from '@/components/ui/Modal';
import AuthSuccessMessage from '@/components/pages/auth/AuthSuccessMessage';

type SigninFormValues = {
  email: string | undefined;
  password: string;
};

export default function SigninForm() {
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const { email, isLoggedIn } = useAppSelector(selectAuth);
  const dispatch = useAppDispatch();

  const signupPage = '/signup';
  const signinForgotPage = '/signin-forgot';

  const handleSubmit = (values: SigninFormValues) => {
    const { ...formData } = values;

    dispatch(loginThunk(formData))
      .unwrap()
      .then(() => {
        setShowModal(true);
        setIsFormSubmitted(true);
      })
      .catch(error => {
        toast.error(getFailureMessage(error));
      });
  };

  const formik = useFormik<SigninFormValues>({
    initialValues: {
      email: email,
      password: '',
    },
    validationSchema: validationSchemaSignin,
    onSubmit: handleSubmit,
  });

  return (
    <>
      <Section className="px-4 pt-[29px] pb-[80px] md:px-8 md:pt-[38px] xl:px-0 xl:py-[98px]">
        <FormHeading
          heading="Увійти в акаунт"
          additionalText="Увійдіть, щоб мати можливість додавати товари до обраного та бачити свої замовлення."
        />
        <form
          className="mx-auto flex max-w-[410px] flex-col"
          onSubmit={formik.handleSubmit}
        >
          <div className="flex flex-col gap-4 md:gap-5">
            <FormInput
              formik={formik}
              name="email"
              label={'Електронна пошта'}
              inputType="email"
              autoComplete="email"
            />
            <FormInput
              formik={formik}
              name="password"
              label={'Пароль'}
              inputType="password"
              autoComplete="current-password"
            />
          </div>
          <div className="mt-3 flex h-7 items-center justify-end md:mt-4">
            <Link href={signinForgotPage} className="text-sm text-blue-900">
              Нагадати пароль
            </Link>
          </div>

          <div className="mx-auto mt-6 w-[110px] pb-6 text-white md:mt-10 md:w-[112px] md:pb-10 md:text-base sm:text-sm">
            <OrangeButton cssSettings="w-full" type="submit">
              Увійти
            </OrangeButton>
          </div>
        </form>

        <p className="pb-6 text-center text-sm md:pb-10">Або увійдіть за допомогою:</p>
        <div className="flex justify-center pb-6 md:pb-10">
          <GoogleSignInIcon />
        </div>

        <div className="flex items-baseline justify-center">
          <p className="pr-6 ">Немає профілю?</p>
          <Link href={signupPage} className="text-blue-90 text-sm">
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

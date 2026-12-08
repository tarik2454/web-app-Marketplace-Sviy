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
import Modal from '@/components/ui/Modal';
import AuthSuccessMessage from '@/components/pages/auth/AuthSuccessMessage';
import GoogleAuthButton from '@/components/pages/auth/GoogleAuthButton';
import GoogleAuthFeedback from '@/components/pages/auth/GoogleAuthFeedback';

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
      <Section className="py-[80px] md:pt-[38px] xl:py-[98px]">
        <FormHeading
          heading="Увійти в акаунт"
          additionalText="Увійдіть, щоб мати можливість додавати товари до обраного та бачити свої замовлення."
        />
        <form
          className="flex flex-col max-w-[400px] mx-auto gap-5"
          onSubmit={formik.handleSubmit}
        >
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
          <div className="flex justify-end items-center">
          <Link href={signinForgotPage} className="text-blue-900 text-sm">
            Нагадати пароль
          </Link>
          </div>

          <div className="w-28 mt-10 mx-auto pb-6 text-white md:text-base sm:text-sm">
            <OrangeButton type="submit">Увійти</OrangeButton>
          </div>
        </form>

        <p className="text-center pb-3 text-sm">Або увійдіть за допомогою:</p>
        <GoogleAuthFeedback />
        <div className="flex justify-center">
          <GoogleAuthButton returnTo="/signin" />
        </div>

        <div className="flex justify-center items-baseline pb-7">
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

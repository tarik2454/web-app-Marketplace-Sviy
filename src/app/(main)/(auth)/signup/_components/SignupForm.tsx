'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FormikHelpers, useFormik } from 'formik';
import { toast } from 'react-toastify';

import { useAppDispatch } from '@/hooks/useAppStore';
import { registerThunk } from '@/stores/auth/operations';

import validationSchemaSignup from '../_utils/validationSchemaSignup';
import { getFailureMessage } from '@/types/auth';

import Modal from '@/components/ui/Modal';
import AuthSuccessMessage from '@/components/pages/auth/AuthSuccessMessage';
import FormInput from '@/components/ui/FormInput';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import Section from '@/components/common/Section';
import FormHeading from '@/components/pages/auth/FormHeading';
import GoogleAuthButton from '@/components/pages/auth/GoogleAuthButton';
import GoogleAuthFeedback from '@/components/pages/auth/GoogleAuthFeedback';

type SignupFormValues = {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  passwordRepeat?: string;
  chekSignUp?: boolean;
};

export default function SignupForm() {
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const dispatch = useAppDispatch();

  const signinPage = '/signin';

  const handleSubmit = async (
    values: SignupFormValues,
    actions: FormikHelpers<SignupFormValues>
  ): Promise<void> => {
    const { passwordRepeat, chekSignUp, ...formData } = values;

    try {
      await dispatch(registerThunk(formData)).unwrap();
      setShowModal(true);
      setIsFormSubmitted(true);
      actions.resetForm();
    } catch (error) {
      toast.error(getFailureMessage(error));
    }
  };

  const formik = useFormik<SignupFormValues>({
    initialValues: {
      full_name: '',
      email: '',
      phone: '',
      password: '',
      passwordRepeat: '',
    },
    validationSchema: validationSchemaSignup,
    onSubmit: handleSubmit,
  });

  return (
    <>
      <Section className="py-[80px] md:pt-[38px] xl:py-[98px]">
        <FormHeading
          heading="Реєстрація нового користувача"
          additionalText=""
        />
        <form
          className="flex flex-col max-w-[400px] mx-auto mb-6 gap-5"
          onSubmit={formik.handleSubmit}
        >
          <FormInput
            formik={formik}
            name="full_name"
            label={'Ваше ім’я та призвище'}
            inputType="text"
          />
          <FormInput
            formik={formik}
            name="email"
            label={'Електронна пошта'}
            inputType="email"
            autoComplete="email"
          />
          <FormInput
            formik={formik}
            name="phone"
            label={'Телефон'}
            inputType="tel"
            placeholder="+38 (0"
          />
          <FormInput
            formik={formik}
            name="password"
            label={'Придумайте пароль'}
            inputType="password"
            autoComplete="new-password"
          />
          <FormInput
            formik={formik}
            name="passwordRepeat"
            label={'Повторіть пароль'}
            inputType="password"
            autoComplete="new-password"
          />
          {/* <FormCheckbox
          formik={formik}
          id="chekSignUp"
          label="Запам’ятати мене"
          className="text-sm md:text-base"
        /> */}

          <a
            className="text-gray-500 font-lato text-sm md:pb-[34px] "
            href="https://www.termsfeed.com/live/3dd36d5f-36ec-41fc-9795-f516c6d2694e"
          >
            Реєструючись ви погоджуєтесь з&nbsp;
            <span className="underline text-blue-800">
              Правилами використання сайту та Політикою конфіденційності
            </span>
          </a>

          <div className="text-white md:text-base sm:text-sm">
            <OrangeButton type="submit" cssSettings=" mx-auto">
              Зареєструватися
            </OrangeButton>
          </div>
        </form>

        <p className="text-center pb-3 sm:text-sm">
          Або увійдіть за допомогою:
        </p>
        <GoogleAuthFeedback />
        <div className="flex justify-center">
          <GoogleAuthButton returnTo="/signup" />
        </div>

        <div className="flex justify-center pb-7 items-baseline">
          <p className="pr-6">Маєте профіль?</p>

          <Link href={signinPage} className="text-blue-90 text-sm">
            Увійти
          </Link>
        </div>
      </Section>

      {isFormSubmitted && showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <AuthSuccessMessage />
        </Modal>
      )}
    </>
  );
}

'use client';

import { useState } from 'react';

import Link from 'next/link';

import { FormikHelpers, useFormik } from 'formik';
import { toast } from 'react-toastify';

import AuthSuccessMessage from '@/app/(main)/(auth)/_components/AuthSuccessMessage';
import FormHeading from '@/app/(main)/(auth)/_components/FormHeading';
import GoogleAuthAlternative from '@/app/(main)/(auth)/_components/GoogleAuthAlternative';
import Section from '@/components/common/Section';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FormInput from '@/components/ui/FormInput';
import Modal from '@/components/ui/Modal';
import { ROUTES } from '@/constants/routes';
import { useAppDispatch } from '@/hooks/useAppStore';
import { registerThunk } from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';

import validationSchemaSignup from '../_utils/validationSchemaSignup';

type TSignupFormValues = {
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

  const handleSubmit = async (
    values: TSignupFormValues,
    actions: FormikHelpers<TSignupFormValues>
  ): Promise<void> => {
    const { full_name, email, phone, password } = values;
    const formData = { full_name, email, phone, password };

    try {
      await dispatch(registerThunk(formData)).unwrap();
      setShowModal(true);
      setIsFormSubmitted(true);
      actions.resetForm();
    } catch (error) {
      toast.error(getFailureMessage(error));
    }
  };

  const formik = useFormik<TSignupFormValues>({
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
      <Section className="pb-12 pt-[84px] md:pb-[104px] md:pt-[38px] xl:pb-[164px] xl:pt-[98px]">
        <FormHeading
          heading="Реєстрація нового користувача"
          additionalText=""
        />
        <form
          className="mx-auto mb-6 flex max-w-[410px] flex-col gap-4 md:mb-10 md:gap-5"
          onSubmit={formik.handleSubmit}
        >
          <FormInput
            formik={formik}
            name="full_name"
            label="Ваше ім’я та призвище"
            inputType="text"
          />
          <FormInput
            formik={formik}
            name="email"
            label="Електронна пошта"
            inputType="email"
            autoComplete="email"
          />
          <FormInput
            formik={formik}
            name="phone"
            label="Телефон"
            inputType="tel"
            placeholder="+38 (0"
          />
          <FormInput
            formik={formik}
            name="password"
            label="Придумайте пароль"
            inputType="password"
            autoComplete="new-password"
          />
          <FormInput
            formik={formik}
            name="passwordRepeat"
            label="Повторіть пароль"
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
            className="font-lato text-sm text-gray-500 md:pb-[34px]"
            href="https://www.termsfeed.com/live/3dd36d5f-36ec-41fc-9795-f516c6d2694e"
          >
            Реєструючись ви погоджуєтесь з&nbsp;
            <span className="text-blue-800 underline">
              Правилами використання сайту та Політикою конфіденційності
            </span>
          </a>

          <div className="text-white sm:text-sm md:text-base">
            <OrangeButton type="submit" cssSettings="mx-auto xl:py-3">
              Зареєструватися
            </OrangeButton>
          </div>
        </form>

        <GoogleAuthAlternative
          returnTo={ROUTES.SIGN_UP}
          introClassName="text-center pb-3 sm:text-sm"
        />

        <div className="flex items-baseline justify-center">
          <p className="pr-6">Маєте профіль?</p>

          <Link href={ROUTES.SIGN_IN} className="text-sm text-blue-90">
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

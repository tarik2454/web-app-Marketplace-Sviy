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
import { GoogleSignInIcon } from '@/assets/icons';
import FormInput from '@/components/ui/FormInput';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import Section from '@/components/common/Section';
import FormHeading from '@/components/pages/auth/FormHeading';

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
      <Section className="px-4 pt-1 pb-[80px] md:px-8 md:pt-[38px] xl:px-0 xl:py-[98px]">
        <FormHeading
          heading="Реєстрація нового користувача"
          additionalText=""
        />
        <form
          className="mx-auto mb-6 flex max-w-[410px] flex-col gap-5"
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

          <div className="mx-auto w-[179px] text-white md:w-[188px] md:text-base sm:text-sm">
            <OrangeButton type="submit" cssSettings="w-full">
              Зареєструватися
            </OrangeButton>
          </div>
        </form>

        <p className="pb-3 text-center sm:text-sm md:pb-10">
          Або увійдіть за допомогою:
        </p>
        <div className="flex justify-center pb-3 md:pb-10">
          <GoogleSignInIcon />
        </div>

        <div className="flex items-baseline justify-center">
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

'use client';
import { useState } from 'react';

import Link from 'next/link';

import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import * as Yup from 'yup';

import FormHeading from '@/app/(main)/(auth)/_components/FormHeading';
import GoogleAuthAlternative from '@/app/(main)/(auth)/_components/GoogleAuthAlternative';
import Section from '@/components/common/Section';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FormInput from '@/components/ui/FormInput';
import Modal from '@/components/ui/Modal';
import {
  EMAIL_REQUIRED_MESSAGE,
  INVALID_EMAIL_MESSAGE,
} from '@/constants/form-validation';
import { ROUTES } from '@/constants/routes';
import { useAppDispatch } from '@/hooks/useAppStore';
import { requestPasswordResetThunk } from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';

import EmailConfirmation from './EmailConfirm';

export default function SigninForgotForm() {
  const dispatch = useAppDispatch();
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleSubmit = async (values: { email: string }) => {
    try {
      await dispatch(requestPasswordResetThunk(values)).unwrap();
      setShowModal(true);
      setIsFormSubmitted(true);
    } catch (error) {
      toast.error(getFailureMessage(error, 'Не вдалося надіслати лист.'));
    }
  };

  const formik = useFormik({
    initialValues: {
      email: '',
    },
    validationSchema: Yup.object().shape({
      email: Yup.string()
        .email(INVALID_EMAIL_MESSAGE)
        .required(EMAIL_REQUIRED_MESSAGE),
    }),
    onSubmit: handleSubmit,
  });

  return (
    <Section className="pb-20 pt-[104px] md:pb-[104px] md:pt-[38px] xl:pb-[164px] xl:pt-[98px]">
      <FormHeading
        heading="Забули свій пароль"
        additionalText="Нічого страшного! Заповніть свою електронну адресу, і ми надішлемо вам"
      />
      <form
        className="mx-auto flex max-w-[410px] flex-col gap-5"
        onSubmit={formik.handleSubmit}
      >
        <FormInput
          formik={formik}
          name="email"
          label="Електронна пошта"
          inputType="email"
          autoComplete="email"
        />

        <div className="mx-auto mt-1 flex justify-center md:mt-5">
          <OrangeButton type="submit" cssSettings="xl:py-3">
            Надіслати
          </OrangeButton>
        </div>
        <Link
          href={ROUTES.SIGN_IN}
          className="pb-8 text-center text-sm text-blue-900"
        >
          Я згадав свій пароль
        </Link>
      </form>

      {isFormSubmitted && showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <EmailConfirmation email={formik.values.email} />
        </Modal>
      )}

      <GoogleAuthAlternative returnTo={ROUTES.SIGN_IN} />
      <div className="flex items-baseline justify-center">
        <p className="pr-6">Немає профілю?</p>
        <Link href={ROUTES.SIGN_UP} className="text-sm text-blue-90">
          Зареєструйся
        </Link>
      </div>
    </Section>
  );
}

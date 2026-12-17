'use client';
import { useState } from 'react';

import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import * as Yup from 'yup';

import FormHeading from '@/app/(main)/(auth)/_components/FormHeading';
import Section from '@/components/common/Section';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FormInput from '@/components/ui/FormInput';
import Modal from '@/components/ui/Modal';
import { EMAIL_REQUIRED_MESSAGE } from '@/constants/form-validation';
import { useAppDispatch } from '@/hooks/useAppStore';
import {
  confirmPasswordResetThunk,
  requestPasswordResetThunk,
} from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';
import { newPasswordSchema } from '@/utils/account-form-validation';

import PasswordChanged from './PasswordChanged';

type TProps = { initialEmail?: string };
type TRecoverPasswordValues = {
  email: string;
  number: string;
  password: string;
};

export default function RecoverPasswordForm({ initialEmail = '' }: TProps) {
  const dispatch = useAppDispatch();
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (values: TRecoverPasswordValues) => {
    try {
      await dispatch(
        confirmPasswordResetThunk({
          email: values.email,
          code: values.number,
          password: values.password,
        })
      ).unwrap();
      setShowModal(true);
      setIsFormSubmitted(true);
    } catch (error) {
      toast.error(getFailureMessage(error, 'Не вдалося змінити пароль.'));
    }
  };

  const formik = useFormik<TRecoverPasswordValues>({
    initialValues: {
      email: initialEmail,
      number: '',
      password: '',
    },
    validationSchema: Yup.object().shape({
      email: Yup.string()
        .email('Введіть коректну електронну пошту')
        .required(EMAIL_REQUIRED_MESSAGE),
      number: Yup.string()
        .matches(/^\d{8}$/, 'Код має містити 8 цифр')
        .required('Код підтвердження'),
      password: newPasswordSchema.required('Введіть пароль'),
    }),
    onSubmit: handleSubmit,
  });

  const handleResend = async () => {
    const email = formik.values.email.trim();
    if (!email || formik.errors.email || isResending) return;
    setIsResending(true);
    try {
      await dispatch(requestPasswordResetThunk({ email })).unwrap();
      toast.success('Якщо адреса зареєстрована, ми надішлемо новий код.');
    } catch (error) {
      toast.error(getFailureMessage(error, 'Не вдалося надіслати код.'));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Section className="pb-20 pt-[104px] md:pb-[104px] md:pt-[38px] xl:pb-[164px] xl:pt-[98px]">
      <FormHeading
        heading="Встановити новий пароль"
        additionalText="Для підтвердження вашої особи введіть адресу електронної пошти та 8-значний код із листа."
      />
      <form
        className="mx-auto flex max-w-[400px] flex-col justify-center"
        onSubmit={formik.handleSubmit}
      >
        {!initialEmail.trim() && (
          <div className="pb-2">
            <FormInput
              formik={formik}
              name="email"
              label="Електронна пошта"
              inputType="email"
              autoComplete="email"
            />
          </div>
        )}

        <div className="pb-2">
          <FormInput
            formik={formik}
            name="number"
            label="Код підтвердження"
            inputType="text"
            inputMode="numeric"
            autoComplete="one-time-code"
          />
        </div>

        <button
          className="flex justify-start pb-5 pl-5 text-sm leading-tight text-blue-90 disabled:opacity-50"
          disabled={
            !formik.values.email.trim() ||
            Boolean(formik.errors.email) ||
            isResending
          }
          onClick={handleResend}
          type="button"
        >
          {isResending ? 'Надсилаємо…' : 'Надіслати повторно'}
        </button>

        <div className="pb-2">
          <FormInput
            formik={formik}
            name="password"
            label="Введіть новий пароль"
            inputType="password"
            autoComplete="new-password"
          />
        </div>

        <p className="pt-4 text-xs text-blue-900">
          Пароль повинен мати мінімум 8 символів. Для надійності пароля додайте
          великі, малі літери та цифри.
        </p>

        <div className="mx-auto mt-10 flex w-28 justify-center pb-6 text-white sm:text-sm md:text-base">
          <OrangeButton type="submit">Підтвердити</OrangeButton>
        </div>
      </form>
      {isFormSubmitted && showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <PasswordChanged />
        </Modal>
      )}
    </Section>
  );
}

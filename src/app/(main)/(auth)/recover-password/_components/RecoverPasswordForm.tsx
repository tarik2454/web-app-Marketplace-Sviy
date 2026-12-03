'use client';
import FormInput from '@/components/ui/FormInput';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FormHeading from '@/components/pages/auth/FormHeading';
import Section from '@/components/common/Section';
import { useFormik } from 'formik';
import { useState } from 'react';
import * as Yup from 'yup';
import Modal from '@/components/ui/Modal';
import PasswordChanged from './PasswordChanged';
import { toast } from 'react-toastify';
import { useAppDispatch } from '@/hooks/useAppStore';
import {
  confirmPasswordResetThunk,
  requestPasswordResetThunk,
} from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';
import {
  AUTH_PASSWORD_LETTER_AND_DIGIT_PATTERN,
  AUTH_PASSWORD_MIN_LENGTH,
  isWithinAuthPasswordByteLimit,
} from '@/constants/auth';

type Props = { initialEmail?: string };
type RecoverPasswordValues = {
  email: string;
  number: string;
  password: string;
};

export default function RecoverPasswordForm({ initialEmail = '' }: Props) {
  const dispatch = useAppDispatch();
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (values: RecoverPasswordValues) => {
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

  const formik = useFormik<RecoverPasswordValues>({
    initialValues: {
      email: initialEmail,
      number: '',
      password: '',
    },
    validationSchema: Yup.object().shape({
      email: Yup.string()
        .email('Введіть коректну електронну пошту')
        .required('Введіть електронну пошту'),
      number: Yup.string()
        .matches(/^\d{8}$/, 'Код має містити 8 цифр')
        .required('Код підтвердження'),
      password: Yup.string()
        .min(AUTH_PASSWORD_MIN_LENGTH, 'Пароль має містити не менше 8 символів')
        .matches(
          AUTH_PASSWORD_LETTER_AND_DIGIT_PATTERN,
          'Пароль має містити хоча б одну літеру та цифру'
        )
        .test(
          'bcrypt-byte-limit',
          'Пароль має містити не більше 72 байтів UTF-8',
          isWithinAuthPasswordByteLimit
        )
        .required('Введіть пароль'),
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
    <Section className="px-4 pt-6 pb-[80px] md:px-8 md:pt-[38px] xl:px-0 xl:py-[98px]">
      <FormHeading
        heading="Встановити новий пароль"
        additionalText="Для підтвердження вашої особи введіть адресу електронної пошти та 8-значний код із листа."
        additionalTextClassName="text-base leading-[26px]"
        headingClassName="text-2xl leading-[38px]"
        headingGapClassName="md:gap-6"
      />
      <form
        className="mx-auto flex max-w-[410px] flex-col justify-center"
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
            label={'Код підтвердження'}
            inputType="text"
            inputMode="numeric"
            autoComplete="one-time-code"
          />
        </div>

        <button
          className="mb-5 flex h-7 items-center justify-start pl-4 text-sm leading-tight text-blue-90 disabled:opacity-50"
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
            label={'Введіть новий пароль'}
            inputType="password"
            autoComplete="new-password"
          />
        </div>

        <p className="pt-2 text-xs leading-[17px] text-blue-900 md:pt-0">
          Пароль повинен мати мінімум 8 символів. Для надійності пароля додайте
          великі, малі літери та цифри.
        </p>

        <div className="mx-auto mt-6 flex w-[151px] justify-center text-white md:mt-10 md:w-[161px] md:text-base sm:text-sm">
          <OrangeButton cssSettings="w-full" type="submit">
            Підтвердити
          </OrangeButton>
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

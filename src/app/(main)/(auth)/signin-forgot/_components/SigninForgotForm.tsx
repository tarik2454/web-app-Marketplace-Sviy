'use client';
import FormInput from '@/components/ui/FormInput';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import Section from '@/components/common/Section';
import FormHeading from '@/components/pages/auth/FormHeading';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { GoogleSignInIcon } from '@/assets/icons';
import { useState } from 'react';
import Link from 'next/link';
import Modal from '@/components/ui/Modal';
import EmailConfirmation from './EmailConfirm';
import { toast } from 'react-toastify';
import { useAppDispatch } from '@/hooks/useAppStore';
import { requestPasswordResetThunk } from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';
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
        .email('Дані введені некоректно')
        .required('Введіть електронну пошту'),
    }),
    onSubmit: handleSubmit,
  });

  return (
    <Section className="px-4 pt-6 pb-[80px] md:px-8 md:pt-[38px] xl:px-0 xl:py-[98px]">
      <FormHeading
        heading="Забули свій пароль"
        additionalText="Нічого страшного! Заповніть свою електронну адресу, і ми надішлемо вам"
        additionalTextClassName="text-base leading-[26px]"
        headingGapClassName="md:gap-4"
      />
      <form
        className="mx-auto flex max-w-[410px] flex-col"
        onSubmit={formik.handleSubmit}
      >
        <FormInput
          formik={formik}
          name="email"
          label={'Електронна пошта'}
          inputType="email"
          autoComplete="email"
        />

        <div className="mt-6 mb-6 flex flex-col items-center gap-5 text-white md:mt-10 md:mb-10">
          <div className="w-[133px] md:w-[140px] md:text-base">
            <OrangeButton cssSettings="w-full" type="submit">
              Надіслати
            </OrangeButton>
          </div>
          <Link
            href="/signin"
            className="flex h-[38px] items-center justify-center text-center text-sm text-blue-900"
          >
            Я згадав свій пароль
          </Link>
        </div>
      </form>

      {isFormSubmitted && showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <EmailConfirmation
            email={formik.values.email}
          />
        </Modal>
      )}

      <p className="pb-6 text-center text-sm md:pb-10">Або увійдіть за допомогою:</p>
      <div className="flex justify-center pb-6 md:pb-10">
        <GoogleSignInIcon />
      </div>
      <div className="flex justify-center items-baseline">
        <p className="pr-6">Немає профілю?</p>
        <Link href="/signup" className="text-blue-90 text-sm">
          Зареєструйся
        </Link>
      </div>
    </Section>
  );
}

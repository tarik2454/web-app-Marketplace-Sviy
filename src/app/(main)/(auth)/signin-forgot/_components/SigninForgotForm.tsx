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
    <Section className="py-[80px] md:pt-[38px] xl:py-[98px]">
      <FormHeading
        heading="Забули свій пароль"
        additionalText="Нічого страшного! Заповніть свою електронну адресу, і ми надішлемо вам"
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

        <div className="flex justify-center w-28 mt-10 mx-auto pb-7 text-white md:text-base sm:text-sm">
          <OrangeButton type="submit">
            Надіслати
          </OrangeButton>
        </div>
        <Link
          href="/signin"
          className="text-center pb-8 text-blue-900 text-sm"
        >
          Я згадав свій пароль
        </Link>
      </form>

      {isFormSubmitted && showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <EmailConfirmation
            email={formik.values.email}
          />
        </Modal>
      )}

      <p className="text-center pb-3 text-sm">Або увійдіть за допомогою:</p>
      <div className="flex justify-center pb-3">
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

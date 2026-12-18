'use client';

import { useFormik } from 'formik';
import * as Yup from 'yup';

import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FormInput from '@/components/ui/FormInput';
import SectionTitle from '@/components/ui/SectionTitle';
import {
  EMAIL_REQUIRED_MESSAGE,
  INVALID_EMAIL_MESSAGE,
} from '@/constants/form-validation';
import { submitAdvertisingInquiry } from '@/server/marketing';

type TProps = {
  closeModal?: () => void;
};

export default function AdOrder({ closeModal }: TProps) {
  const formik = useFormik({
    initialValues: {
      email: '',
      phone: '',
      text: '',
    },
    validationSchema: Yup.object().shape({
      email: Yup.string()
        .email(INVALID_EMAIL_MESSAGE)
        .required(EMAIL_REQUIRED_MESSAGE),
      phone: Yup.string().required('Введіть телефон'),
      text: Yup.string().required('Введіть коментар'),
    }),
    onSubmit: async (values, { setStatus }) => {
      setStatus(null);
      try {
        await submitAdvertisingInquiry(values);
        setStatus('accepted');
      } catch {
        setStatus('error');
      }
    },
  });

  if (formik.status === 'accepted')
    return (
      <div role="status" className="space-y-5">
        <p>Ваш запит на рекламу прийнято.</p>
        <OrangeButton onClick={closeModal}>Закрити</OrangeButton>
      </div>
    );

  return (
    <div>
      <div className="mb-10 flex min-h-12 items-center border-b border-neutral-400 pr-10 md:hidden">
        <span className="text-xl">Зворотний зв’язок</span>
      </div>
      <SectionTitle
        className="mb-6 font-lato text-xl md:font-lato md:text-xl xl:mb-6 xl:text-xl"
        name="Залиште свої контакти і ми з вами зв'яжемось"
      />
      <form className="flex flex-col gap-6" onSubmit={formik.handleSubmit}>
        <FormInput
          formik={formik}
          name="email"
          placeholder="Електронна пошта"
          label="Електронна пошта"
          inputType="email"
        />
        <FormInput
          formik={formik}
          name="phone"
          placeholder="+380 96 000 00 00"
          label="Телефон"
          inputType="tel"
        />
        <div className="mb-4">
          <FormInput
            formik={formik}
            name="text"
            placeholder="Повідомлення"
            label="Коментар"
            inputType="textarea"
            textAreaStyle="min-h-[66px]"
          />
        </div>
        {formik.status === 'error' && (
          <p role="alert">Не вдалося надіслати запит. Спробуйте ще раз.</p>
        )}
        <div>
          <OrangeButton
            cssSettings="md:h-[58px]"
            disabled={formik.isSubmitting}
            type="submit"
          >
            Надіслати
          </OrangeButton>
        </div>
      </form>
    </div>
  );
}

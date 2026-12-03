'use client';

import type { FormikProps } from 'formik';

import { MapPinIcon, UserIcon } from '@/assets/icons';
import FormInput from '@/components/ui/FormInput';
import type { OrderFormValues } from '@/types/marketplace';

export default function OrderCheckout({
  formik,
}: {
  formik: FormikProps<OrderFormValues>;
}) {
  return (
    <div className="mb-10 md:mb-0">
      <h3 className="mb-5 text-xl text-gray-900 xl:mb-6 xl:text-2xl">
        Ваші контактні дані
      </h3>
      <div className="flex flex-col gap-4 xl:mb-10">
        <FormInput
          formik={formik}
          name="name"
          label="Ім’я та прізвище"
          inputType="text"
          inputIcon={<UserIcon />}
          required
        />
        <FormInput
          formik={formik}
          name="location"
          label="Ваше місто"
          inputType="text"
          inputIcon={<MapPinIcon />}
          required
        />
        <p className="rounded-2xl border border-blue-700 bg-white px-4 py-2 text-xs text-gray-900 md:text-base">
          Зверніть увагу: товари від різних продавців можуть бути доставлені окремими замовленнями.
        </p>
      </div>
    </div>
  );
}

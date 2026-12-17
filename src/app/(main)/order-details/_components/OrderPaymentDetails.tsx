'use client';

import { ErrorMessage, Field, useFormikContext } from 'formik';

import { CASH_ON_DELIVERY_LABEL } from '@/constants/transaction-labels';

import type { TOrderFormValues } from '../_types/order-form';

const PAYMENT_OPTIONS = [
  { value: CASH_ON_DELIVERY_LABEL, label: CASH_ON_DELIVERY_LABEL },
  { value: 'Оплата на картку продавця', label: 'Оплата на картку продавця' },
] as const;

export default function OrderPaymentDetails() {
  const { values } = useFormikContext<TOrderFormValues>();

  return (
    <>
      <fieldset className="mb-10">
        <legend className="mb-5 font-lora text-2xl md:mb-6">Оплата</legend>
        <div className="flex flex-col gap-4 rounded-[20px] bg-white px-4 py-6">
          {PAYMENT_OPTIONS.map((option) => (
            <label key={option.value} className="flex items-center gap-3">
              <Field type="radio" name="picked" value={option.value} />
              {option.label}
            </label>
          ))}
        </div>
        <ErrorMessage name="picked" component="p" className="error" />
      </fieldset>

      <div>
        <label
          htmlFor="order-comment"
          className="mb-5 block font-lora text-2xl md:mb-6"
        >
          Залишити коментар
        </label>
        <Field
          as="textarea"
          className="box-border h-20 w-full resize-none rounded-[20px] bg-white px-4 py-6 focus:border-blue-900 focus:outline-[#1565C0]"
          name="comment"
          id="order-comment"
          placeholder="Напишіть коментар"
          maxLength={1000}
          value={values.comment}
        />
      </div>
    </>
  );
}

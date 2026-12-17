'use client';

import { Field, ErrorMessage, useFormikContext } from 'formik';

import { PICKUP_LABEL } from '@/constants/transaction-labels';

import SelectPostoffice from './SelectPostoffice';
import { NOVA_POSHTA_DELIVERY } from '../../_constants/delivery';

import type { TOrderFormValues } from '../../_types/order-form';

export default function Delivery() {
  const { values } = useFormikContext<TOrderFormValues>();
  return (
    <fieldset className="mb-10">
      <legend className="mb-5 font-lora text-2xl">Доставка</legend>
      <div className="rounded-default bg-white p-4">
        {[PICKUP_LABEL, NOVA_POSHTA_DELIVERY].map((method) => (
          <label key={method} className="mb-4 flex items-center gap-3">
            <Field type="radio" name="deliveryPicked" value={method} />
            {method}
          </label>
        ))}
        <ErrorMessage name="deliveryPicked" component="p" className="error" />
        {values.deliveryPicked === NOVA_POSHTA_DELIVERY && <SelectPostoffice />}
      </div>
    </fieldset>
  );
}

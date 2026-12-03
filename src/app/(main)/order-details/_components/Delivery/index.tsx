'use client';

import { Field, ErrorMessage, useFormikContext } from 'formik';
import SelectPostoffice from './SelectPostoffice';

export default function Delivery() {
  const { values } = useFormikContext<{ deliveryPicked: string }>();
  return (
    <fieldset className="mb-10">
      <legend className="mb-5 font-lora text-2xl">Доставка</legend>
      <div className="bg-white p-4 rounded-default">
        {['Самовивіз', 'Доставка на Нову Пошту'].map(method => (
          <label key={method} className="mb-4 flex items-center gap-3">
            <Field type="radio" name="deliveryPicked" value={method} />
            {method}
          </label>
        ))}
        <ErrorMessage name="deliveryPicked" component="p" className="error" />
        {values.deliveryPicked === 'Доставка на Нову Пошту' && <SelectPostoffice />}
      </div>
    </fieldset>
  );
}

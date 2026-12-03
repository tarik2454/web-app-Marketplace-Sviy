import { CheckboxCheckedIcon, CheckboxUncheckedIcon } from '@/assets/icons';
import type { FormikProps, FormikValues } from 'formik';
import React from 'react';

type Props<Values extends FormikValues> = {
  formik: FormikProps<Values>;
  id: string;
  label: string;
  className?: string;
};

export default function FormCheckbox<Values extends FormikValues>({ formik, id, label, className }: Props<Values>) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label className="flex items-center gap-2 ">
        <input
          type="checkbox"
          name={id}
          onChange={formik.handleChange}
          checked={formik.values[id]}
          className="peer absolute z-10 w-5 h-5 opacity-0 cursor-pointer"
        />

        <span
          className={`block w-5 h-5 peer-focus-visible:outline ${
            formik.values[id] ? 'text-blue-700' : 'text-neutral-400'
          }`}
        >
          {formik.values[id] ? (
            <CheckboxCheckedIcon />
          ) : (
            <CheckboxUncheckedIcon />
          )}
        </span>
        {label}
      </label>
    </div>
  );
}

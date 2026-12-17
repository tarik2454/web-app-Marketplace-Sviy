import React from 'react';

import { CheckboxCheckedIcon, CheckboxUncheckedIcon } from '@/assets/icons';

import type { FormikProps, FormikValues } from 'formik';

type TProps<Values extends FormikValues> = {
  formik: FormikProps<Values>;
  id: string;
  label: string;
  className?: string;
};

export default function FormCheckbox<Values extends FormikValues>({
  formik,
  id,
  label,
  className,
}: TProps<Values>) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name={id}
          onChange={formik.handleChange}
          checked={formik.values[id]}
          className="peer absolute z-10 h-5 w-5 cursor-pointer opacity-0"
        />

        <span
          className={`block h-5 w-5 peer-focus-visible:outline ${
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

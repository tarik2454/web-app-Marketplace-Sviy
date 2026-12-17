import React from 'react';

import type { TNewAdFormValues } from '../../_types/new-ad-form';
import type { FormikProps } from 'formik';

type TCheckboxFormProps = {
  name: 'delivery_methods' | 'payment_methods';
  labelText: string; // текст для відображення
  value: string; // значення для валідації
  formik: FormikProps<TNewAdFormValues>;
  className?: string;
  id?: string;
  disabled?: boolean;
  showError?: boolean;
};

export default function CheckboxForm({
  name,
  labelText,
  value, // новий пропс для значення валідації
  formik,
  className,
  id,
  disabled = false,
  showError = true,
}: TCheckboxFormProps) {
  const error = formik.touched[name] && formik.errors[name];
  const controlId = id ?? `${name}-${value}`;
  const errorId = `${controlId}-error`;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const isChecked = e.target.checked;
    let updatedValues = Array.isArray(formik.values[name])
      ? [...formik.values[name]]
      : [];

    if (isChecked) {
      updatedValues.push(value); // використовуємо value для валідації
    } else {
      updatedValues = updatedValues.filter((item) => item !== value); // використовуємо value для видалення
    }

    void formik.setFieldValue(name, updatedValues);
  }

  return (
    <div className={`flex items-center ${className}`}>
      <span>
        <label htmlFor={controlId}>
          <input
            id={controlId}
            name={name}
            type="checkbox"
            checked={formik.values[name]?.includes(value)} // перевірка за value
            onChange={handleChange}
            onBlur={formik.handleBlur}
            disabled={disabled}
            aria-describedby={showError && error ? errorId : undefined}
            aria-invalid={Boolean(showError && error)}
            className="mr-2"
          />
          <span className="text-[16px]">{labelText}</span>
        </label>
        {showError && typeof error === 'string' && (
          <p id={errorId} className="error" aria-live="polite">
            {error}
          </p>
        )}
      </span>
    </div>
  );
}

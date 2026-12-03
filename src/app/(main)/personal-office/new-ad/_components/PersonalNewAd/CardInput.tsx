import { useId } from 'react';
import type { FormikProps } from 'formik';

import type { NewAdFormValues } from '../../_types';

type Props = {
  name: 'payment_card';
  label?: React.ReactNode;
  formik: FormikProps<NewAdFormValues>;
  disabled?: boolean;
  required?: boolean;
};

const CardInput = ({
  name,
  label,
  formik,
  disabled = false,
  required = false,
}: Props) => {
  const generatedId = useId();
  const inputId = `${name}-${generatedId}`;
  const errorId = `${inputId}-error`;
  const error = formik.touched[name] && formik.errors[name];
  const value = String(formik.values[name] ?? '');

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 16);
    formik.setFieldValue(name, digits);
  };

  return (
    <div className="relative h-auto flex flex-col w-full">
      {label && (
        <label htmlFor={inputId} className="mt-4 mb-2 text-gray-600">
          {label}
        </label>
      )}
      <div
        className={`flex p-4 gap-2 relative ${
          error ? 'border-red-600' : 'border-gray-300'
        } border-[1px] bg-white rounded-[20px] focus-within:ring-2 focus-within:ring-blue-700`}
      >
        <input
          id={inputId}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          maxLength={16}
          placeholder="0000 0000 0000 0000"
          value={value}
          onChange={handleChange}
          onBlur={formik.handleBlur}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          aria-required={required || undefined}
          className={`w-full outline-none ${error ? 'p-invalid' : ''}`}
        />
      </div>
      {error && (
        <p id={errorId} className="error text-red-600" aria-live="polite">
          {String(error)}
        </p>
      )}
    </div>
  );
};

export default CardInput;

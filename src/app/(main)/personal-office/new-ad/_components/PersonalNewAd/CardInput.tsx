import { useId } from 'react';

import type { TNewAdFormValues } from '../../_types/new-ad-form';
import type { FormikProps } from 'formik';

type TProps = {
  name: 'payment_card';
  label?: React.ReactNode;
  formik: FormikProps<TNewAdFormValues>;
  disabled?: boolean;
  required?: boolean;
};

const CardInput = ({
  name,
  label,
  formik,
  disabled = false,
  required = false,
}: TProps) => {
  const generatedId = useId();
  const inputId = `${name}-${generatedId}`;
  const errorId = `${inputId}-error`;
  const error = formik.touched[name] && formik.errors[name];
  const value = String(formik.values[name] ?? '');

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 16);
    void formik.setFieldValue(name, digits);
  };

  return (
    <div className="relative flex h-auto w-full flex-col">
      {label && (
        <label htmlFor={inputId} className="mb-2 mt-4 text-gray-600">
          {label}
        </label>
      )}
      <div
        className={`relative flex gap-2 p-4 ${
          error ? 'border-red-600' : 'border-gray-300'
        } rounded-[20px] border-[1px] bg-white focus-within:ring-2 focus-within:ring-blue-700`}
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

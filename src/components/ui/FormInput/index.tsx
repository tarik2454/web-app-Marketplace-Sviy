'use client';

import type { FormikProps, FormikValues } from 'formik';
import { useEffect, useId, useRef, useState } from 'react';
import { EyeIcon, EyeOffIcon } from '@/assets/icons';
import { twMerge } from 'tailwind-merge';

type Props<Values extends FormikValues> = {
  name: string;
  label?: React.ReactNode;
  inputType?: 'password' | 'text' | 'email' | 'number' | 'textarea' | 'tel';
  formik: FormikProps<Values>;
  placeholder?: string;
  inputIcon?: React.ReactNode;
  classNameLogin?: string;
  stylesInputWrapper?: string;
  id?: string;
  readOnly?: boolean;
  textAreaStyle?: string;
  ariaLabel?: string;
  disabled?: boolean;
  required?: boolean;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
};

export default function FormInput<Values extends FormikValues>({
  name,
  label,
  inputType = 'text',
  formik,
  placeholder,
  inputIcon,
  classNameLogin,
  stylesInputWrapper,
  textAreaStyle,
  id,
  readOnly = false,
  ariaLabel,
  disabled = false,
  required = false,
  autoComplete,
  inputMode,
}: Props<Values>) {
  const [inputTypePass, setInputTypePass] = useState(inputType);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const generatedId = useId();
  const PasswordIcon = inputTypePass === 'password' ? EyeIcon : EyeOffIcon;
  const fieldId = id ?? `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const fieldProps = formik.getFieldProps(name);
  const fieldMeta = formik.getFieldMeta(name);
  const error = fieldMeta.touched && fieldMeta.error;

  useEffect(() => {
    if (inputType === 'textarea' && textAreaRef.current) {
      textAreaRef.current.style.height = 'auto';
      if (textAreaRef.current.scrollHeight > 0) {
        textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`;
      }
    }
  }, [fieldMeta.value, inputType]);

  const eyeButtonHandler = () => {
    setInputTypePass(inputTypePass === 'password' ? 'text' : 'password');
  };

  return (
    <div className="relative h-auto flex flex-col w-full">
      {label ? (
        <label
          htmlFor={fieldId}
          className={`ml-4 md:text-base sm:text-sm ${classNameLogin}`}
        >
          {label}
        </label>
      ) : null}

      <div
        className={twMerge(
          `flex px-4 py-3 gap-2 relative border-[1px] bg-white rounded-default focus-within:ring-2 focus-within:ring-blue-700 ${error ? 'border-red-800' : 'border-blue-200'}`,
          stylesInputWrapper
        )}
      >
        {inputType === 'textarea' ? (
          <textarea
            id={fieldId}
            {...fieldProps}
            ref={textAreaRef}
            placeholder={placeholder}
            aria-label={label ? undefined : ariaLabel ?? name}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            aria-required={required || undefined}
            disabled={disabled}
            required={required}
            className={`${textAreaStyle} w-full min-h-6 outline-none flex-grow order-2`}
          />
        ) : (
          <input
            id={fieldId}
            {...fieldProps}
            type={inputTypePass}
            placeholder={placeholder}
            aria-label={label ? undefined : ariaLabel ?? name}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            aria-required={required || undefined}
            className={twMerge(
              'order-2 h-6 w-full flex-grow outline-none',
              textAreaStyle,
              readOnly && 'text-gray-600'
            )}
            pattern={inputType === 'number' ? '[0-9]*' : undefined}
            readOnly={readOnly}
            disabled={disabled}
            required={required}
            inputMode={inputMode}
            autoComplete={autoComplete}
          />
        )}

        {inputIcon && (
          <span className="text-gray-400 order-1">
            {inputIcon}
          </span>
        )}

        {inputType === 'password' && (
          <button
            onClick={eyeButtonHandler}
            type="button"
            aria-label={
              inputTypePass === 'password' ? 'Показати пароль' : 'Приховати пароль'
            }
          >
            <PasswordIcon />
          </button>
        )}

      </div>

      {error && (
        <p id={errorId} className="error" aria-live="polite">
          {String(error)}
        </p>
      )}
    </div>
  );
}

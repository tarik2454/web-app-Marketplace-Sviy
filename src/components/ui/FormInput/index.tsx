'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { twMerge } from 'tailwind-merge';

import { EyeIcon, EyeOffIcon } from '@/assets/icons';

import type { FormikProps, FormikValues } from 'formik';

type TProps<Values extends FormikValues> = {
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
}: TProps<Values>) {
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

  const isTextarea = inputType === 'textarea';
  const accessibleLabel = label ? undefined : (ariaLabel ?? name);
  const describedBy = error ? errorId : undefined;

  return (
    <div className="relative flex h-auto w-full flex-col">
      {label && (
        <label
          htmlFor={fieldId}
          className={`ml-4 sm:text-sm md:text-base ${classNameLogin}`}
        >
          {label}
        </label>
      )}

      <div
        className={twMerge(
          `relative flex gap-2 rounded-default border-[1px] bg-surface px-4 py-3 focus-within:ring-2 focus-within:ring-brand ${error ? 'border-red-800' : 'border-line-light'}`,
          stylesInputWrapper
        )}
      >
        {isTextarea && (
          <textarea
            id={fieldId}
            {...fieldProps}
            ref={textAreaRef}
            placeholder={placeholder}
            aria-label={accessibleLabel}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            aria-required={required || undefined}
            disabled={disabled}
            required={required}
            className={`${textAreaStyle} order-2 min-h-6 w-full flex-grow outline-none`}
          />
        )}
        {!isTextarea && (
          <input
            id={fieldId}
            {...fieldProps}
            type={inputTypePass}
            placeholder={placeholder}
            aria-label={accessibleLabel}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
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
          <span className="order-1 text-gray-400">{inputIcon}</span>
        )}

        {inputType === 'password' && (
          <button
            onClick={eyeButtonHandler}
            type="button"
            aria-label={
              inputTypePass === 'password'
                ? 'Показати пароль'
                : 'Приховати пароль'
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

import Select, { type StylesConfig } from 'react-select';
import { twMerge } from 'tailwind-merge';

import type { TSelectOption } from '@/types/select-option';

import type { TNewAdFormValues } from '../../_types/new-ad-form';
import type { FormikProps } from 'formik';

type TProps = {
  options: TSelectOption[];
  placeholder: string;
  id: string;
  name: keyof TNewAdFormValues;
  dropdownName?: string;
  formik: FormikProps<TNewAdFormValues>;
  wrapperClassName?: string;
  stylesInput?: string;
  controlClassName?: string;
  optionClassName?: string;
  menuClassName?: string;
  dropdownIndicatorClassName?: string;
  onChange: (selectedOption: TSelectOption | null) => void;
  disabled?: boolean;
  required?: boolean;
};

export default function DropDownForm({
  options,
  placeholder,
  id,
  name,
  formik,
  dropdownName,
  wrapperClassName,
  stylesInput,
  controlClassName,
  optionClassName,
  menuClassName,
  dropdownIndicatorClassName,
  onChange,
  disabled = false,
  required = false,
}: TProps) {
  const error = formik.touched[name] && formik.errors[name];
  const errorId = `${id}-error`;
  const selectedOption =
    options.find(
      (option) => option.value === String(formik.values[name] ?? '')
    ) ?? null;

  const customStyles: StylesConfig<TSelectOption, false> = {
    placeholder: (provided) => ({
      ...provided,
      color: selectedOption ? '#000000' : '#9E9E9E',
    }),
    singleValue: (provided) => ({
      ...provided,
      color: '#000000',
    }),
  };

  const handleChange = (option: TSelectOption | null) => {
    onChange(option);
  };

  return (
    <div className={twMerge('mt-0 flex flex-col', wrapperClassName)}>
      {dropdownName && <label htmlFor={id}>{dropdownName}</label>}

      <div
        className={twMerge(
          'rounded-default border-[1px] border-slate-300 bg-white px-4 py-1',
          stylesInput
        )}
      >
        <Select
          inputId={id}
          instanceId={id}
          classNames={{
            control: () => twMerge('font-lato', controlClassName),
            menu: () =>
              twMerge(
                'w-full mt-[14px] bg-neutral-50 border-x-[1px] border-b-[1px] border-slate-300 rounded-default overflow-hidden absolute -right-[16px] xl:overflow-auto',
                menuClassName
              ),
            option: () =>
              twMerge(
                'px-5 py-2 bg-neutral-50 font-lato border-b-[1px] border-slate-300 last-of-type:border-b-0',
                optionClassName
              ),
            dropdownIndicator: () =>
              twMerge('text-[#212121] font-thin', dropdownIndicatorClassName),
          }}
          unstyled={true}
          options={options}
          styles={customStyles}
          placeholder={placeholder}
          value={selectedOption}
          onChange={handleChange}
          onBlur={() => formik.setFieldTouched(name, true)}
          isDisabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          aria-required={required || undefined}
        />
      </div>
      {error && (
        <p id={errorId} className="error" aria-live="polite">
          {String(error)}
        </p>
      )}
    </div>
  );
}

import Select from 'react-select';
import { twMerge } from 'tailwind-merge';
import type { FormikProps } from 'formik';

import type { NewAdFormValues } from '../../_types';

type SelectOption = { value: string; label: string };

type Props = {
  options: SelectOption[];
  placeholder: string;
  id: string;
  name: keyof NewAdFormValues;
  dropdownName?: string;
  formik: FormikProps<NewAdFormValues>;
  wrapperClassName?: string;
  stylesInput?: string;
  controlClassName?: string;
  optionClassName?: string;
  menuClassName?: string;
  dropdownIndicatorClassName?: string;
  onChange: (selectedOption: SelectOption | null) => void;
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
}: Props) {
  const error = formik.touched[name] && formik.errors[name];
  const errorId = `${id}-error`;
  const selectedOption =
    options.find(option => option.value === String(formik.values[name] ?? '')) ??
    null;

  const customStyles = {
    placeholder: (provided: any) => ({
      ...provided,
      color: selectedOption ? '#000000' : '#9E9E9E',
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: '#000000',
    }),
  };

  const handleChange = (option: SelectOption | null) => {
    onChange(option);
  };

  return (
    <div className={twMerge('flex flex-col mt-0', wrapperClassName)}>
      {dropdownName ? <label htmlFor={id}>{dropdownName}</label> : null}

      <div
        className={twMerge(
          'px-4 py-1 border-[1px] border-slate-300 rounded-default bg-white',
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

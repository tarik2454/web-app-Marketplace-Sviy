'use client';

import Select from 'react-select';
import { twMerge } from 'tailwind-merge';

import type { TSelectOption } from '@/types/select-option';

type TProps = {
  options: TSelectOption[];
  placeholder: string;
  id: string;
  dropdownName?: string;
  wrapperClassName?: string;
  stylesInput?: string;
  controlClassName?: string;
  optionClassName?: string;
  menuClassName?: string;
  dropdownIndicatorClassName?: string;
  value?: string | null;
  onChange?: (option: TSelectOption | null) => void;
};

export default function Dropdown({
  options,
  placeholder,
  id,
  dropdownName,
  wrapperClassName,
  stylesInput,
  controlClassName,
  optionClassName,
  menuClassName,
  dropdownIndicatorClassName,
  value,
  onChange,
}: TProps) {
  const selectedOption =
    value === undefined
      ? undefined
      : (options.find((option) => option.value === value) ?? null);

  return (
    <div className={twMerge('mt-0 flex flex-col gap-4', wrapperClassName)}>
      {dropdownName && <label htmlFor={id}>{dropdownName}</label>}

      <div
        className={twMerge(
          'rounded-default border-[1px] border-slate-300 bg-white px-4 py-1',
          stylesInput
        )}
      >
        <Select
          classNames={{
            control: () => {
              return twMerge('font-lato', controlClassName);
            },
            menu: () => {
              return twMerge(
                'w-full mt-[14px] bg-neutral-50 border-x-[1px] border-b-[1px] border-slate-300 rounded-default overflow-hidden absolute -left-[16px] xl:overflow-auto',
                menuClassName
              );
            },
            option: () => {
              return twMerge(
                'px-5 py-2 bg-neutral-50 font-lato border-b-[1px] border-slate-300 last-of-type:border-b-0',
                optionClassName
              );
            },

            dropdownIndicator: () => {
              return twMerge(
                'text-[#212121] font-thin',
                dropdownIndicatorClassName
              );
            },
          }}
          unstyled={true}
          options={options}
          placeholder={placeholder}
          inputId={id}
          instanceId={id}
          value={selectedOption}
          onChange={onChange}
        />
      </div>
    </div>
  );
}

'use client';

import type { TCatalogCategory } from '@/types/catalogue';

import DropDownForm from './DropDownForm';

import type { TNewAdFormValues } from '../../_types/new-ad-form';
import type { FormikProps } from 'formik';

type TCatalogFormProps = {
  formik: FormikProps<TNewAdFormValues>;
  catalogData: TCatalogCategory[];
  disabled?: boolean;
};

export default function CatalogForm({
  formik,
  catalogData,
  disabled = false,
}: TCatalogFormProps) {
  const selectedCategory = catalogData.find(
    (category) => category.id === Number(formik.values.category)
  );
  const subCategories = selectedCategory?.sub_categories ?? [];
  const selectedSubCategory = subCategories.find(
    (category) => category.id === Number(formik.values.subCategory)
  );
  const subSubCategories = selectedSubCategory?.sub_categories ?? [];

  return (
    <fieldset className="mb-6 mt-6" disabled={disabled}>
      <legend className="mb-4 block text-xl text-gray-900">
        Категорія та підкатегорія <span className="text-red-900">*</span>
      </legend>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div>
          <label htmlFor="category-dropdown" className="sr-only">
            Категорія <span className="text-red-600">*</span>
          </label>
          <DropDownForm
            formik={formik}
            options={catalogData.map((category) => ({
              value: String(category.id),
              label: category.name,
            }))}
            name="category"
            placeholder="Оберіть категорію"
            dropdownIndicatorClassName="text-gray-600"
            wrapperClassName="w-full"
            stylesInput="py-1.5"
            id="category-dropdown"
            disabled={disabled}
            onChange={(selectedOption) => {
              void formik.setValues((currentValues) => ({
                ...currentValues,
                category: selectedOption?.value ?? '',
                subCategory: '',
                subSubCategory: '',
              }));
            }}
          />
        </div>
        <div>
          <label htmlFor="subcategory-dropdown" className="sr-only">
            Підкатегорія
          </label>
          <DropDownForm
            formik={formik}
            options={subCategories.map((category) => ({
              value: String(category.id),
              label: category.name,
            }))}
            name="subCategory"
            placeholder="Оберіть підкатегорію"
            dropdownIndicatorClassName="text-gray-600"
            wrapperClassName="w-full"
            stylesInput="py-1.5"
            id="subcategory-dropdown"
            disabled={disabled || subCategories.length === 0}
            onChange={(selectedOption) => {
              void formik.setValues((currentValues) => ({
                ...currentValues,
                subCategory: selectedOption?.value ?? '',
                subSubCategory: '',
              }));
            }}
          />
        </div>
        <div>
          <label htmlFor="subsubcategory-dropdown" className="sr-only">
            Детальніше
          </label>
          <DropDownForm
            formik={formik}
            options={subSubCategories.map((category) => ({
              value: String(category.id),
              label: category.name,
            }))}
            name="subSubCategory"
            placeholder="Оберіть субкатегорію"
            dropdownIndicatorClassName="text-gray-600"
            wrapperClassName="w-full"
            stylesInput="py-1.5"
            id="subsubcategory-dropdown"
            disabled={disabled || subSubCategories.length === 0}
            onChange={(selectedOption) =>
              formik.setFieldValue(
                'subSubCategory',
                selectedOption?.value ?? ''
              )
            }
          />
        </div>
      </div>
    </fieldset>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { useFormik } from 'formik';
import type { FormikHelpers } from 'formik';
import { toast } from 'react-toastify';

import { fetchCatalog } from '@/queries/categories';
import type { CatalogCategory } from '@/types/catalogue';
import { createAdvert, uploadAdvertPhotos } from '@/api/adverts';
import type { NewAdvertPayload } from '@/types/advert';
import ArrowButton from '@/components/ui/Buttons/ArrowButton';
import FormInput from '@/components/ui/FormInput';
import Modal from '@/components/ui/Modal';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import Section from '@/components/common/Section';

import CatalogForm from './CatalogForm';
import CardInput from './CardInput';
import CheckboxForm from './CheckboxForm';
import DropDownForm from './DropDownForm';
import InputPhoto from './InputPhotoForm';
import ModalForm from './ModalForm';
import {
  optionsAvailability,
  optionsLocation,
  optionsUnit,
} from '../../_constants/dropdown-data';
import validationSchemaNewAd from '../../_utils/validationSchemaNewAd';
import useModal from '@/hooks/useModal';
import { MAX_AD_PHOTOS } from '../../_constants';
import type { NewAdFormValues, PhotoDraft } from '../../_types';

function createInitialValues(): NewAdFormValues {
  return {
    category: '',
    subCategory: '',
    subSubCategory: '',
    name: '',
    descr: '',
    price: '',
    unit: '',
    availability: '',
    location: '',
    delivery_methods: [],
    delivery_comment: '',
    payment_methods: [],
    payment_card: '',
    payment_comment: '',
    photos: [],
  };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'string' && error.trim()) return error;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function toAdvertPayload(values: NewAdFormValues): NewAdvertPayload {
  const categoryId = Number(values.subSubCategory || values.subCategory || values.category);
  if (!Number.isSafeInteger(categoryId) || categoryId < 1) {
    throw new Error('Оберіть категорію товару.');
  }

  return {
    category: categoryId,
    name: values.name.trim(),
    descr: values.descr.trim(),
    price: values.price.trim().replace(',', '.'),
    unit: values.unit,
    availability: values.availability,
    location: values.location,
    delivery_methods: values.delivery_methods,
    delivery_comment: values.delivery_comment.trim(),
    payment_methods: values.payment_methods,
    payment_card: values.payment_methods.includes('card')
      ? values.payment_card.replace(/\D/g, '')
      : '',
    payment_comment: values.payment_comment.trim(),
  };
}

export default function PersonalNewAd() {
  const { isOpenModal, handleOpenModal, handleCloseModal } = useModal();
  const [catalogData, setCatalogData] = useState<CatalogCategory[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [createdAdvertId, setCreatedAdvertId] = useState<number | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      setCatalogData(await fetchCatalog());
    } catch (error) {
      setCatalogError(
        getErrorMessage(error, 'Не вдалося завантажити категорії товарів.')
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const formik = useFormik<NewAdFormValues>({
    initialValues: createInitialValues(),
    validationSchema: validationSchemaNewAd,
    onSubmit: async (
      values: NewAdFormValues,
      helpers: FormikHelpers<NewAdFormValues>
    ) => {
      setSubmissionError(null);

      try {
        let advertId = createdAdvertId;
        if (advertId === null) {
          const createdAdvert = await createAdvert(toAdvertPayload(values));
          advertId = createdAdvert.id;
          setCreatedAdvertId(advertId);
        }

        const photosToUpload = photos.filter(photo => photo.status !== 'uploaded');
        let failedUploads = 0;

        for (const photo of photosToUpload) {
          setPhotos(currentPhotos =>
            currentPhotos.map(currentPhoto =>
              currentPhoto.id === photo.id
                ? { ...currentPhoto, status: 'uploading', error: undefined }
                : currentPhoto
            )
          );

          try {
            await uploadAdvertPhotos({ photos: [photo.file], advertId });
            setPhotos(currentPhotos =>
              currentPhotos.map(currentPhoto =>
                currentPhoto.id === photo.id
                  ? { ...currentPhoto, status: 'uploaded', error: undefined }
                  : currentPhoto
              )
            );
          } catch (error) {
            failedUploads += 1;
            setPhotos(currentPhotos =>
              currentPhotos.map(currentPhoto =>
                currentPhoto.id === photo.id
                  ? {
                      ...currentPhoto,
                      status: 'failed',
                      error: getErrorMessage(
                        error,
                        'Не завантажено. Повторіть спробу.'
                      ),
                    }
                  : currentPhoto
              )
            );
          }
        }

        if (failedUploads > 0) {
          const message = `Оголошення створено, але ${failedUploads} фото не завантажено. Повторіть спробу.`;
          setSubmissionError(message);
          toast.error(message);
          return;
        }

        helpers.resetForm({ values: createInitialValues() });
        setPhotos([]);
        setCreatedAdvertId(null);
        setShowCancelConfirmation(false);
        handleOpenModal();
      } catch (error) {
        const message = getErrorMessage(
          error,
          'Не вдалося створити оголошення. Перевірте дані та спробуйте ще раз.'
        );
        setSubmissionError(message);
        toast.error(message);
      }
    },
  });

  const isLocked = createdAdvertId !== null;
  const isPickupSelected = formik.values.delivery_methods.includes('pickup');
  const isCardPaymentSelected = formik.values.payment_methods.includes('card');
  const deliveryError =
    formik.touched.delivery_methods && formik.errors.delivery_methods;
  const paymentError =
    formik.touched.payment_methods && formik.errors.payment_methods;
  const photoValidationError =
    formik.touched.photos && typeof formik.errors.photos === 'string'
      ? formik.errors.photos
      : undefined;

  const handleAddPhoto = (photo: PhotoDraft) => {
    if (photos.length >= MAX_AD_PHOTOS) {
      URL.revokeObjectURL(photo.previewUrl);
      return;
    }
    const updatedPhotos = [...photos, photo];
    setPhotos(updatedPhotos);
    void formik.setFieldValue(
      'photos',
      updatedPhotos.map(item => item.file)
    );
  };

  const handleRemovePhoto = (photoId: string) => {
    const updatedPhotos = photos.filter(photo => photo.id !== photoId);
    setPhotos(updatedPhotos);
    void formik.setFieldValue(
      'photos',
      updatedPhotos.map(item => item.file)
    );
  };

  const handleCancel = () => {
    if (isLocked || formik.isSubmitting) return;
    setShowCancelConfirmation(true);
    handleOpenModal();
  };

  const handleDiscardDraft = () => {
    formik.resetForm({ values: createInitialValues() });
    setPhotos([]);
    setSubmissionError(null);
    setShowCancelConfirmation(false);
    handleCloseModal();
  };

  return (
    <Section className="pt-0 pb-[80px] md:pb-[104px] xl:pb-[164px]">
      <div className="mx-auto w-full px-4 md:px-8 xl:ml-20 xl:mr-0 xl:w-[1303px] xl:px-0">
        <form noValidate onSubmit={formik.handleSubmit}>
          <div className="flex min-w-0 flex-col gap-6 xl:flex-row xl:items-start">
            <fieldset
              disabled={isLocked || formik.isSubmitting}
              className="min-w-0 flex-1"
            >
              <FormInput
                formik={formik}
                name="name"
                placeholder="Назва оголошення"
                label={
                  <>
                    Назва оголошення <span className="text-red-900">*</span>
                  </>
                }
                inputType="text"
                required
                classNameLogin="!text-xl mb-4 !ml-0"
              />
              <CatalogForm
                formik={formik}
                catalogData={catalogData}
                disabled={isLocked || formik.isSubmitting}
              />
              {catalogLoading && (
                <p className="mb-4 text-sm text-gray-600" role="status">
                  Завантажуємо категорії…
                </p>
              )}
              {catalogError && (
                <div className="mb-4 flex flex-wrap items-center gap-3" role="alert">
                  <p className="text-sm text-red-700">{catalogError}</p>
                  <button
                    type="button"
                    className="text-sm text-blue-800 underline"
                    onClick={() => void loadCatalog()}
                  >
                    Спробувати ще раз
                  </button>
                </div>
              )}
              <FormInput
                formik={formik}
                name="descr"
                placeholder="Додайте важливі деталі про товар"
                label={
                  <>
                    Опис товару <span className="text-red-900">*</span>
                  </>
                }
                inputType="textarea"
                required
                classNameLogin="!text-xl mb-4 !ml-0"
                textAreaStyle="h-auto resize-none overflow-hidden"
              />

              <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                <FormInput
                  formik={formik}
                  name="price"
                  placeholder="Вартість"
                  label={
                    <>
                      Вартість <span className="text-red-900">*</span>
                    </>
                  }
                  inputType="text"
                  inputMode="decimal"
                  required
                  classNameLogin="!text-xl mb-4 !ml-0"
                />
                <div>
                  <label
                    htmlFor="unit-dropdown"
                    className="mb-4 block text-xl text-gray-900"
                  >
                    Одиниця
                  </label>
                  <DropDownForm
                    formik={formik}
                    name="unit"
                    options={optionsUnit}
                    stylesInput="py-1.5"
                    placeholder="Оберіть одиницю"
                    dropdownIndicatorClassName="text-gray-600"
                    menuClassName="text-gray-900"
                    wrapperClassName="text-gray-600"
                    id="unit-dropdown"
                    disabled={isLocked || formik.isSubmitting}
                    onChange={selectedOption =>
                      formik.setFieldValue(
                        'unit',
                        selectedOption ? selectedOption.value : ''
                      )
                    }
                  />
                </div>
                <div>
                  <label
                    htmlFor="availability-dropdown"
                    className="mb-4 block text-xl text-gray-900"
                  >
                    Наявність <span className="text-red-900">*</span>
                  </label>
                  <DropDownForm
                    formik={formik}
                    name="availability"
                    options={optionsAvailability}
                    placeholder="Оберіть наявність"
                    stylesInput="py-1.5"
                    dropdownIndicatorClassName="text-gray-600"
                    id="availability-dropdown"
                    required
                    disabled={isLocked || formik.isSubmitting}
                    onChange={selectedOption =>
                      formik.setFieldValue(
                        'availability',
                        selectedOption ? selectedOption.value : ''
                      )
                    }
                  />
                </div>
              </div>

              <div className="mb-6">
                <label
                  htmlFor="location-dropdown"
                  className="mb-4 block text-xl text-gray-900"
                >
                  Місце розташування товару{' '}
                  <span className="text-red-900">*</span>
                </label>
                <DropDownForm
                  formik={formik}
                  name="location"
                  options={optionsLocation}
                  placeholder="Оберіть місце розташування"
                  dropdownIndicatorClassName="text-gray-600"
                  stylesInput="py-1.5"
                  id="location-dropdown"
                  required
                  disabled={isLocked || formik.isSubmitting}
                  onChange={selectedOption =>
                    formik.setFieldValue(
                      'location',
                      selectedOption ? selectedOption.value : ''
                    )
                  }
                />
              </div>

              <fieldset className="mb-6" disabled={isLocked || formik.isSubmitting}>
                <legend className="mb-4 text-xl">
                  Доставка <span className="text-red-900">*</span>
                </legend>
                <div className="flex flex-wrap gap-x-8 gap-y-3 md:gap-x-12">
                  <CheckboxForm
                    name="delivery_methods"
                    labelText="Самовивіз"
                    value="pickup"
                    formik={formik}
                    showError={false}
                  />
                  <CheckboxForm
                    name="delivery_methods"
                    labelText="Нова Пошта"
                    value="nova_post"
                    formik={formik}
                    showError={false}
                  />
                  <CheckboxForm
                    name="delivery_methods"
                    labelText="Кур’єр"
                    value="courier"
                    formik={formik}
                    showError={false}
                  />
                </div>
                {typeof deliveryError === 'string' && (
                  <p className="error mt-2" role="alert">
                    {deliveryError}
                  </p>
                )}
                {isPickupSelected && (
                  <div className="mt-4 max-w-[487px]">
                    <FormInput
                      formik={formik}
                      name="delivery_comment"
                      placeholder="Наприклад, Львів"
                      label="Місто для самовивозу"
                      inputType="text"
                      classNameLogin="!ml-0 mb-2"
                    />
                  </div>
                )}
              </fieldset>

              <fieldset
                className="mb-4"
                disabled={isLocked || formik.isSubmitting}
              >
                <legend className="mb-4 text-xl">Оплата</legend>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <CheckboxForm
                      name="payment_methods"
                      labelText="На картку продавця"
                      value="card"
                      formik={formik}
                      showError={false}
                    />
                    {isCardPaymentSelected && (
                      <CardInput
                        name="payment_card"
                        label={
                          <>
                            Номер картки{' '}
                            <span className="text-red-900">*</span>
                          </>
                        }
                        formik={formik}
                        required
                      />
                    )}
                  </div>
                  <div>
                    <CheckboxForm
                      name="payment_methods"
                      labelText="Оплата під час отримання товару"
                      value="cash"
                      formik={formik}
                      showError={false}
                    />
                    <div className="mt-4">
                      <FormInput
                        formik={formik}
                        name="payment_comment"
                        placeholder="Додаткові умови оплати"
                        label="Коментар"
                        inputType="textarea"
                        classNameLogin="!ml-0 mb-2"
                        textAreaStyle="h-auto"
                      />
                    </div>
                  </div>
                </div>
                {typeof paymentError === 'string' && (
                  <p className="error mt-2" role="alert">
                    {paymentError}
                  </p>
                )}
              </fieldset>
            </fieldset>

            <div className="w-full min-w-0 xl:w-[325px] xl:shrink-0">
              <InputPhoto
                photos={photos}
                onAddPhoto={handleAddPhoto}
                onRemovePhoto={handleRemovePhoto}
                disabled={formik.isSubmitting || isLocked}
                validationError={photoValidationError}
              />
            </div>
          </div>

          {submissionError && (
            <p className="mb-4 mt-2 text-sm text-red-700" role="alert">
              {submissionError}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <OrangeButton
              cssSettings="text-white"
              type="submit"
              disabled={formik.isSubmitting || catalogLoading}
            >
              {formik.isSubmitting
                ? 'Зачекайте…'
                : isLocked
                  ? 'Повторити завантаження фото'
                  : 'Опублікувати'}
            </OrangeButton>
            {!isLocked && !formik.isSubmitting && (
              <ArrowButton
                type="button"
                onClick={handleCancel}
                cssSettings="sm:px-2 md:py-2.5 md:px-8"
                svgCssSettings="sm:hidden md:block"
              >
                Скасувати
              </ArrowButton>
            )}
          </div>
        </form>

        <Modal
          stylesWrapper="!pt-[48px]"
          isOpen={isOpenModal}
          onClose={handleCloseModal}
          ariaLabel={
            showCancelConfirmation
              ? 'Підтвердження скасування оголошення'
              : 'Оголошення додано'
          }
        >
          <ModalForm
            handleClose={handleCloseModal}
            isDeleteModal={!showCancelConfirmation}
            handleDelete={handleDiscardDraft}
          />
        </Modal>
      </div>
    </Section>
  );
}

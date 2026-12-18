'use client';

import { useEffect, useState } from 'react';

import { useFormik } from 'formik';
import { toast } from 'react-toastify';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import ArrowButton from '@/components/ui/Buttons/ArrowButton';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import FormInput from '@/components/ui/FormInput';
import Modal from '@/components/ui/Modal';
import {
  CASH_ON_DELIVERY_LABEL,
  PICKUP_LABEL,
} from '@/constants/transaction-labels';
import useModal from '@/hooks/useModal';
import { useBuyer } from '@/providers/BuyerProvider';
import { createAdvert, uploadAdvertPhotos } from '@/server/adverts';
import { fetchCatalog } from '@/server/categories';
import type { TNewAdvertPayload } from '@/types/advert';
import type { TCatalogCategory } from '@/types/catalogue';

import CardInput from './CardInput';
import CatalogForm from './CatalogForm';
import CheckboxForm from './CheckboxForm';
import DropDownForm from './DropDownForm';
import InputPhoto from './InputPhotoForm';
import ModalForm from './ModalForm';
import {
  AD_PHOTO_UPLOAD_ERROR,
  MAX_AD_PHOTOS,
} from '../../_constants/ad-photo';
import {
  optionsAvailability,
  optionsLocation,
  optionsUnit,
} from '../../_constants/dropdown-data';
import {
  NEW_AD_DELIVERY_METHODS,
  NEW_AD_PAYMENT_METHODS,
} from '../../_constants/form-options';
import validationSchemaNewAd from '../../_utils/validationSchemaNewAd';

import type { TNewAdFormValues } from '../../_types/new-ad-form';
import type { TPhotoDraft } from '../../_types/photo';
import type { FormikHelpers } from 'formik';

type TCatalogResult =
  | { attempt: number; status: 'ready'; categories: TCatalogCategory[] }
  | { attempt: number; status: 'error'; message: string };

function createInitialValues(): TNewAdFormValues {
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

function toAdvertPayload(values: TNewAdFormValues): TNewAdvertPayload {
  const categoryId = Number(
    values.subSubCategory || values.subCategory || values.category
  );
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
    payment_card: values.payment_methods.includes(NEW_AD_PAYMENT_METHODS.card)
      ? values.payment_card.replace(/\D/g, '')
      : '',
    payment_comment: values.payment_comment.trim(),
  };
}

export default function PersonalNewAd() {
  const { invalidateCatalogue } = useBuyer();
  const { isOpenModal, handleOpenModal, handleCloseModal } = useModal();
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [catalogResult, setCatalogResult] = useState<TCatalogResult | null>(
    null
  );
  const [photos, setPhotos] = useState<TPhotoDraft[]>([]);
  const [initialValues] = useState(createInitialValues);
  const [createdAdvertId, setCreatedAdvertId] = useState<number | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);

  const updatePhotoStatus = (
    id: string,
    status: TPhotoDraft['status'],
    error?: string
  ) => {
    setPhotos((currentPhotos) =>
      currentPhotos.map((photo) => {
        if (photo.id !== id) return photo;
        return { ...photo, status, error };
      })
    );
  };

  const resetDraft = (
    resetForm: FormikHelpers<TNewAdFormValues>['resetForm']
  ) => {
    resetForm({ values: createInitialValues() });
    setPhotos([]);
    setSubmissionError(null);
    setShowCancelConfirmation(false);
  };

  useEffect(() => {
    let active = true;

    void fetchCatalog()
      .then((categories) => {
        if (active)
          setCatalogResult({
            attempt: catalogAttempt,
            status: 'ready',
            categories,
          });
      })
      .catch((error) => {
        if (!active) return;
        setCatalogResult({
          attempt: catalogAttempt,
          status: 'error',
          message: getErrorMessage(
            error,
            'Не вдалося завантажити категорії товарів.'
          ),
        });
      });

    return () => {
      active = false;
    };
  }, [catalogAttempt]);

  const currentCatalog =
    catalogResult?.attempt === catalogAttempt ? catalogResult : null;
  const catalogData =
    currentCatalog?.status === 'ready' ? currentCatalog.categories : [];
  const catalogLoading = currentCatalog === null;
  const catalogError =
    currentCatalog?.status === 'error' ? currentCatalog.message : null;

  const formik = useFormik<TNewAdFormValues>({
    initialValues,
    validationSchema: validationSchemaNewAd,
    onSubmit: async (
      values: TNewAdFormValues,
      helpers: FormikHelpers<TNewAdFormValues>
    ) => {
      setSubmissionError(null);

      try {
        let advertId = createdAdvertId;
        if (advertId === null) {
          const createdAdvert = await createAdvert(toAdvertPayload(values));
          advertId = createdAdvert.id;
          setCreatedAdvertId(advertId);
          invalidateCatalogue();
        }

        const photosToUpload = photos.filter(
          (photo) => photo.status !== 'uploaded'
        );
        let failedUploads = 0;

        for (const photo of photosToUpload) {
          updatePhotoStatus(photo.id, 'uploading');

          try {
            await uploadAdvertPhotos({ photos: [photo.file], advertId });
            invalidateCatalogue();
            updatePhotoStatus(photo.id, 'uploaded');
          } catch (error) {
            failedUploads += 1;
            updatePhotoStatus(
              photo.id,
              'failed',
              getErrorMessage(error, AD_PHOTO_UPLOAD_ERROR)
            );
          }
        }

        if (failedUploads > 0) {
          const message = `Оголошення створено, але ${failedUploads} фото не завантажено. Повторіть спробу.`;
          setSubmissionError(message);
          toast.error(message);
          return;
        }

        resetDraft(helpers.resetForm);
        setCreatedAdvertId(null);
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
  let submitLabel = 'Опублікувати';
  if (formik.isSubmitting) {
    submitLabel = 'Зачекайте…';
  } else if (isLocked) {
    submitLabel = 'Повторити завантаження фото';
  }
  const isPickupSelected = formik.values.delivery_methods.includes(
    NEW_AD_DELIVERY_METHODS.pickup
  );
  const isCardPaymentSelected = formik.values.payment_methods.includes(
    NEW_AD_PAYMENT_METHODS.card
  );
  const deliveryError =
    formik.touched.delivery_methods && formik.errors.delivery_methods;
  const paymentError =
    formik.touched.payment_methods && formik.errors.payment_methods;
  const photoValidationError =
    formik.touched.photos && typeof formik.errors.photos === 'string'
      ? formik.errors.photos
      : undefined;

  const updatePhotos = (updatedPhotos: TPhotoDraft[]) => {
    setPhotos(updatedPhotos);
    void formik.setFieldValue(
      'photos',
      updatedPhotos.map((item) => item.file)
    );
  };

  const handleAddPhoto = (photo: TPhotoDraft) => {
    if (photos.length >= MAX_AD_PHOTOS) {
      URL.revokeObjectURL(photo.previewUrl);
      return;
    }
    updatePhotos([...photos, photo]);
  };

  const handleRemovePhoto = (photoId: string) => {
    updatePhotos(photos.filter((photo) => photo.id !== photoId));
  };

  const handleCancel = () => {
    if (isLocked || formik.isSubmitting) return;
    setShowCancelConfirmation(true);
    handleOpenModal();
  };

  const handleDiscardDraft = () => {
    resetDraft(formik.resetForm);
    handleCloseModal();
  };

  return (
    <Section className="pb-20 pt-0 md:pb-[104px] md:pt-0 xl:pb-[164px] xl:pt-0">
      <Container>
        <form noValidate onSubmit={formik.handleSubmit}>
          <div className="flex min-w-0 flex-col gap-6 md:gap-10 xl:-mr-[23px] xl:flex-row xl:items-start xl:gap-6">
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
                <div
                  className="mb-4 flex flex-wrap items-center gap-3"
                  role="alert"
                >
                  <p className="text-sm text-red-700">{catalogError}</p>
                  <button
                    type="button"
                    className="text-sm text-blue-800 underline"
                    onClick={() => setCatalogAttempt((attempt) => attempt + 1)}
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
                textAreaStyle="min-h-[440px] resize-none overflow-hidden md:min-h-[258px] xl:min-h-[232px]"
              />

              <div className="my-6 grid grid-cols-1 gap-6 md:my-10 md:grid-cols-3">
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
                    onChange={(selectedOption) =>
                      formik.setFieldValue('unit', selectedOption?.value ?? '')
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
                    onChange={(selectedOption) =>
                      formik.setFieldValue(
                        'availability',
                        selectedOption?.value ?? ''
                      )
                    }
                  />
                </div>
              </div>

              <div className="mb-6 md:mb-10">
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
                  onChange={(selectedOption) =>
                    formik.setFieldValue(
                      'location',
                      selectedOption?.value ?? ''
                    )
                  }
                />
              </div>

              <fieldset
                className="mb-6 md:mb-10"
                disabled={isLocked || formik.isSubmitting}
              >
                <legend className="mb-4 text-xl">
                  Доставка <span className="text-red-900">*</span>
                </legend>
                <div className="flex flex-wrap gap-x-8 gap-y-3 md:gap-x-12">
                  <CheckboxForm
                    name="delivery_methods"
                    labelText={PICKUP_LABEL}
                    value={NEW_AD_DELIVERY_METHODS.pickup}
                    formik={formik}
                    showError={false}
                  />
                  <CheckboxForm
                    name="delivery_methods"
                    labelText="Нова Пошта"
                    value={NEW_AD_DELIVERY_METHODS.novaPost}
                    formik={formik}
                    showError={false}
                  />
                  <CheckboxForm
                    name="delivery_methods"
                    labelText="Кур’єр"
                    value={NEW_AD_DELIVERY_METHODS.courier}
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
                      value={NEW_AD_PAYMENT_METHODS.card}
                      formik={formik}
                      showError={false}
                    />
                    {isCardPaymentSelected && (
                      <CardInput
                        name="payment_card"
                        label={
                          <>
                            Номер картки <span className="text-red-900">*</span>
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
                      labelText={CASH_ON_DELIVERY_LABEL}
                      value={NEW_AD_PAYMENT_METHODS.cash}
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

          <div className="mt-8 flex flex-wrap gap-4 md:mt-10">
            <OrangeButton
              cssSettings="text-white"
              type="submit"
              disabled={formik.isSubmitting || catalogLoading}
            >
              {submitLabel}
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
      </Container>
    </Section>
  );
}

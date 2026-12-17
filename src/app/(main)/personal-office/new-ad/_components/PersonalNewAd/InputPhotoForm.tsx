import React, { useEffect, useRef, useState } from 'react';

import Image from 'next/image';

import AddImage from '@/assets/images/add-image.png';

import {
  AD_PHOTO_ACCEPT,
  AD_PHOTO_FORMAT_ERROR,
  AD_PHOTO_UPLOAD_ERROR,
  MAX_AD_PHOTOS,
  MAX_AD_PHOTO_SIZE_LABEL,
} from '../../_constants/ad-photo';
import { isSupportedAdPhoto, isValidAdPhotoSize } from '../../_utils/adPhoto';

import type { TPhotoDraft } from '../../_types/photo';

type TInputPhotoProps = {
  photos: TPhotoDraft[];
  onAddPhoto: (photo: TPhotoDraft) => void;
  onRemovePhoto: (photoId: string) => void;
  disabled?: boolean;
  validationError?: string;
};

const PHOTO_SLOTS = Array.from({ length: MAX_AD_PHOTOS }, (_, index) => index);

export default function InputPhoto({
  photos,
  onAddPhoto,
  onRemovePhoto,
  disabled = false,
  validationError,
}: TInputPhotoProps) {
  const [error, setError] = useState<string | null>(null);
  const activeUrlsRef = useRef(new Set<string>());

  useEffect(() => {
    const currentUrls = new Set(photos.map((photo) => photo.previewUrl));
    for (const url of activeUrlsRef.current) {
      if (!currentUrls.has(url)) {
        URL.revokeObjectURL(url);
        activeUrlsRef.current.delete(url);
      }
    }
    for (const url of currentUrls) activeUrlsRef.current.add(url);
  }, [photos]);

  useEffect(
    () => () => {
      for (const url of activeUrlsRef.current) URL.revokeObjectURL(url);
      activeUrlsRef.current.clear();
    },
    []
  );

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    slot: number
  ) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    if (!isValidAdPhotoSize(file)) {
      setError(
        `Файл має бути непорожнім і важити не більше ${MAX_AD_PHOTO_SIZE_LABEL}.`
      );
      return;
    }

    if (!isSupportedAdPhoto(file)) {
      setError(AD_PHOTO_FORMAT_ERROR);
      return;
    }

    setError(null);
    onAddPhoto({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
      slot,
      status: 'pending',
    });
  };

  const describedBy = [
    'ad-photo-help',
    error ? 'ad-photo-error' : null,
    validationError ? 'ad-photo-validation-error' : null,
  ]
    .filter(Boolean)
    .join(' ');

  const renderPhotoSlot = (slot: number) => {
    const photo = photos.find((item) => item.slot === slot);
    const inputId = `ad-photo-upload-${slot + 1}`;
    const isPrimary = slot === 0;
    const layout = isPrimary
      ? { className: 'h-[243px] w-full max-w-[262px]', width: 112, height: 112 }
      : { className: 'h-[113px] w-[121px]', width: 48, height: 53 };

    return (
      <div
        key={slot}
        className={`relative min-w-0 overflow-hidden rounded-[20px] border focus-within:ring-2 focus-within:ring-blue-700 ${layout.className}`}
      >
        {photo && (
          <>
            <Image
              src={photo.previewUrl}
              alt={`Попередній перегляд фото ${slot + 1}: ${photo.file.name}`}
              fill
              sizes="(max-width: 640px) 262px, 325px"
              className="object-cover"
            />
            {photo.status !== 'uploaded' && (
              <button
                type="button"
                aria-label={`Видалити фото ${slot + 1}: ${photo.file.name}`}
                disabled={disabled || photo.status === 'uploading'}
                onClick={() => onRemovePhoto(photo.id)}
                className="absolute right-2 top-2 z-10 rounded-full bg-white px-3 py-1 text-sm text-red-700 shadow disabled:cursor-not-allowed disabled:opacity-60"
              >
                Видалити
              </button>
            )}
            {photo.status === 'uploading' && (
              <span className="absolute bottom-2 left-2 rounded bg-white px-2 py-1 text-sm">
                Завантаження…
              </span>
            )}
            {photo.status === 'uploaded' && (
              <span className="absolute bottom-2 left-2 rounded bg-white px-2 py-1 text-sm text-green-800">
                Завантажено
              </span>
            )}
            {photo.status === 'failed' && (
              <span
                className="absolute bottom-2 left-2 rounded bg-white px-2 py-1 text-sm text-red-700"
                role="status"
              >
                {photo.error ?? AD_PHOTO_UPLOAD_ERROR}
              </span>
            )}
          </>
        )}
        {!photo && (
          <>
            <input
              id={inputId}
              type="file"
              accept={AD_PHOTO_ACCEPT}
              aria-label={`Додати фото ${slot + 1}`}
              aria-describedby={describedBy}
              aria-invalid={Boolean(error || validationError)}
              aria-required={isPrimary}
              disabled={disabled || photos.length >= MAX_AD_PHOTOS}
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              onChange={(event) => handleFileChange(event, slot)}
            />
            <label
              htmlFor={inputId}
              className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 text-center text-sm text-gray-700"
            >
              <Image
                src={AddImage}
                alt=""
                width={layout.width}
                height={layout.height}
                aria-hidden="true"
              />
              <span aria-hidden="true">Додати фото {slot + 1}</span>
            </label>
          </>
        )}
      </div>
    );
  };

  return (
    <fieldset
      aria-describedby={describedBy}
      aria-invalid={Boolean(error || validationError)}
      aria-required="true"
      className="box-border w-full min-w-0 max-w-[325px] rounded-[20px] border-0 bg-white p-0 px-4 py-6 sm:px-5 md:max-w-none xl:w-[325px] xl:max-w-[325px]"
    >
      <legend id="ad-photo-heading" className="mb-3 block text-xl">
        Фото товару <span className="text-red-700">*</span>
      </legend>
      <p id="ad-photo-help" className="mb-5 text-sm text-gray-600">
        JPG або PNG, до {MAX_AD_PHOTO_SIZE_LABEL} кожне. Додайте до{' '}
        {MAX_AD_PHOTOS} фото.
      </p>
      {error && (
        <p
          id="ad-photo-error"
          className="mb-4 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}
      {validationError && (
        <p
          id="ad-photo-validation-error"
          className="mb-4 text-sm text-red-700"
          role="alert"
        >
          {validationError}
        </p>
      )}

      <div className="flex flex-col gap-3 md:flex-row xl:flex-col">
        {renderPhotoSlot(0)}
        <div className="flex flex-wrap gap-3">
          {PHOTO_SLOTS.slice(1).map(renderPhotoSlot)}
        </div>
      </div>
    </fieldset>
  );
}

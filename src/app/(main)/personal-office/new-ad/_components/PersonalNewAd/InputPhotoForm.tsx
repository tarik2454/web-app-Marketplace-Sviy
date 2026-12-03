import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

import AddImage from '@/assets/images/add-image.png';
import {
  isSupportedAdPhoto,
  MAX_AD_PHOTOS,
  MAX_AD_PHOTO_SIZE_BYTES,
} from '../../_constants';
import type { PhotoDraft } from '../../_types';

interface InputPhotoProps {
  photos: PhotoDraft[];
  onAddPhoto: (photo: PhotoDraft) => void;
  onRemovePhoto: (photoId: string) => void;
  disabled?: boolean;
  validationError?: string;
}

const PHOTO_SLOTS = Array.from({ length: MAX_AD_PHOTOS }, (_, index) => index);

export default function InputPhoto({
  photos,
  onAddPhoto,
  onRemovePhoto,
  disabled = false,
  validationError,
}: InputPhotoProps) {
  const [error, setError] = useState<string | null>(null);
  const activeUrlsRef = useRef(new Set<string>());

  useEffect(() => {
    const currentUrls = new Set(photos.map(photo => photo.previewUrl));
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

    if (file.size === 0 || file.size > MAX_AD_PHOTO_SIZE_BYTES) {
      setError('Файл має бути непорожнім і важити не більше 2 МБ.');
      return;
    }

    if (!isSupportedAdPhoto(file)) {
      setError('Виберіть зображення у форматі JPG або PNG.');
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

  return (
    <fieldset
      aria-describedby={describedBy}
      aria-invalid={Boolean(error || validationError)}
      aria-required="true"
      className="box-border min-w-0 w-full max-w-[325px] border-0 p-0 xl:w-[325px] rounded-[20px] bg-white px-4 py-6 sm:px-5"
    >
      <legend id="ad-photo-heading" className="mb-3 block text-xl">
        Фото товару <span className="text-red-700">*</span>
      </legend>
      <p id="ad-photo-help" className="mb-5 text-sm text-gray-600">
        JPG або PNG, до 2 МБ кожне. Додайте до {MAX_AD_PHOTOS} фото.
      </p>
      {error && (
        <p id="ad-photo-error" className="mb-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      {validationError && (
        <p id="ad-photo-validation-error" className="mb-4 text-sm text-red-700" role="alert">
          {validationError}
        </p>
      )}

      <div className="grid grid-cols-3 gap-3">
        {PHOTO_SLOTS.map(slot => {
          const photo = photos.find(item => item.slot === slot);
          const inputId = `ad-photo-upload-${slot + 1}`;

          return (
            <div
              key={slot}
              className={`relative aspect-square min-w-0 overflow-hidden rounded-[16px] border focus-within:ring-2 focus-within:ring-blue-700 ${slot === 0 ? 'col-span-3' : ''}`}
            >
              {photo ? (
                <>
                  <Image
                    src={photo.previewUrl}
                    alt={`Попередній перегляд фото ${slot + 1}: ${photo.file.name}`}
                    fill
                    sizes="(max-width: 640px) 88vw, 325px"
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
                    <span className="absolute bottom-2 left-2 rounded bg-white px-2 py-1 text-sm text-red-700" role="status">
                      {photo.error ?? 'Не завантажено. Повторіть спробу.'}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <input
                    id={inputId}
                    type="file"
                    accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                    aria-label={`Додати фото ${slot + 1}`}
                    aria-describedby={describedBy}
                    aria-invalid={Boolean(error || validationError)}
                    aria-required={slot === 0}
                    disabled={disabled || photos.length >= MAX_AD_PHOTOS}
                    className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                    onChange={event => handleFileChange(event, slot)}
                  />
                  <label
                    htmlFor={inputId}
                    className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 text-center text-sm text-gray-700"
                  >
                    <Image
                      src={AddImage}
                      alt=""
                      width={slot === 0 ? 56 : 32}
                      height={slot === 0 ? 56 : 32}
                      aria-hidden="true"
                    />
                    <span aria-hidden="true">Додати фото {slot + 1}</span>
                  </label>
                </>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

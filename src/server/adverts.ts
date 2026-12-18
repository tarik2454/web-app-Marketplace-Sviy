import axios from 'axios';

import type { TNewAdvertPayload } from '@/types/advert';
import { isJsonRecord } from '@/utils/json-record';

import { API } from './client';

type TAdvertResponse = { id: number };

function getErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  if (error.response?.status === 401) {
    return 'Користувач не автентифікований.';
  }

  const data: unknown = error.response?.data;
  if (isJsonRecord(data)) {
    const message = data.detail ?? data.message ?? data.error;
    if (typeof message === 'string' && message.trim()) return message;
  }

  return fallback;
}

export async function createAdvert(
  payload: TNewAdvertPayload
): Promise<TAdvertResponse> {
  let data: unknown;
  try {
    data = (await API.post<unknown>('/api/catalog/adverts/', payload)).data;
  } catch (error) {
    throw new Error(
      getErrorMessage(
        error,
        'Не вдалося створити оголошення. Перевірте дані та спробуйте ще раз.'
      )
    );
  }
  if (
    !isJsonRecord(data) ||
    typeof data.id !== 'number' ||
    !Number.isSafeInteger(data.id) ||
    data.id < 1
  ) {
    throw new Error('Сервер не повернув номер створеного оголошення.');
  }
  return { id: data.id };
}

type TCreatePhotosParams = {
  photos: File[];
  advertId: number;
};

type TUploadedPhoto = {
  id: number;
  url: string;
};

type TUploadResponse = {
  data: TUploadedPhoto[];
};

export async function uploadAdvertPhotos({
  photos,
  advertId,
}: TCreatePhotosParams): Promise<TUploadResponse> {
  if (!Number.isSafeInteger(advertId) || advertId < 1 || photos.length === 0) {
    throw new Error('Немає даних для завантаження фото.');
  }

  const formData = new FormData();
  photos.forEach((photo) => formData.append('files', photo));
  formData.append('advert', String(advertId));

  let data: unknown;
  try {
    data = (
      await API.post<unknown>('/api/catalog/images/multiple_create/', formData)
    ).data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error, 'Не вдалося завантажити фото. Спробуйте ще раз.')
    );
  }

  const responseData = isJsonRecord(data) ? data.data : null;
  if (!Array.isArray(responseData) || responseData.length !== photos.length) {
    throw new Error(
      'Сервер не підтвердив завантаження всіх фото. Спробуйте ще раз.'
    );
  }

  const uploadedPhotos: TUploadedPhoto[] = [];
  for (const item of responseData) {
    if (
      !isJsonRecord(item) ||
      typeof item.id !== 'number' ||
      !Number.isSafeInteger(item.id) ||
      item.id < 1 ||
      typeof item.url !== 'string' ||
      item.url.trim().length === 0
    ) {
      throw new Error('Сервер повернув неочікувану відповідь для фото.');
    }

    uploadedPhotos.push({ id: item.id, url: item.url });
  }

  return { data: uploadedPhotos };
}

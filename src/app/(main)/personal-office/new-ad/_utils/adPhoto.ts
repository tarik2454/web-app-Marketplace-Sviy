import {
  AD_PHOTO_EXTENSIONS,
  AD_PHOTO_MIME_TYPES,
  MAX_AD_PHOTO_SIZE_BYTES,
} from '../_constants/ad-photo';

const acceptedPhotoTypes = new Set(AD_PHOTO_MIME_TYPES);

export function isSupportedAdPhoto(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    acceptedPhotoTypes.has(file.type) ||
    AD_PHOTO_EXTENSIONS.some((extension) => name.endsWith(extension))
  );
}

export function isValidAdPhotoSize(file: File): boolean {
  return file.size > 0 && file.size <= MAX_AD_PHOTO_SIZE_BYTES;
}

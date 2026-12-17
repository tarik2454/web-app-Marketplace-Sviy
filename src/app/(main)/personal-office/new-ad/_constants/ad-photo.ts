export const MAX_AD_PHOTOS = 5;
export const MAX_AD_PHOTO_SIZE_MB = 2;
export const MAX_AD_PHOTO_SIZE_BYTES = MAX_AD_PHOTO_SIZE_MB * 1024 * 1024;
export const MAX_AD_PHOTO_SIZE_LABEL = `${MAX_AD_PHOTO_SIZE_MB} МБ`;
export const AD_PHOTO_FORMAT_ERROR =
  'Виберіть зображення у форматі JPG або PNG.';
export const AD_PHOTO_UPLOAD_ERROR = 'Не завантажено. Повторіть спробу.';

export const AD_PHOTO_MIME_TYPES = ['image/jpeg', 'image/png'];
export const AD_PHOTO_EXTENSIONS = ['.jpg', '.jpeg', '.png'];
export const AD_PHOTO_ACCEPT = [
  ...AD_PHOTO_MIME_TYPES,
  ...AD_PHOTO_EXTENSIONS,
].join(',');

export const MAX_AD_PHOTOS = 6;
export const MAX_AD_PHOTO_SIZE_BYTES = 2 * 1024 * 1024;

const acceptedPhotoTypes = new Set(['image/jpeg', 'image/png']);
const acceptedPhotoExtensions = /\.(jpe?g|png)$/i;

export function isSupportedAdPhoto(file: File): boolean {
  return (
    acceptedPhotoTypes.has(file.type) || acceptedPhotoExtensions.test(file.name)
  );
}

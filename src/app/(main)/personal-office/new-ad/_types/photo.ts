export type TPhotoUploadStatus =
  'pending' | 'uploading' | 'uploaded' | 'failed';

export type TPhotoDraft = {
  id: string;
  file: File;
  previewUrl: string;
  slot: number;
  status: TPhotoUploadStatus;
  error?: string;
};

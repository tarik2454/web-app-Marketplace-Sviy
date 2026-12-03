export interface NewAdFormValues {
  category: string;
  subCategory: string;
  subSubCategory: string;
  name: string;
  descr: string;
  price: string;
  unit: string;
  availability: string;
  location: string;
  delivery_methods: string[];
  delivery_comment: string;
  payment_methods: string[];
  payment_card: string;
  payment_comment: string;
  photos: File[];
}

export type PhotoUploadStatus = 'pending' | 'uploading' | 'uploaded' | 'failed';

export interface PhotoDraft {
  id: string;
  file: File;
  previewUrl: string;
  slot: number;
  status: PhotoUploadStatus;
  error?: string;
}

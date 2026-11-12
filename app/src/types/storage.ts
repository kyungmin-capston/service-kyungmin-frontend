/** ImageStorageController → ImageUploadResponseDTO */
export interface ImageUploadResponseDTO {
  bucket: string;
  objectKey: string;
  presignedUrl: string;
  contentType: string;
}

/** Original-image storage key and optional display-only crop metadata. */
export interface ImageCrop {
  /** Crop rectangle normalized to the original image bounds. */
  x: number;
  y: number;
  width: number;
  height: number;
  aspectRatio: number;
}

export interface UploadedImage {
  objectKey: string;
  previewUrl: string;
  cropRect?: ImageCrop;
}

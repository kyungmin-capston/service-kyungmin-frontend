/** ImageStorageController → ImageUploadResponseDTO */
export interface ImageUploadResponseDTO {
  bucket: string;
  objectKey: string;
  presignedUrl: string;
  contentType: string;
}

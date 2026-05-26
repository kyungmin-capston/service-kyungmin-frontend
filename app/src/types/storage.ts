/** ImageStorageController → ImageUploadResponseDTO */
export interface ImageUploadResponseDTO {
  bucket: string;
  objectKey: string;
  presignedUrl: string;
  contentType: string;
}

/** 업로드 완료 후 폼·게시글 등록에 사용하는 값 (DB에는 objectKey 저장) */
export interface UploadedImage {
  objectKey: string;
  previewUrl: string;
}

import client from "./api/client";
import type { ImageUploadResponseDTO } from "@/types/storage";

/** 이미지 업로드 (POST /api/images/upload, multipart) */
export const uploadImage = (file: File | Blob, filename = "image") => {
  const formData = new FormData();
  formData.append("file", file, filename);
  return client.post<ImageUploadResponseDTO>("/api/images/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

/** 이미지 삭제 (DELETE /api/images?objectKey=...) */
export const deleteImage = (objectKey: string) =>
  client.delete("/api/images", { params: { objectKey } });

/** 이미지 조회 (GET /api/images/view?objectKey=...) */
export const getImageUrl = (objectKey: string) =>
  client.get<string>("/api/images/view", { params: { objectKey } });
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

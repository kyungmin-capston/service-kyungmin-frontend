import client from "./api/client";
import type {
  CategoryCreateDTO,
  CategoryDTO,
  CategoryUpdateDTO,
} from "@/types/category";

/** 카테고리 생성 (POST /api/categories) */
export const createCategory = (body: CategoryCreateDTO) =>
  client.post<CategoryDTO>("/api/categories", body);

/** 카테고리 수정 (PUT /api/categories/:categoryId) */
export const updateCategory = (categoryId: number, body: CategoryUpdateDTO) =>
  client.put<CategoryDTO>(`/api/categories/${categoryId}`, body);

/** 카테고리 삭제 (DELETE /api/categories/:categoryId) */
export const deleteCategory = (categoryId: number) =>
  client.delete(`/api/categories/${categoryId}`);

/** 커뮤니티별 카테고리 목록 (GET /api/categories/:communityId/categories) */
export const getCategoriesByCommunity = (communityId: number) =>
  client.get<CategoryDTO[]>(`/api/categories/${communityId}/categories`, {
    params: { communityId },
  });

/** 카테고리 단건 (GET /api/categories/:categoryId) */
export const getCategory = (categoryId: number, communityId: number) =>
  client.get<CategoryDTO>(`/api/categories/${categoryId}`, {
    params: { communityId },
  });

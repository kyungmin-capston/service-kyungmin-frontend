import client from "./api/client";
import type {
  PostCreateDTO,
  PostDTO,
  PostReactionDTO,
  PostReactionUpsertDTO,
  PostSearchParams,
  PostSearchResultDTO,
  PostLikeDescListDTO,
  PostUpdateDTO,
} from "@/types/post";

/** 게시글 목록 (GET /api/posts) — 쿼리는 백엔드 스펙 그대로 전달 */
export const getPosts = (params?: PostSearchParams) =>
  client.get<PostSearchResultDTO>("/api/posts", { params });

/** 3일간 인기 게시글 (GET /api/posts/popular) */
export const getPopularPosts = (params?: { limit?: number; offset?: number }) =>
  client.get<PostLikeDescListDTO[]>("/api/posts/popular", { params });

/** 게시글 단건 (GET /api/posts/:id) */
export const getPost = (id: number, userId?: number) =>
  client.get<PostDTO>(`/api/posts/${id}`, {
    params: userId != null ? { userId } : undefined,
  });

/** 게시글 생성 (POST /api/posts) */
export const createPost = (body: PostCreateDTO) =>
  client.post<PostDTO>("/api/posts", body);

/** 게시글 수정 (PUT /api/posts/:id) */
export const updatePost = (id: number, body: PostUpdateDTO) =>
  client.put<PostDTO>(`/api/posts/${id}`, body);

/** 게시글 삭제 (DELETE /api/posts/:id) */
export const deletePost = (id: number) => client.delete(`/api/posts/${id}`);

/** 반응 upsert (POST /api/posts/:id/reactions) */
export const upsertPostReaction = (postId: number, body: PostReactionUpsertDTO) =>
  client.post<PostReactionDTO>(`/api/posts/${postId}/reactions`, body);

/** 반응 취소 (DELETE /api/posts/:id/reactions) */
export const deletePostReaction = (postId: number, userId: number) =>
  client.delete(`/api/posts/${postId}/reactions`, { params: { userId } });

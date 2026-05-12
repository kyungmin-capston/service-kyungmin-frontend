import client from "./api/client";
import type {
  CommentCreateDTO,
  CommentDTO,
  CommentUpdateDTO,
} from "@/types/post";

/** 댓글 목록 (GET /api/posts/:id/comments) */
export const getComments = (postId: number) =>
  client.get<CommentDTO[]>(`/api/posts/${postId}/comments`);

/** 댓글 작성 (POST /api/posts/:id/comments) */
export const createComment = (postId: number, body: CommentCreateDTO) =>
  client.post<CommentDTO>(`/api/posts/${postId}/comments`, body);

/** 댓글 수정 (PUT /api/posts/:postId/:commentId/comment) */
export const updateComment = (
  postId: number,
  commentId: number,
  body: CommentUpdateDTO,
) =>
  client.put<CommentDTO>(
    `/api/posts/${postId}/${commentId}/comment`,
    body,
  );

/** 댓글 삭제 (DELETE /api/posts/:postId/:commentId/comment) */
export const deleteComment = (postId: number, commentId: number) =>
  client.delete(`/api/posts/${postId}/${commentId}/comment`);

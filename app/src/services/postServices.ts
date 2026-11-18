import client from "./api/client";
import type {
  PostCreateDTO,
  PostDTO,
  PostReactionDTO,
  PostReactionUpsertDTO,
  PostSearchParams,
  PostSearchResultDTO,
  PostUpdateDTO,
} from "@/types/post";

/** 게시글 목록 (GET /api/posts) — 쿼리는 백엔드 스펙 그대로 전달 */
export const getPosts = (params?: PostSearchParams) =>
  client.get<PostSearchResultDTO>("/api/posts", { params });

/** 인기글 점수(좋아요 × 10 + 조회수)가 100 이상인 글을 점수순으로 반환한다. */
export const getPopularPosts = async (communityId?: number): Promise<PostDTO[]> => {
  const pageSize = 100;
  const firstPage = await getPosts({
    ...(communityId != null ? { communityId } : {}),
    sortType: "MOST_LIKED",
    limit: pageSize,
    offset: 0,
  });
  const pageCount = Math.ceil(firstPage.data.totalCount / pageSize);
  const pages = [firstPage.data.items ?? []];

  for (let pageStart = 1; pageStart < pageCount; pageStart += 5) {
    const batch = await Promise.all(
      Array.from(
        { length: Math.min(5, pageCount - pageStart) },
        (_, index) =>
          getPosts({
            ...(communityId != null ? { communityId } : {}),
            sortType: "MOST_LIKED",
            limit: pageSize,
            offset: (pageStart + index) * pageSize,
          }).then((response) => response.data.items ?? []),
      ),
    );
    pages.push(...batch);
  }

  return pages
    .flat()
    .filter((post) => Number(post.likeCount ?? 0) * 10 + post.viewCount >= 100)
    .sort((a, b) => {
      const scoreDifference =
        (Number(b.likeCount ?? 0) * 10 + b.viewCount) -
        (Number(a.likeCount ?? 0) * 10 + a.viewCount);
      if (scoreDifference !== 0) return scoreDifference;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
};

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

/** ISO-8601 (Spring LocalDateTime 직렬화) */
export type ISODateTimeString = string;

/** PostController sortType — SortTypeEnum (LATEST, OLDEST, MOST_LIKED) */
export type PostSortType = "LATEST" | "OLDEST" | "MOST_LIKED";

/** PostController → PostDTO */
export interface PostDTO {
  id: number;
  categoryId: number;
  communityId: number;
  userId: number;
  communityName?: string | null;
  authorNickname?: string | null;
  title: string;
  content: string;
  /** 첫 번째 이미지 URL (하위 호환) */
  image: string | null;
  images?: string[] | null;
  viewCount: number;
  likeCount?: number | null;
  dislikeCount?: number | null;
  /** userId 쿼리 전달 시 현재 사용자 반응 */
  myReactionType?: PostReactionType | null;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
  deletedAt: ISODateTimeString | null;
}

/** PostController → PostSearchResultDTO */
export interface PostSearchResultDTO {
  items: PostDTO[];
  totalCount: number;
}

/** PostController GET /api/posts/popular → PostLikeDescListDTO */
export interface PostLikeDescListDTO {
  id: number;
  title: string;
  nickname: string;
  viewCount: number;
  likeCount: number;
}

/** PostController → PostCreateDTO */
export interface PostCreateDTO {
  categoryId: number;
  communityId: number;
  userId: number;
  title: string;
  content: string;
  image?: string | null;
  images?: string[] | null;
}

/** PostController → PostUpdateDTO */
export interface PostUpdateDTO {
  categoryId: number;
  communityId: number;
  title: string;
  content: string;
  image?: string | null;
  images?: string[] | null;
}

export type PostReactionType = "LIKE" | "DISLIKE";

/** PostController → PostReactionUpsertDTO */
export interface PostReactionUpsertDTO {
  type: PostReactionType;
  userId: number;
}

/** PostController → PostReactionDTO */
export interface PostReactionDTO {
  id: number;
  type: PostReactionType;
  postId: number;
  userId: number;
  createdAt: ISODateTimeString;
}

/** PostController → CommentDTO */
export interface CommentDTO {
  id: number;
  postId: number;
  userId: number;
  parentCommentId: number | null;
  comment: string;
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
  deletedAt: ISODateTimeString | null;
}

/** PostController → CommentCreateDTO */
export interface CommentCreateDTO {
  userId: number;
  parentCommentId?: number | null;
  comment: string;
}

/** PostController → CommentUpdateDTO */
export interface CommentUpdateDTO {
  comment: string;
}

/** 게시글 목록 조회 쿼리 — PostController GET /api/posts (limit·offset 기본값은 서버) */
export interface PostSearchParams {
  communityId?: number;
  categoryId?: number;
  userId?: number;
  searchValue?: string;
  sortType?: PostSortType;
  limit?: number;
  offset?: number;
}

import.meta.env.VITE_API_BASE_URL

// API 설정
export const API_CONFIG = {
  // 실제 API URL로 변경하세요
  BASE_URL: import.meta.env.VITE_API_BASE_URL || "https://api.example.com",

  // API 버전
  API_VERSION: "v1",

  // 타임아웃 (ms)
  TIMEOUT: 10000,

  // 헤더
  HEADERS: {
    "Content-Type": "application/json",
  },
};

// API 엔드포인트
export const API_ENDPOINTS = {
  // 게시물
  POSTS: "/posts",
  POST_DETAIL: (id: number) => `/posts/${id}`,
  POST_CREATE: "/posts",
  POST_UPDATE: (id: number) => `/posts/${id}`,
  POST_DELETE: (id: number) => `/posts/${id}`,

  // 댓글
  COMMENTS: (postId: number) => `/posts/${postId}/comments`,
  COMMENT_CREATE: (postId: number) => `/posts/${postId}/comments`,
  COMMENT_DELETE: (postId: number, commentId: number) => `/posts/${postId}/comments/${commentId}`,

  // 좋아요
  POST_LIKE: (id: number) => `/posts/${id}/like`,
  POST_UNLIKE: (id: number) => `/posts/${id}/unlike`,

  // 산책 기록
  WALKS: "/walks",
  WALK_DETAIL: (id: number) => `/walks/${id}`,
  WALK_CREATE: "/walks",
  WALK_DELETE: (id: number) => `/walks/${id}`,
  WALK_STATS: "/walks/stats",
  WALK_MONTHLY: (year: number, month: number) => `/walks/monthly/${year}/${month}`,
};

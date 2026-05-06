import { Comment, CreateCommentData } from "@/types";
import { API_CONFIG, API_ENDPOINTS } from "./config";
import { comments as mockComments } from "@/data/mockData";

// Mock 모드 설정 (실제 API 준비되면 false로 변경)
const USE_MOCK = true;

/**
 * 댓글 목록 조회
 */
export async function getComments(postId: number): Promise<Comment[]> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockComments[postId] || []);
      }, 300);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.COMMENTS(postId)}`,
    {
      method: "GET",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch comments");
  }

  return response.json();
}

/**
 * 댓글 작성
 */
export async function createComment(data: CreateCommentData): Promise<Comment> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        const newComment: Comment = {
          id: Date.now(),
          author: {
            name: "나",
            avatar: "https://images.unsplash.com/photo-1741666033972-3e8b1f9fe6d7?w=100",
            time: "방금",
          },
          content: data.content,
          time: "방금",
          replies: [],
        };
        resolve(newComment);
      }, 500);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.COMMENT_CREATE(data.postId)}`,
    {
      method: "POST",
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify({
        content: data.content,
        parentCommentId: data.parentCommentId,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to create comment");
  }

  return response.json();
}

/**
 * 댓글 삭제
 */
export async function deleteComment(postId: number, commentId: number): Promise<void> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 500);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.COMMENT_DELETE(postId, commentId)}`,
    {
      method: "DELETE",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to delete comment");
  }
}

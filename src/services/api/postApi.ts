import { Post, CreatePostData, PostsResponse } from "@/types";
import { API_CONFIG, API_ENDPOINTS } from "./config";
import { posts as mockPosts } from "@/data/mockData";

// Mock 모드 설정 (실제 API 준비되면 false로 변경)
const USE_MOCK = true;

/**
 * 게시물 목록 조회
 */
export async function getPosts(params?: {
  page?: number;
  limit?: number;
  category?: string;
  sortBy?: "latest" | "popular";
}): Promise<PostsResponse> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          posts: mockPosts,
          totalPages: 68,
          currentPage: params?.page || 1,
        });
      }, 300);
    });
  }

  // 실제 API 호출
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.limit) queryParams.append("limit", params.limit.toString());
  if (params?.category) queryParams.append("category", params.category);
  if (params?.sortBy) queryParams.append("sortBy", params.sortBy);

  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.POSTS}?${queryParams}`,
    {
      method: "GET",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch posts");
  }

  return response.json();
}

/**
 * 게시물 상세 조회
 */
export async function getPost(id: number): Promise<Post> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const post = mockPosts.find((p) => p.id === id);
        if (post) {
          resolve(post);
        } else {
          reject(new Error("Post not found"));
        }
      }, 300);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.POST_DETAIL(id)}`,
    {
      method: "GET",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch post");
  }

  return response.json();
}

/**
 * 게시물 생성
 */
export async function createPost(data: CreatePostData): Promise<Post> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        const newPost: Post = {
          id: Date.now(),
          category: data.category,
          author: {
            name: "나",
            avatar: "https://images.unsplash.com/photo-1741666033972-3e8b1f9fe6d7?w=100",
            time: "방금",
          },
          content: data.content,
          title: data.title,
          image: data.image,
          date: new Date().toISOString().split("T")[0],
          views: 0,
          likes: 0,
          comments: 0,
        };
        resolve(newPost);
      }, 500);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.POST_CREATE}`,
    {
      method: "POST",
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to create post");
  }

  return response.json();
}

/**
 * 게시물 수정
 */
export async function updatePost(id: number, data: Partial<CreatePostData>): Promise<Post> {
  if (USE_MOCK) {
    // Mock 데이터 반환
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const post = mockPosts.find((p) => p.id === id);
        if (post) {
          resolve({ ...post, ...data });
        } else {
          reject(new Error("Post not found"));
        }
      }, 500);
    });
  }

  // 실제 API 호출
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.POST_UPDATE(id)}`,
    {
      method: "PUT",
      headers: API_CONFIG.HEADERS,
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update post");
  }

  return response.json();
}

/**
 * 게시물 삭제
 */
export async function deletePost(id: number): Promise<void> {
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
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.POST_DELETE(id)}`,
    {
      method: "DELETE",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to delete post");
  }
}

/**
 * 게시물 좋아요
 */
export async function likePost(id: number): Promise<void> {
  if (USE_MOCK) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 300);
    });
  }

  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.POST_LIKE(id)}`,
    {
      method: "POST",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to like post");
  }
}

/**
 * 게시물 좋아요 취소
 */
export async function unlikePost(id: number): Promise<void> {
  if (USE_MOCK) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 300);
    });
  }

  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_ENDPOINTS.POST_UNLIKE(id)}`,
    {
      method: "POST",
      headers: API_CONFIG.HEADERS,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to unlike post");
  }
}

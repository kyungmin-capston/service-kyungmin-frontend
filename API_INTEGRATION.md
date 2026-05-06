# 게시물 API 연동 가이드

## 개요

게시물 관련 기능은 현재 Mock 데이터로 작동하며, 실제 API 서버가 준비되면 간단한 설정 변경만으로 실제 API와 연동할 수 있습니다.

## 파일 구조

```
src/
├── types/
│   └── post.ts                    # 게시물/댓글 타입 정의
├── services/
│   └── api/
│       ├── config.ts              # API 설정 (Base URL, 엔드포인트)
│       ├── postApi.ts             # 게시물 API 함수
│       ├── commentApi.ts          # 댓글 API 함수
│       └── index.ts               # API 통합 export
└── screens/
    ├── BoardScreen.tsx            # 게시물 목록 (getPosts 사용)
    ├── PostDetailScreen.tsx       # 게시물 상세 (getPost, getComments 사용)
    └── CreatePostScreen.tsx       # 게시물 작성 (createPost 사용)
```

## Mock 모드에서 실제 API로 전환하기

### 1. 환경 변수 설정

`.env` 파일을 생성하고 API 서버 URL을 설정합니다:

```bash
# .env.example을 복사
cp .env.example .env

# .env 파일 편집
VITE_API_BASE_URL=https://your-api-server.com
```

### 2. Mock 모드 비활성화

다음 파일들의 `USE_MOCK` 상수를 `false`로 변경:

**src/services/api/postApi.ts:**
```typescript
const USE_MOCK = false;  // true에서 false로 변경
```

**src/services/api/commentApi.ts:**
```typescript
const USE_MOCK = false;  // true에서 false로 변경
```

### 3. API 엔드포인트 확인

`src/services/api/config.ts` 파일에서 API 엔드포인트가 서버 스펙과 일치하는지 확인:

```typescript
export const API_ENDPOINTS = {
  POSTS: "/posts",
  POST_DETAIL: (id: number) => `/posts/${id}`,
  POST_CREATE: "/posts",
  // ... 나머지 엔드포인트
};
```

서버의 API 스펙에 맞게 수정하세요.

## API 함수 목록

### 게시물 API (postApi.ts)

| 함수 | 설명 | 파라미터 | 반환값 |
|------|------|----------|--------|
| `getPosts()` | 게시물 목록 조회 | `page?, limit?, category?, sortBy?` | `PostsResponse` |
| `getPost()` | 게시물 상세 조회 | `id: number` | `Post` |
| `createPost()` | 게시물 생성 | `CreatePostData` | `Post` |
| `updatePost()` | 게시물 수정 | `id: number, data: Partial<CreatePostData>` | `Post` |
| `deletePost()` | 게시물 삭제 | `id: number` | `void` |
| `likePost()` | 게시물 좋아요 | `id: number` | `void` |
| `unlikePost()` | 게시물 좋아요 취소 | `id: number` | `void` |

### 댓글 API (commentApi.ts)

| 함수 | 설명 | 파라미터 | 반환값 |
|------|------|----------|--------|
| `getComments()` | 댓글 목록 조회 | `postId: number` | `Comment[]` |
| `createComment()` | 댓글 작성 | `CreateCommentData` | `Comment` |
| `deleteComment()` | 댓글 삭제 | `postId: number, commentId: number` | `void` |

## 사용 예제

### 게시물 목록 조회

```typescript
import { getPosts } from "../services/api";

const loadPosts = async () => {
  const response = await getPosts({
    page: 1,
    limit: 10,
    sortBy: "latest",
  });
  setPosts(response.posts);
};
```

### 게시물 작성

```typescript
import { createPost } from "../services/api";

const handleSubmit = async () => {
  await createPost({
    category: "질문",
    title: "게시글 제목",
    content: "게시글 내용",
    image: "https://example.com/image.jpg",
  });
};
```

### 댓글 작성

```typescript
import { createComment } from "../services/api";

const handleAddComment = async () => {
  await createComment({
    postId: 1,
    content: "댓글 내용",
    parentCommentId: undefined, // 대댓글인 경우 부모 댓글 ID
  });
};
```

## API 응답 형식

서버는 다음 형식으로 응답해야 합니다:

### 게시물 목록 (GET /posts)

```json
{
  "posts": [
    {
      "id": 1,
      "category": "질문",
      "author": {
        "name": "사용자",
        "avatar": "https://...",
        "time": "2시간 전"
      },
      "content": "게시글 내용",
      "title": "게시글 제목",
      "date": "2026-04-20",
      "views": 156,
      "likes": 45,
      "comments": 12
    }
  ],
  "totalPages": 68,
  "currentPage": 1
}
```

### 게시물 상세 (GET /posts/:id)

```json
{
  "id": 1,
  "category": "질문",
  "author": {
    "name": "사용자",
    "avatar": "https://...",
    "time": "2시간 전"
  },
  "content": "게시글 내용",
  "title": "게시글 제목",
  "image": "https://...",
  "date": "2026-04-20",
  "views": 156,
  "likes": 45,
  "comments": 12
}
```

### 댓글 목록 (GET /posts/:id/comments)

```json
[
  {
    "id": 1,
    "author": {
      "name": "댓글 작성자",
      "avatar": "https://...",
      "time": "1시간 전"
    },
    "content": "댓글 내용",
    "time": "1시간 전",
    "replies": [
      {
        "id": 101,
        "author": {
          "name": "답글 작성자",
          "avatar": "https://..."
        },
        "content": "답글 내용",
        "time": "30분 전"
      }
    ]
  }
]
```

## 에러 처리

API 호출 실패 시 에러가 콘솔에 로깅되고, 사용자에게 알림이 표시됩니다:

```typescript
try {
  await createPost(data);
} catch (error) {
  console.error("Failed to create post:", error);
  alert("게시글 작성에 실패했습니다.");
}
```

## 인증 (추가 예정)

현재는 인증이 구현되지 않았습니다. API 서버에서 인증이 필요한 경우:

1. `src/services/api/config.ts`의 `HEADERS`에 인증 토큰 추가:

```typescript
export const API_CONFIG = {
  HEADERS: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${getAccessToken()}`,
  },
};
```

2. 각 API 함수에서 토큰 만료 시 리프레시 로직 추가

## 추가 기능 구현

### 게시물 수정/삭제

`updatePost()`와 `deletePost()` 함수는 이미 구현되어 있습니다. 화면에 수정/삭제 버튼을 추가하고 호출하면 됩니다:

```typescript
// 게시물 수정
await updatePost(postId, {
  title: "수정된 제목",
  content: "수정된 내용",
});

// 게시물 삭제
await deletePost(postId);
```

### 좋아요 기능

`likePost()`와 `unlikePost()` 함수를 사용:

```typescript
const handleLike = async () => {
  if (userVote === "like") {
    await unlikePost(postId);
  } else {
    await likePost(postId);
  }
};
```

## 문제 해결

### CORS 에러

로컬 개발 시 CORS 에러가 발생하면 `vite.config.ts`에 프록시 설정 추가:

```typescript
export default defineConfig({
  server: {
    proxy: {
      "/api": {
        target: "https://your-api-server.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
```

### 타입 에러

서버 응답이 타입과 맞지 않으면 `src/types/post.ts`의 타입 정의를 서버 스펙에 맞게 수정하세요.

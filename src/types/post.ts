export interface Author {
  name: string;
  avatar: string;
  time?: string;
}

export interface Post {
  id: number;
  category: string;
  author: Author;
  content: string;
  title?: string;
  image?: string;
  images?: string[];
  date: string;
  views: number;
  likes: number;
  comments: number;
}

export interface Comment {
  id: number;
  author: Author;
  content: string;
  time: string;
  replies?: Comment[];
}

export interface CreatePostData {
  category: string;
  title: string;
  content: string;
  image?: string;
  boardId?: string;
}

export interface CreateCommentData {
  postId: number;
  content: string;
  parentCommentId?: number;
}

export interface PostsResponse {
  posts: Post[];
  totalPages: number;
  currentPage: number;
}

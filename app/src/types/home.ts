import type { ImageCrop } from "./storage";

/** HomeScreen — hot 모임 카드 UI 모델 */
export interface Community {
  id: number;
  title: string;
  simpleIntroduce?: string;
  location?: string;
  image: string;
  imageCrop?: ImageCrop;
  likes: number;
  members: number;
  liked: boolean;
  isHot: boolean;
}

/** HomeScreen — 인기 게시물 카드 UI 모델 */
export interface PopularPost {
  id: number;
  title: string;
  author: string;
  communityName: string;
  likes: number;
  views: number;
  image: string;
  createdAt: string;
}

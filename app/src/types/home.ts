/** HomeScreen — hot 모임 카드 UI 모델 */
export interface Community {
  id: number;
  title: string;
  location?: string;
  image: string;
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
  likes: number;
  views: number;
  image: string;
}

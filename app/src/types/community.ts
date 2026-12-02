import type { ISODateTimeString } from "./post";
import type { SpringPage } from "./pagination";
import type { ImageCrop } from "./storage";

/** SortTypeEnum */
export type CommunitySortType = "LATEST" | "OLDEST" | "MOST_LIKED";

/** MemberRankEnum */
export type MemberRank = "OWNER" | "ADMIN" | "MEMBER";

/** MemberStatusEnum */
export type MemberStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "KICKED"
  | "LEFT";

/** CommunityController → CommunityDTO */
export interface CommunityDTO {
  id: number;
  communityName: string;
  regionId: number;
  regionDetailId: number | null;
  simpleIntroduce: string;
  introduce: string;
  likeCount: number;
  memberCount: number;
  liked: boolean;
  imageUrl?: string | null;
  imageCrop?: ImageCrop | null;
}

/** CommunityController → CommunityDetailDTO */
export interface CommunityDetailDTO {
  id: number;
  communityName: string;
  regionId: number;
  regionDetailId: number | null;
  simpleIntroduce: string;
  introduce: string;
  likeCount: number;
  memberCount: number;
  liked: boolean | null;
  imgURL: string | null;
  imageCrop?: ImageCrop | null;
  joined: boolean | null;
  myRank: MemberRank | null;
}

/** CommunityController → CommunityCreateDTO */
export interface CommunityCreateDTO {
  communityName: string;
  regionId: number;
  regionDetailId?: number | null;
  simpleIntroduce: string;
  introduce: string;
  userId?: number | null;
  imageUrl?: string | null;
  imageCrop?: ImageCrop | null;
}

/** GET /api/communities/search/advanced 쿼리 */
export interface CommunitySearchParams {
  userId?: number;
  regionId?: number;
  regionDetailId?: number;
  keyword?: string;
  sortType?: CommunitySortType;
  page?: number;
  size?: number;
}

/** CommunityMemberController → CommunityMemberDTO */
export interface CommunityMemberDTO {
  id: number;
  communityId: number;
  userId: number;
  userNickname: string | null;
  rank: MemberRank;
  status: MemberStatus;
  approvedAt: ISODateTimeString | null;
}

/** CommunityMemberController → CommunityMemberCreateDTO */
export interface CommunityMemberCreateDTO {
  communityId: number;
  userId: number;
}

export type CommunityPage = SpringPage<CommunityDTO>;
export type CommunityMemberPage = SpringPage<CommunityMemberDTO>;

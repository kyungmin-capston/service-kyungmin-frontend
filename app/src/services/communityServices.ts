import client from "./api/client";
import type {
  CommunityCreateDTO,
  CommunityDetailDTO,
  CommunityDTO,
  CommunitySearchParams,
  CommunityPage,
} from "@/types/community";

/** 커뮤니티 생성 (POST /api/communities) */
export const createCommunity = (body: CommunityCreateDTO) =>
  client.post<CommunityDTO>("/api/communities", body);

/** 커뮤니티 수정 (PUT /api/communities/:communityId) */
export const updateCommunity = (communityId: number, body: CommunityCreateDTO) =>
  client.put<CommunityDTO>(`/api/communities/${communityId}`, body);

/** 커뮤니티 삭제 (DELETE /api/communities/:communityId) */
export const deleteCommunity = (communityId: number) =>
  client.delete(`/api/communities/${communityId}`);

/** 커뮤니티 단건 (GET /api/communities/:communityId) */
export const getCommunity = (
  communityId: number,
  params?: { userId?: number },
) =>
  client.get<CommunityDetailDTO>(`/api/communities/${communityId}`, { params });

/** 커뮤니티 좋아요 토글 (POST /api/communities/:communityId/like) */
export const toggleCommunityLike = (communityId: number, userId: number) =>
  client.post(`/api/communities/${communityId}/like`, undefined, {
    params: { userId },
  });

/** 내 커뮤니티 목록 (GET /api/communities/my) */
export const getMyCommunities = (
  userId: number,
  page?: number,
  size?: number,
) =>
  client.get<CommunityPage>("/api/communities/my", {
    params: { userId, page, size },
  });

/** 커뮤니티 검색 (GET /api/communities/search/advanced) */
export const searchCommunities = (params?: CommunitySearchParams) =>
  client.get<CommunityPage>("/api/communities/search/advanced", { params });

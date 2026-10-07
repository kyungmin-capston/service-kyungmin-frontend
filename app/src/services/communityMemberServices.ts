import client from "./api/client";
import type {
  CommunityMemberCreateDTO,
  CommunityMemberDTO,
  CommunityMemberPage,
  MemberRank,
  MemberStatus,
} from "@/types/community";

/** 가입 신청 (POST /api/communities/:communityId/members) */
export const joinCommunity = (body: CommunityMemberCreateDTO) =>
  client.post<CommunityMemberCreateDTO>(
    `/api/communities/${body.communityId}/members`,
    body,
  );

/** 가입 승인 (PATCH …/approve) */
export const approveMember = (communityId: number, userId: number) =>
  client.patch<CommunityMemberDTO>(
    `/api/communities/${communityId}/members/${userId}/approve`,
  );

/** 가입 거절 (PATCH …/reject) */
export const rejectMember = (communityId: number, userId: number) =>
  client.patch<CommunityMemberDTO>(
    `/api/communities/${communityId}/members/${userId}/reject`,
  );

/** 강제 퇴장 (DELETE …/kick) */
export const kickMember = (communityId: number, userId: number) =>
  client.delete<CommunityMemberDTO>(
    `/api/communities/${communityId}/members/${userId}/kick`,
  );

/** 커뮤니티 탈퇴 (DELETE …/members/:userId) */
export const leaveCommunity = (communityId: number, userId: number) =>
  client.delete<CommunityMemberDTO>(
    `/api/communities/${communityId}/members/${userId}`,
  );

/** 역할 변경 (PATCH …/rank?rank=) */
export const changeMemberRank = (
  communityId: number,
  userId: number,
  rank: MemberRank,
) =>
  client.patch<void>(`/api/communities/${communityId}/members/${userId}/rank`, undefined, {
    params: { rank },
  });

/** 멤버 목록 (GET …/members) */
export const getCommunityMembers = (
  communityId: number,
  params?: { status?: MemberStatus; page?: number; size?: number },
) =>
  client.get<CommunityMemberPage>(`/api/communities/${communityId}/members`, {
    params,
  });

/** 강제 퇴장(KICKED) 여부 — 상세 API에 내 상태가 없어 KICKED 목록에서 확인 */
export const isKickedFromCommunity = async (communityId: number, userId: number) => {
  const res = await getCommunityMembers(communityId, {
    status: "KICKED",
    page: 0,
    size: 1000,
  });
  return (res.data.content ?? []).some((m) => m.userId === userId);
};

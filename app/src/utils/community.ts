import type { MemberRank } from "@/types/community";

export function isCommunityManager(rank: MemberRank | null | undefined): boolean {
  return rank === "OWNER" || rank === "ADMIN";
}

/** 게시글 삭제 가능: 작성자 본인 또는 커뮤니티 OWNER/ADMIN */
export function canDeletePost(
  postUserId: number,
  currentUserId: number,
  communityRank: MemberRank | null | undefined,
): boolean {
  return postUserId === currentUserId || isCommunityManager(communityRank);
}

export function memberRankLabel(rank: MemberRank): string {
  switch (rank) {
    case "OWNER":
      return "소유자";
    case "ADMIN":
      return "관리자";
    default:
      return "멤버";
  }
}

export function memberStatusLabel(
  status: "PENDING" | "APPROVED" | "REJECTED" | "KICKED" | "LEFT",
): string {
  switch (status) {
    case "PENDING":
      return "대기";
    case "APPROVED":
      return "승인";
    case "REJECTED":
      return "거절";
    case "KICKED":
      return "강퇴";
    case "LEFT":
      return "탈퇴";
    default:
      return status;
  }
}

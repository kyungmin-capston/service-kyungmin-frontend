import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import {
  approveMember,
  getCommunity,
  getCommunityMembers,
  kickMember,
  rejectMember,
} from "@/services";
import type { CommunityDetailDTO, CommunityMemberDTO } from "@/types/community";
import { getCurrentUserId } from "@/utils/authStorage";
import { isCommunityManager, memberRankLabel, memberStatusLabel } from "@/utils/community";
import { styles } from "@/styles/screens/CommunityManageScreen.styles";
import { colors } from "@/styles";

export function CommunityManageScreen() {
  const navigate = useNavigate();
  const { boardId } = useParams();
  const communityId = boardId ? Number(boardId) : NaN;

  const [loading, setLoading] = useState(true);
  const [community, setCommunity] = useState<CommunityDetailDTO | null>(null);
  const [pendingMembers, setPendingMembers] = useState<CommunityMemberDTO[]>([]);
  const [approvedMembers, setApprovedMembers] = useState<CommunityMemberDTO[]>([]);
  const [actingUserId, setActingUserId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    if (!communityId || Number.isNaN(communityId)) return;

    try {
      setLoading(true);
      const [communityRes, pendingRes, approvedRes] = await Promise.all([
        getCommunity(communityId, { userId: getCurrentUserId() }),
        getCommunityMembers(communityId, { status: "PENDING", page: 0, size: 50 }),
        getCommunityMembers(communityId, { status: "APPROVED", page: 0, size: 50 }),
      ]);

      const detail = communityRes.data;
      if (!isCommunityManager(detail.myRank)) {
        alert("커뮤니티 관리 권한이 없습니다.");
        navigate(`/board/${communityId}`);
        return;
      }

      setCommunity(detail);
      setPendingMembers(pendingRes.data.content ?? []);
      setApprovedMembers(approvedRes.data.content ?? []);
    } catch (error) {
      console.error("Failed to load community manage data:", error);
      alert("커뮤니티 정보를 불러오지 못했습니다.");
      navigate(`/board/${communityId}`);
    } finally {
      setLoading(false);
    }
  }, [communityId, navigate]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const runMemberAction = async (
    userId: number,
    action: () => Promise<unknown>,
  ) => {
    try {
      setActingUserId(userId);
      await action();
      await loadData();
    } catch (error) {
      console.error("Member action failed:", error);
      alert("처리에 실패했습니다.");
    } finally {
      setActingUserId(null);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 12, color: colors.textSecondary }}>
          불러오는 중...
        </Text>
      </View>
    );
  }

  if (!community) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate(`/board/${communityId}`)}
        >
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>커뮤니티 관리</Text>
      </View>

      <ScrollView style={styles.scrollContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{community.communityName}</Text>
          <Text style={styles.summaryMeta}>
            내 역할: {community.myRank ? memberRankLabel(community.myRank) : "-"}
          </Text>
          <Text style={styles.summaryMeta}>멤버 {community.memberCount}명</Text>
          {community.simpleIntroduce ? (
            <Text style={styles.summaryMeta}>{community.simpleIntroduce}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            가입 대기 ({pendingMembers.length})
          </Text>
          {pendingMembers.length === 0 ? (
            <Text style={styles.emptyText}>대기 중인 가입 신청이 없습니다.</Text>
          ) : (
            pendingMembers.map((member) => (
              <View key={member.id} style={styles.memberCard}>
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>회원 #{member.userId}</Text>
                  <Text style={styles.memberMeta}>
                    {memberStatusLabel(member.status)}
                  </Text>
                </View>
                <View style={styles.memberActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.approveButton]}
                    disabled={actingUserId === member.userId}
                    onPress={() =>
                      void runMemberAction(member.userId, () =>
                        approveMember(communityId, member.userId),
                      )
                    }
                  >
                    <Text style={styles.actionButtonText}>승인</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.rejectButton]}
                    disabled={actingUserId === member.userId}
                    onPress={() =>
                      void runMemberAction(member.userId, () =>
                        rejectMember(communityId, member.userId),
                      )
                    }
                  >
                    <Text style={styles.actionButtonText}>거절</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            멤버 ({approvedMembers.length})
          </Text>
          {approvedMembers.length === 0 ? (
            <Text style={styles.emptyText}>승인된 멤버가 없습니다.</Text>
          ) : (
            approvedMembers.map((member) => {
              const isSelf = member.userId === getCurrentUserId();
              const canKick =
                !isSelf &&
                member.rank !== "OWNER" &&
                (community.myRank === "OWNER" ||
                  (community.myRank === "ADMIN" && member.rank === "MEMBER"));

              return (
                <View key={member.id} style={styles.memberCard}>
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>
                      회원 #{member.userId}
                      {isSelf ? " (나)" : ""}
                    </Text>
                    <Text style={styles.memberMeta}>
                      {memberRankLabel(member.rank)} ·{" "}
                      {memberStatusLabel(member.status)}
                    </Text>
                  </View>
                  {canKick ? (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.kickButton]}
                      disabled={actingUserId === member.userId}
                      onPress={() => {
                        if (
                          !confirm(
                            `회원 #${member.userId}을(를) 강퇴하시겠습니까?`,
                          )
                        ) {
                          return;
                        }
                        void runMemberAction(member.userId, () =>
                          kickMember(communityId, member.userId),
                        );
                      }}
                    >
                      <Text style={styles.actionButtonText}>강퇴</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

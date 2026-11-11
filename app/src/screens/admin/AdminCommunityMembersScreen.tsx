import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Trash2, RefreshCw, Check } from "lucide-react";
import {
  getCommunity,
  getCommunityMembers,
  kickMember,
  approveMember,
  rejectMember,
} from "@/services";
import type { CommunityMemberDTO } from "@/types/community";
import { memberRankLabel, memberStatusLabel } from "@/utils/community";
import { styles } from "@/styles/screens/admin/AdminScreen.styles";

function canRemoveMember(member: CommunityMemberDTO): boolean {
  if (member.rank === "OWNER") return false;
  return member.status === "PENDING" || member.status === "APPROVED";
}

export function AdminCommunityMembersScreen() {
  const navigate = useNavigate();
  const { communityId: communityIdParam } = useParams();
  const communityId = Number(communityIdParam);

  const [communityName, setCommunityName] = useState("");
  const [members, setMembers] = useState<CommunityMemberDTO[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const size = 10;

  const loadMembers = useCallback(
    async (newPage: number) => {
      if (!communityId || Number.isNaN(communityId)) return;
      setLoading(true);
      try {
        const res = await getCommunityMembers(communityId, {
          page: newPage,
          size,
        });
        setMembers(res.data.content ?? []);
        setTotalCount(Number(res.data.totalElements ?? 0));
        setPage(newPage);
      } catch {
      } finally {
        setLoading(false);
      }
    },
    [communityId],
  );

  useEffect(() => {
    if (!communityId || Number.isNaN(communityId)) return;
    void getCommunity(communityId)
      .then((res) => setCommunityName(res.data.communityName ?? ""))
      .catch(() => setCommunityName(""));
    void loadMembers(0);
  }, [communityId, loadMembers]);

  const runMemberAction = async (action: () => Promise<unknown>) => {
    try {
      await action();
      await loadMembers(page);
    } catch {
      alert("처리에 실패했습니다.");
    }
  };

  const handleApprove = (userId: number) => {
    void runMemberAction(() => approveMember(communityId, userId));
  };

  const handleRemove = (member: CommunityMemberDTO) => {
    const { userId, status } = member;
    if (status === "PENDING") {
      if (!confirm(`회원 #${userId}의 가입을 거절하시겠습니까?`)) return;
      void runMemberAction(() => rejectMember(communityId, userId));
      return;
    }
    if (status === "APPROVED") {
      if (!confirm(`회원 #${userId}을(를) 강퇴하시겠습니까?`)) return;
      void runMemberAction(() => kickMember(communityId, userId));
    }
  };

  return (
    <View style={styles.container}>
      <View id="admin-screen-header">
        <TouchableOpacity
          id="admin-screen-back-row"
          onPress={() => navigate("/admin/communities")}
        >
          <ArrowLeft size={18} color="#333" />
          <Text id="admin-screen-back-text">커뮤니티 관리</Text>
        </TouchableOpacity>
        <Text id="admin-screen-header-title">
          {communityName ? `${communityName} · 회원 관리` : "회원 관리"}
        </Text>
      </View>

      <View style={styles.tableHeader}>
        <View style={styles.colNarrow}>
          <Text style={styles.tableHeaderText}>회원 ID</Text>
        </View>
        <View style={styles.colNormal}>
          <Text style={styles.tableHeaderText}>역할</Text>
        </View>
        <View style={styles.colNormal}>
          <Text style={styles.tableHeaderText}>상태</Text>
        </View>
        <View style={styles.colNormal}>
          <Text style={styles.tableHeaderText}>승인일</Text>
        </View>
        <View style={styles.colAction}>
          <Text style={[styles.tableHeaderText, styles.tableHeaderTextCenter]}>승인</Text>
        </View>
        <View style={styles.colDelete}>
          <Text style={[styles.tableHeaderText, styles.tableHeaderTextCenter]}>삭제</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : members.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>회원이 없어요</Text>
          </View>
        ) : (
          members.map((member) => (
            <View key={member.id} style={styles.tableRow}>
              <Text style={[styles.tableCell, styles.colNarrow]}>
                #{member.userId}
              </Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>
                {memberRankLabel(member.rank)}
              </Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>
                {memberStatusLabel(member.status)}
              </Text>
              <Text style={[styles.tableCellSmall, styles.colNormal]}>
                {member.approvedAt?.slice(0, 10) ?? "-"}
              </Text>
              <View style={styles.colAction}>
                {member.status === "PENDING" ? (
                  <TouchableOpacity
                    style={styles.iconActionButton}
                    onPress={() => handleApprove(member.userId)}
                  >
                    <Check size={16} color="#4CAF50" />
                  </TouchableOpacity>
                ) : null}
              </View>
              <View style={styles.colDelete}>
                {canRemoveMember(member) ? (
                  <TouchableOpacity
                    style={styles.deleteIconButton}
                    onPress={() => handleRemove(member)}
                  >
                    <Trash2 size={16} color="#F44336" />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.pagination}>
        <View style={styles.paginationLeft}>
          <Text style={styles.paginationText}>총 {totalCount}명</Text>
          <TouchableOpacity onPress={() => loadMembers(page)}>
            <RefreshCw size={16} />
          </TouchableOpacity>
        </View>
        <View style={styles.paginationButtons}>
          <TouchableOpacity
            onPress={() => loadMembers(Math.max(0, page - 1))}
            disabled={page === 0}
            style={[
              styles.pageButton,
              page === 0 ? styles.pageButtonDisabled : styles.pageButtonActive,
            ]}
          >
            <Text
              style={
                page === 0 ? styles.pageButtonTextDisabled : styles.pageButtonText
              }
            >
              이전
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadMembers(page + 1)}
            disabled={(page + 1) * size >= totalCount}
            style={[
              styles.pageButton,
              (page + 1) * size >= totalCount
                ? styles.pageButtonDisabled
                : styles.pageButtonActive,
            ]}
          >
            <Text
              style={
                (page + 1) * size >= totalCount
                  ? styles.pageButtonTextDisabled
                  : styles.pageButtonText
              }
            >
              다음
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

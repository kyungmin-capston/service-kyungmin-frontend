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
import { memberDisplayName, memberRankLabel, memberStatusLabel } from "@/utils/community";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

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
      if (!confirm(`${memberDisplayName(member)}님의 가입을 거절하시겠습니까?`)) return;
      void runMemberAction(() => rejectMember(communityId, userId));
      return;
    }
    if (status === "APPROVED") {
      if (!confirm(`${memberDisplayName(member)}님을 강퇴하시겠습니까?`)) return;
      void runMemberAction(() => kickMember(communityId, userId));
    }
  };

  return (
    <View style={classStyle("admin-screen__container")}>
      <View style={classStyle("admin-screen-header")}>
        <TouchableOpacity
          style={classStyle("admin-screen-back-row")}
          onPress={() => navigate("/admin/communities")}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
          <Text style={classStyle("admin-screen-back-text")}>커뮤니티 관리</Text>
        </TouchableOpacity>
        <Text style={classStyle("admin-screen-header-title")}>
          {communityName ? `${communityName} · 회원 관리` : "회원 관리"}
        </Text>
      </View>

      <View style={classStyle("admin-screen__table-header")}>
        <View style={classStyle("admin-screen__col-narrow")}>
          <Text style={classStyle("admin-screen__table-header-text")}>회원 ID</Text>
        </View>
        <View style={classStyle("admin-screen__col-normal")}>
          <Text style={classStyle("admin-screen__table-header-text")}>역할</Text>
        </View>
        <View style={classStyle("admin-screen__col-normal")}>
          <Text style={classStyle("admin-screen__table-header-text")}>상태</Text>
        </View>
        <View style={classStyle("admin-screen__col-normal")}>
          <Text style={classStyle("admin-screen__table-header-text")}>승인일</Text>
        </View>
        <View style={classStyle("admin-screen__col-action")}>
          <Text style={classStyle("admin-screen__table-header-text", "admin-screen__table-header-text-center")}>승인</Text>
        </View>
        <View style={classStyle("admin-screen__col-delete")}>
          <Text style={classStyle("admin-screen__table-header-text", "admin-screen__table-header-text-center")}>삭제</Text>
        </View>
      </View>

      <ScrollView style={classStyle("admin-screen__list")}>
        {loading ? (
          <ActivityIndicator style={classStyle("admin-screen__loading")} />
        ) : members.length === 0 ? (
          <View style={classStyle("admin-screen__empty-container")}>
            <Text style={classStyle("admin-screen__empty-text")}>회원이 없어요</Text>
          </View>
        ) : (
          members.map((member) => (
            <View key={member.id} style={classStyle("admin-screen__table-row")}>
              <Text style={classStyle("admin-screen__table-cell", "admin-screen__col-narrow")}>
                #{member.userId}
              </Text>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")}>
                {memberRankLabel(member.rank)}
              </Text>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")}>
                {memberStatusLabel(member.status)}
              </Text>
              <Text style={classStyle("admin-screen__table-cell-small", "admin-screen__col-normal")}>
                {member.approvedAt?.slice(0, 10) ?? "-"}
              </Text>
              <View style={classStyle("admin-screen__col-action")}>
                {member.status === "PENDING" ? (
                  <TouchableOpacity
                    style={classStyle("admin-screen__icon-action-button")}
                    onPress={() => handleApprove(member.userId)}
                  >
                    <Check size={16} color={colors.success} />
                  </TouchableOpacity>
                ) : null}
              </View>
              <View style={classStyle("admin-screen__col-delete")}>
                {canRemoveMember(member) ? (
                  <TouchableOpacity
                    style={classStyle("admin-screen__delete-icon-button")}
                    onPress={() => handleRemove(member)}
                  >
                    <Trash2 size={16} color={colors.error} />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <View style={classStyle("admin-screen__pagination")}>
        <View style={classStyle("admin-screen__pagination-left")}>
          <Text style={classStyle("admin-screen__pagination-text")}>총 {totalCount}명</Text>
          <TouchableOpacity onPress={() => loadMembers(page)}>
            <RefreshCw size={16} />
          </TouchableOpacity>
        </View>
        <View style={classStyle("admin-screen__pagination-buttons")}>
          <TouchableOpacity
            onPress={() => loadMembers(Math.max(0, page - 1))}
            disabled={page === 0}
            style={classStyle(
              "admin-screen__page-button",
              page === 0 ? "admin-screen__page-button-disabled" : "admin-screen__page-button-active",
            )}
          >
            <Text
              style={classStyle(page === 0 ? "admin-screen__page-button-text-disabled" : "admin-screen__page-button-text")}
            >
              이전
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadMembers(page + 1)}
            disabled={(page + 1) * size >= totalCount}
            style={classStyle(
              "admin-screen__page-button",
              (page + 1) * size >= totalCount ? "admin-screen__page-button-disabled" : "admin-screen__page-button-active",
            )}
          >
            <Text
              style={classStyle((page + 1) * size >= totalCount ? "admin-screen__page-button-text-disabled" : "admin-screen__page-button-text")}
            >
              다음
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

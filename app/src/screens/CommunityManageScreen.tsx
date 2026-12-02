import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import {
  approveMember,
  createCategory,
  deleteCategory,
  getCategoriesByCommunity,
  getCommunity,
  getCommunityMembers,
  kickMember,
  rejectMember,
} from "@/services";
import type { CommunityDetailDTO, CommunityMemberDTO } from "@/types/community";
import type { CategoryDTO } from "@/types/category";
import { getCurrentUserId } from "@/utils/authStorage";
import { isCommunityManager, memberDisplayName, memberRankLabel, memberStatusLabel } from "@/utils/community";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

export function CommunityManageScreen() {
  const navigate = useNavigate();
  const { boardId } = useParams();
  const communityId = boardId ? Number(boardId) : NaN;

  const [loading, setLoading] = useState(true);
  const [community, setCommunity] = useState<CommunityDetailDTO | null>(null);
  const [pendingMembers, setPendingMembers] = useState<CommunityMemberDTO[]>([]);
  const [approvedMembers, setApprovedMembers] = useState<CommunityMemberDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [actingUserId, setActingUserId] = useState<number | null>(null);
  const [categorySubmitting, setCategorySubmitting] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    if (!communityId || Number.isNaN(communityId)) return;

    try {
      setLoading(true);
      const [communityRes, pendingRes, approvedRes, categoriesRes] = await Promise.all([
        getCommunity(communityId, { userId: getCurrentUserId() }),
        getCommunityMembers(communityId, { status: "PENDING", page: 0, size: 50 }),
        getCommunityMembers(communityId, { status: "APPROVED", page: 0, size: 50 }),
        getCategoriesByCommunity(communityId),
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
      setCategories(categoriesRes.data ?? []);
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

  const handleAddCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      alert("카테고리 이름을 입력해주세요.");
      return;
    }
    if (categories.some((c) => c.name === trimmed)) {
      alert("이미 같은 이름의 카테고리가 있습니다.");
      return;
    }

    try {
      setCategorySubmitting(true);
      await createCategory({ name: trimmed, communityId });
      setNewCategoryName("");
      await loadData();
    } catch (error) {
      console.error("Failed to create category:", error);
      alert("카테고리 추가에 실패했습니다.");
    } finally {
      setCategorySubmitting(false);
    }
  };

  const handleDeleteCategory = async (category: CategoryDTO) => {
    if (!confirm(`「${category.name}」 카테고리를 삭제하시겠습니까?`)) return;

    try {
      setDeletingCategoryId(category.id);
      await deleteCategory(category.id);
      await loadData();
    } catch (error) {
      console.error("Failed to delete category:", error);
      alert("카테고리 삭제에 실패했습니다.");
    } finally {
      setDeletingCategoryId(null);
    }
  };

  if (loading) {
    return (
      <View style={classStyle("community-manage-screen__container", "community-manage-screen__center")}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={classStyle("community-manage-screen__loading-text")}>
          불러오는 중...
        </Text>
      </View>
    );
  }

  if (!community) {
    return null;
  }

  return (
    <View style={classStyle("community-manage-screen__container")}>
      <View style={classStyle("community-manage-header")}>
        <TouchableOpacity
          style={classStyle("community-manage-back-button")}
          onPress={() => navigate(`/board/${communityId}`)}
        >
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={classStyle("community-manage-header-title")}>커뮤니티 관리</Text>
      </View>

      <ScrollView style={classStyle("community-manage-screen__scroll-container")}>
        <View style={classStyle("community-manage-screen__summary-card")}>
          <Text style={classStyle("community-manage-screen__summary-title")}>{community.communityName}</Text>
          <Text style={classStyle("community-manage-screen__summary-meta")}>
            내 역할: {community.myRank ? memberRankLabel(community.myRank) : "-"}
          </Text>
          <Text style={classStyle("community-manage-screen__summary-meta")}>멤버 {community.memberCount}명</Text>
          {community.simpleIntroduce ? (
            <Text style={classStyle("community-manage-screen__summary-meta")}>{community.simpleIntroduce}</Text>
          ) : null}
        </View>

        <View style={classStyle("community-manage-screen__section")}>
          <Text style={classStyle("community-manage-screen__section-title")}>
            게시판 카테고리 ({categories.length})
          </Text>
          <View style={classStyle("community-manage-screen__category-add-row")}>
            <TextInput
              style={classStyle("community-manage-screen__category-input")}
              placeholder="새 카테고리 이름"
              placeholderTextColor={colors.textTertiary}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              editable={!categorySubmitting}
              returnKeyType="done"
              onSubmitEditing={() => void handleAddCategory()}
            />
            <TouchableOpacity
              style={classStyle(
                "community-manage-screen__category-add-button",
                categorySubmitting && "community-manage-screen__category-add-button-disabled",
              )}
              onPress={() => void handleAddCategory()}
              disabled={categorySubmitting}
              activeOpacity={0.8}
            >
              {categorySubmitting ? (
                <ActivityIndicator size="small" color={colors.textPrimary} />
              ) : (
                <>
                  <Plus size={16} color={colors.textPrimary} />
                  <Text style={classStyle("community-manage-screen__category-add-button-text")}>추가</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
          {categories.length === 0 ? (
            <Text style={classStyle("community-manage-screen__empty-text")}>등록된 카테고리가 없습니다.</Text>
          ) : (
            categories.map((category) => (
              <View key={category.id} style={classStyle("community-manage-screen__category-card")}>
                <Text style={classStyle("community-manage-screen__category-name")}>{category.name}</Text>
                <TouchableOpacity
                  style={classStyle("community-manage-screen__category-delete-button")}
                  onPress={() => void handleDeleteCategory(category)}
                  disabled={deletingCategoryId === category.id}
                  activeOpacity={0.8}
                >
                  {deletingCategoryId === category.id ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Trash2 size={16} color={colors.primary} />
                  )}
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <View style={classStyle("community-manage-screen__section")}>
          <Text style={classStyle("community-manage-screen__section-title")}>
            가입 대기 ({pendingMembers.length})
          </Text>
          {pendingMembers.length === 0 ? (
            <Text style={classStyle("community-manage-screen__empty-text")}>대기 중인 가입 신청이 없습니다.</Text>
          ) : (
            pendingMembers.map((member) => (
              <View key={member.id} style={classStyle("community-manage-screen__member-card")}>
                <View style={classStyle("community-manage-screen__member-info")}>
                  <Text style={classStyle("community-manage-screen__member-name")}>{memberDisplayName(member)}</Text>
                  <Text style={classStyle("community-manage-screen__member-meta")}>
                    {memberStatusLabel(member.status)}
                  </Text>
                </View>
                <View style={classStyle("community-manage-screen__member-actions")}>
                  <TouchableOpacity
                    style={classStyle(
                      "community-manage-screen__action-button",
                      "community-manage-screen__approve-button",
                    )}
                    disabled={actingUserId === member.userId}
                    onPress={() =>
                      void runMemberAction(member.userId, () =>
                        approveMember(communityId, member.userId),
                      )
                    }
                  >
                    <Text style={classStyle("community-manage-screen__action-button-text")}>승인</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={classStyle(
                      "community-manage-screen__action-button",
                      "community-manage-screen__reject-button",
                    )}
                    disabled={actingUserId === member.userId}
                    onPress={() =>
                      void runMemberAction(member.userId, () =>
                        rejectMember(communityId, member.userId),
                      )
                    }
                  >
                    <Text style={classStyle("community-manage-screen__action-button-text")}>거절</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={classStyle("community-manage-screen__section")}>
          <Text style={classStyle("community-manage-screen__section-title")}>
            멤버 ({approvedMembers.length})
          </Text>
          {approvedMembers.length === 0 ? (
            <Text style={classStyle("community-manage-screen__empty-text")}>승인된 멤버가 없습니다.</Text>
          ) : (
            approvedMembers.map((member) => {
              const isSelf = member.userId === getCurrentUserId();
              const canKick =
                !isSelf &&
                member.rank !== "OWNER" &&
                (community.myRank === "OWNER" ||
                  (community.myRank === "ADMIN" && member.rank === "MEMBER"));

              return (
                <View key={member.id} style={classStyle("community-manage-screen__member-card")}>
                  <View style={classStyle("community-manage-screen__member-info")}>
                    <Text style={classStyle("community-manage-screen__member-name")}>
                      {memberDisplayName(member)}
                      {isSelf ? " (나)" : ""}
                    </Text>
                    <Text style={classStyle("community-manage-screen__member-meta")}>
                      {memberRankLabel(member.rank)} ·{" "}
                      {memberStatusLabel(member.status)}
                    </Text>
                  </View>
                  {canKick ? (
                    <TouchableOpacity
                      style={classStyle(
                        "community-manage-screen__action-button",
                        "community-manage-screen__kick-button",
                      )}
                      disabled={actingUserId === member.userId}
                      onPress={() => {
                        if (
                          !confirm(
                            `${memberDisplayName(member)}님을 강퇴하시겠습니까?`,
                          )
                        ) {
                          return;
                        }
                        void runMemberAction(member.userId, () =>
                          kickMember(communityId, member.userId),
                        );
                      }}
                    >
                      <Text style={classStyle("community-manage-screen__action-button-text")}>강퇴</Text>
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

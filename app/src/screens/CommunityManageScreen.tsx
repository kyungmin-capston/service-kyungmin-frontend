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
      <View id="community-manage-header">
        <TouchableOpacity
          id="community-manage-back-button"
          onPress={() => navigate(`/board/${communityId}`)}
        >
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text id="community-manage-header-title">커뮤니티 관리</Text>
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
            게시판 카테고리 ({categories.length})
          </Text>
          <View style={styles.categoryAddRow}>
            <TextInput
              style={styles.categoryInput}
              placeholder="새 카테고리 이름"
              placeholderTextColor={colors.textTertiary}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              editable={!categorySubmitting}
              returnKeyType="done"
              onSubmitEditing={() => void handleAddCategory()}
            />
            <TouchableOpacity
              style={[
                styles.categoryAddButton,
                categorySubmitting && styles.categoryAddButtonDisabled,
              ]}
              onPress={() => void handleAddCategory()}
              disabled={categorySubmitting}
              activeOpacity={0.8}
            >
              {categorySubmitting ? (
                <ActivityIndicator size="small" color={colors.textPrimary} />
              ) : (
                <>
                  <Plus size={16} color={colors.textPrimary} />
                  <Text style={styles.categoryAddButtonText}>추가</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
          {categories.length === 0 ? (
            <Text style={styles.emptyText}>등록된 카테고리가 없습니다.</Text>
          ) : (
            categories.map((category) => (
              <View key={category.id} style={styles.categoryCard}>
                <Text style={styles.categoryName}>{category.name}</Text>
                <TouchableOpacity
                  style={styles.categoryDeleteButton}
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

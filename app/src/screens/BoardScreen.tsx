import { useState, useEffect, useRef } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, ActivityIndicator, Modal } from "react-native";
import { toast } from "sonner";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Plus, Filter, Search, Trash2 } from "lucide-react";
import { styles, SEARCH_CLEAR_HIT_SLOP } from "@/styles/screens/BoardScreen.styles";
import { colors } from "@/styles";
import { deletePost, getCategoriesByCommunity, getCommunity, getPosts, joinCommunity, leaveCommunity } from "@/services";
import type { PostDTO } from "@/types/post";
import type { CategoryDTO } from "@/types/category";
import { getCurrentUserId } from "@/utils/authStorage";
import { CategorySelect, Pagination } from "@/components/common";
import { canDeletePost } from "@/utils/community";
import type { MemberRank } from "@/types/community";

export function BoardScreen() {
  const navigate = useNavigate();
  const { boardId } = useParams();
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [communityName, setCommunityName] = useState<string>("");
  /** 서버 기준 승인된 모임원 여부 */
  const [isJoined, setIsJoined] = useState<boolean | null>(null);
  /** 가입 요청 직후(승인 전) — joined는 false라서 별도 표시 */
  const [joinRequestPending, setJoinRequestPending] = useState(false);
  const [membershipActionLoading, setMembershipActionLoading] = useState(false);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [searchValue, setSearchValue] = useState("");
  /** 검색 버튼으로 확정된 검색어(API에만 사용, 입력과 분리) */
  const appliedSearchRef = useRef("");
  /** null = 전체 카테고리 */
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [leaveModalVisible, setLeaveModalVisible] = useState(false);
  const [myRank, setMyRank] = useState<MemberRank | null>(null);

  /** 승인된 모임원만 게시글 상세·작성 (목록·검색·필터는 모두 공개) */
  const isApprovedMember = isJoined === true;
  const membershipResolved = isJoined !== null;

  useEffect(() => {
    if (!boardId) return;
    const cid = Number(boardId);
    setPosts([]);
    setTotalPages(1);
    setCategories([]);
    setSelectedCategoryId(null);
    setCurrentPage(1);
    setSearchValue("");
    appliedSearchRef.current = "";
    setIsJoined(null);
    setMyRank(null);
    setJoinRequestPending(false);
    setLeaveModalVisible(false);
    getCommunity(cid, { userId: getCurrentUserId() })
      .then((res) => {
        setCommunityName(res.data.communityName);
        setMyRank(res.data.myRank ?? null);
        setIsJoined(res.data.joined === true);
        if (res.data.joined === true) setJoinRequestPending(false);
      })
      .catch(() => {
        setIsJoined(false);
        setMyRank(null);
      });
    getCategoriesByCommunity(cid)
      .then((res) => {
        setCategories(res.data ?? []);
      })
      .catch(() => {
        setCategories([]);
      });
  }, [boardId]);

  useEffect(() => {
    if (!boardId) return;
    void loadPosts();
  }, [sortBy, currentPage, boardId, selectedCategoryId]);

  const loadPosts = async (pageOverride?: number) => {
    if (!boardId) return;
    try {
      setLoading(true);
      const pageSize = 10;
      const page = pageOverride ?? currentPage;
      const trimmed = appliedSearchRef.current.trim();
      const res = await getPosts({
        communityId: boardId ? Number(boardId) : undefined,
        categoryId: selectedCategoryId ?? undefined,
        limit: pageSize,
        offset: (page - 1) * pageSize,
        ...(trimmed ? { searchValue: trimmed } : {}),
      });
      const { items, totalCount } = res.data;
      setPosts(items);
      setTotalPages(Math.max(1, Math.ceil(Number(totalCount) / pageSize)));
    } catch (error) {
      console.error("Failed to load posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const blockDetailIfNotMember = () => {
    if (!isApprovedMember) {
      toast.error("모임에 가입한 회원만 게시글을 열어볼 수 있습니다.");
      return true;
    }
    return false;
  };
  const handleNavigateBack = () => {
    navigate("/home");
  };

  const handleToggleSortBy = () => {
    setSortBy(sortBy === "latest" ? "popular" : "latest");
  };

  const handleSelectCategory = (categoryId: number | null) => {
    setSelectedCategoryId(categoryId);
    setCurrentPage(1);
  };

  const handleSubmitSearch = () => {
    const trimmed = searchValue.trim();
    appliedSearchRef.current = trimmed;
    setSearchValue(trimmed);
    setCurrentPage(1);
    void loadPosts(1);
  };

  const handleClearSearch = () => {
    setSearchValue("");
    appliedSearchRef.current = "";
    setCurrentPage(1);
    void loadPosts(1);
  };

  const handleOpenPost = (postId: number) => {
    if (blockDetailIfNotMember()) return;
    navigate(`/post/${postId}`);
  };

  const refreshMembership = async (cid: number) => {
    try {
      const res = await getCommunity(cid, { userId: getCurrentUserId() });
      setCommunityName(res.data.communityName);
      setMyRank(res.data.myRank ?? null);
      setIsJoined(res.data.joined === true);
      if (res.data.joined === true) setJoinRequestPending(false);
    } catch {
      setIsJoined(false);
      setMyRank(null);
    }
  };

  const handleJoinCommunity = async () => {
    if (!boardId || membershipActionLoading) return;
    const cid = Number(boardId);
    setMembershipActionLoading(true);
    try {
      await joinCommunity({ communityId: cid, userId: getCurrentUserId() });
      setJoinRequestPending(true);
      toast.success(
        "가입 신청이 접수되었습니다. 관리자 승인 후 모임원으로 표시됩니다.",
      );
      await refreshMembership(cid);
    } catch {
      toast.error(
        "가입 처리에 실패했습니다. 이미 신청했거나 모임원일 수 있습니다.",
      );
    } finally {
      setMembershipActionLoading(false);
    }
  };

  const handleLeaveCommunity = () => {
    if (!boardId || membershipActionLoading) return;
    setLeaveModalVisible(true);
  };

  const confirmLeaveCommunity = async () => {
    if (!boardId) return;
    const cid = Number(boardId);
    const uid = getCurrentUserId();
    setLeaveModalVisible(false);
    setMembershipActionLoading(true);
    try {
      await leaveCommunity(cid, uid);
      setJoinRequestPending(false);
      toast.success("모임에서 탈퇴했습니다.");
      await refreshMembership(cid);
    } catch {
      toast.error("탈퇴 처리에 실패했습니다.");
    } finally {
      setMembershipActionLoading(false);
    }
  };

  const handleDeletePost = async (post: PostDTO) => {
    const currentUserId = getCurrentUserId();
    const isAuthor = post.userId === currentUserId;
    const message = isAuthor
      ? `"${post.title || post.content}" 게시글을 삭제하시겠습니까?`
      : `관리자 권한으로 "${post.title || post.content}" 게시글을 삭제하시겠습니까?`;
    if (!confirm(message)) return;

    try {
      await deletePost(post.id);
      await loadPosts();
    } catch (error) {
      console.error("Failed to delete post:", error);
      alert("게시글 삭제에 실패했습니다.");
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleNavigateBack}
        >
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" }}
            style={styles.headerAvatar}
          />
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>게시판</Text>
          </View>
          {isJoined !== null ? (
            <View style={styles.membershipRow}>
              {membershipActionLoading ? (
                <ActivityIndicator color={colors.primary} />
              ) : isJoined ? (
                <TouchableOpacity
                  style={styles.leaveCommunityButton}
                  onPress={handleLeaveCommunity}
                  activeOpacity={0.8}
                >
                  <Text style={styles.leaveCommunityButtonText}>모임 탈퇴</Text>
                </TouchableOpacity>
              ) : joinRequestPending ? (
                <View style={styles.joinPendingPill}>
                  <Text style={styles.joinPendingText}>가입 승인 대기 중</Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.joinCommunityButton}
                  onPress={handleJoinCommunity}
                  activeOpacity={0.8}
                >
                  <Text style={styles.joinCommunityButtonText}>모임 가입</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null}
        </View>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={
          isApprovedMember ? styles.scrollContent : styles.scrollContentCompact
        }
      >
        {/* Board Title Section */}
        <View style={styles.titleSection}>
          <View style={styles.iconContainer}>
            <Text style={styles.iconText}>🐕</Text>
          </View>
          <Text style={styles.boardTitle}>
            {communityName}{" "}
            <Text style={styles.fireEmoji}>🔥</Text>
          </Text>
        </View>

        {membershipResolved && !isApprovedMember ? (
          <View style={styles.membersOnlyBanner}>
            <Text style={styles.membersOnlyBannerText}>
              {joinRequestPending
                ? "가입 승인이 완료되면 게시글 상세 열람·작성을 이용할 수 있습니다."
                : "게시글 상세 열람·작성은 모임원만 가능합니다."}
            </Text>
          </View>
        ) : null}

        <View style={styles.actionsRow}>
          <CategorySelect
            variant="inline"
            includeAll
            categories={categories}
            value={selectedCategoryId}
            onChange={handleSelectCategory}
            disabled={categories.length === 0}
          />
        </View>

        {/* Post Search */}
        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <TextInput
              style={styles.searchInput}
              value={searchValue}
              onChangeText={setSearchValue}
              placeholder="제목 검색"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="search"
              onSubmitEditing={handleSubmitSearch}
              accessibilityLabel="게시글 검색어"
            />
            {searchValue.length > 0 ? (
              <TouchableOpacity
                onPress={handleClearSearch}
                hitSlop={SEARCH_CLEAR_HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel="검색어 지우기"
              >
                <Text style={styles.searchClearSymbol}>×</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              style={styles.searchSubmit}
              onPress={handleSubmitSearch}
              accessibilityRole="button"
              accessibilityLabel="검색"
            >
              <Search size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={handleToggleSortBy}
          >
            <Filter size={16} color={colors.textSecondary} />
            <Text style={styles.filterText}>{sortBy === "latest" ? "최신순" : "인기순"}</Text>
          </TouchableOpacity>
        </View>

        {/* Posts Table */}
        <View style={styles.tableContainer}>
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.col1]}>제목</Text>
            <Text style={[styles.tableHeaderText, styles.col2]}>날짜</Text>
            <Text style={[styles.tableHeaderText, styles.col3]}>조회수</Text>
          </View>

          {/* Table Rows */}
          {loading ? (
            <View style={styles.tableRow}>
              <Text style={styles.tableCell}>로딩 중...</Text>
            </View>
          ) : posts.length > 0 ? (
            posts.map((post) => {
              const showDelete = canDeletePost(
                post.userId,
                getCurrentUserId(),
                myRank,
              );
              return (
                <View key={post.id} style={styles.tableRow}>
                  <TouchableOpacity
                    style={styles.tableRowMain}
                    onPress={() => handleOpenPost(post.id)}
                  >
                    <Text style={[styles.tableCell, styles.col1]} numberOfLines={1}>
                      {post.title || post.content}
                    </Text>
                    <Text style={[styles.tableCell, styles.col2]}>
                      {post.createdAt ? post.createdAt.slice(0, 10) : ""}
                    </Text>
                    <Text style={[styles.tableCell, styles.col3]}>
                      {post.viewCount}
                    </Text>
                  </TouchableOpacity>
                  {showDelete ? (
                    <TouchableOpacity
                      style={styles.rowDeleteButton}
                      onPress={() => void handleDeletePost(post)}
                    >
                      <Trash2 size={18} color={colors.primary} />
                    </TouchableOpacity>
                  ) : null}
                </View>
              );
            })
          ) : (
            <View style={styles.tableRow}>
              <Text style={styles.tableCell}>게시글이 없습니다</Text>
            </View>
          )}
        </View>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </ScrollView>

      {isApprovedMember ? (
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => navigate(`/board/${boardId}/create`)}
        >
          <Plus size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      ) : null}

      <Modal
        visible={leaveModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLeaveModalVisible(false)}
      >
        <View style={styles.leaveModalRoot}>
          <View style={styles.leaveModalCard}>
            <Text style={styles.leaveModalTitle}>모임 탈퇴</Text>
            <Text style={styles.leaveModalMessage}>
              이 모임에서 나가시겠습니까?
            </Text>
            <View style={styles.leaveModalActions}>
              <TouchableOpacity
                style={styles.leaveModalCancel}
                onPress={() => setLeaveModalVisible(false)}
                disabled={membershipActionLoading}
              >
                <Text style={styles.leaveModalCancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.leaveModalConfirm}
                onPress={() => void confirmLeaveCommunity()}
                disabled={membershipActionLoading}
              >
                <Text style={styles.leaveModalConfirmText}>탈퇴</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}


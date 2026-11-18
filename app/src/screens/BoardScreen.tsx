import { useState, useEffect, useRef } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Modal } from "react-native";
import type { Insets } from "react-native";
import { toast } from "sonner";
import { useNavigate, useParams, useNavigationType } from "react-router";
import { ArrowLeft, Plus, Clock, Flame, Search, Settings2, Image as ImageIcon, Heart, Eye } from "lucide-react";
import { CroppedImage } from "@/components/common/CroppedImage";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
import type { ImageCrop } from "@/types/storage";
import {
  getCategoriesByCommunity,
  getCommunity,
  getPosts,
  isKickedFromCommunity,
  joinCommunity,
  leaveCommunity,
  toggleCommunityLike,
} from "@/services";
import type { PostDTO } from "@/types/post";
import type { CategoryDTO } from "@/types/category";
import { getCurrentUserId } from "@/utils/authStorage";
import { getCommunityImageUrl } from "@/utils/imageUrl";
import { CategorySelect, Pagination } from "@/components/common";
import { isCommunityManager } from "@/utils/community";
import type { MemberRank } from "@/types/community";

/** 검색 지우기 버튼 터치 영역 확대 (RN `hitSlop`) */
const SEARCH_CLEAR_HIT_SLOP: Insets = { top: 8, bottom: 8, left: 8, right: 8 };

export function BoardScreen() {
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { boardId } = useParams();
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [communityName, setCommunityName] = useState<string>("");
  const [communitySimpleIntroduce, setCommunitySimpleIntroduce] = useState<string>("");
  const [communityIntroduce, setCommunityIntroduce] = useState<string>("");
  const [communityLikeCount, setCommunityLikeCount] = useState<number>(0);
  const [communityLiked, setCommunityLiked] = useState<boolean>(false);
  const [communityImageUrl, setCommunityImageUrl] = useState<string | null>(null);
  const [communityImageCrop, setCommunityImageCrop] = useState<ImageCrop | null>(null);
  /** 서버 기준 승인된 모임원 여부 */
  const [isJoined, setIsJoined] = useState<boolean | null>(null);
  /** 가입 요청 직후(승인 전) — joined는 false라서 별도 표시 */
  const [joinRequestPending, setJoinRequestPending] = useState(false);
  /** 강제 퇴장(KICKED)된 모임 — 재가입 불가 */
  const [isKicked, setIsKicked] = useState(false);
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
  const canManageCommunity = isCommunityManager(myRank);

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
    setCommunityImageUrl(null);
    setCommunityImageCrop(null);
    setJoinRequestPending(false);
    setIsKicked(false);
    setLeaveModalVisible(false);
    getCommunity(cid, { userId: getCurrentUserId() })
      .then((res) => {
        setCommunityName(res.data.communityName);
        setCommunitySimpleIntroduce(res.data.simpleIntroduce?.trim() ?? "");
        setCommunityIntroduce(res.data.introduce?.trim() ?? "");
        setCommunityLikeCount(Number(res.data.likeCount ?? 0));
        setCommunityLiked(res.data.liked === true);
        setCommunityImageUrl(getCommunityImageUrl(res.data));
        setCommunityImageCrop(res.data.imageCrop ?? null);
        setMyRank(res.data.myRank ?? null);
        setIsJoined(res.data.joined === true);
        if (res.data.joined === true) setJoinRequestPending(false);
      })
      .catch(() => {
        setIsJoined(false);
        setMyRank(null);
      });
    isKickedFromCommunity(cid, getCurrentUserId())
      .then(setIsKicked)
      .catch(() => setIsKicked(false));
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
  }, [sortBy, currentPage, boardId, selectedCategoryId, navigationType]);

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
        sortType: sortBy === "popular" ? "MOST_LIKED" : "LATEST",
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

  const handleNavigateToManage = () => {
    navigate(`/board/${boardId}/manage`);
  };

  const handleToggleCommunityLike = async () => {
    if (!boardId) return;
    const cid = Number(boardId);
    const nextLiked = !communityLiked;
    setCommunityLiked(nextLiked);
    setCommunityLikeCount((count) => Math.max(0, count + (nextLiked ? 1 : -1)));
    try {
      await toggleCommunityLike(cid, getCurrentUserId());
    } catch {
      setCommunityLiked(!nextLiked);
      setCommunityLikeCount((count) => Math.max(0, count + (nextLiked ? -1 : 1)));
      toast.error("관심 모임 설정에 실패했습니다.");
    }
  };

  const handleToggleSortBy = () => {
    setSortBy((prev) => (prev === "latest" ? "popular" : "latest"));
    setCurrentPage(1);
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
    navigate(`/post/${postId}`, { state: { postListSource: "community" } });
  };

  const refreshMembership = async (cid: number) => {
    try {
      const res = await getCommunity(cid, { userId: getCurrentUserId() });
      setCommunityName(res.data.communityName);
      setCommunitySimpleIntroduce(res.data.simpleIntroduce?.trim() ?? "");
      setCommunityIntroduce(res.data.introduce?.trim() ?? "");
      setCommunityLikeCount(Number(res.data.likeCount ?? 0));
      setCommunityLiked(res.data.liked === true);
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
    if (isKicked) {
      toast.error("강제 탈퇴된 모임에는 다시 가입할 수 없습니다.");
      return;
    }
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
      const kicked = await isKickedFromCommunity(cid, getCurrentUserId()).catch(() => false);
      if (kicked) {
        setIsKicked(true);
        toast.error("강제 탈퇴된 모임에는 다시 가입할 수 없습니다.");
        return;
      }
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

  return (
    <View style={classStyle("board-screen__container")}>
      {/* Header */}
      <View style={classStyle("board-screen-header")}>
        <TouchableOpacity
          style={classStyle("board-screen-back-button")}
          onPress={handleNavigateBack}
        >
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <View style={classStyle("board-screen-header-content")}>
          <View style={classStyle("board-screen-header-title-wrap")}>
            <Text style={classStyle("board-screen-header-title")}>게시판</Text>
          </View>
          {isJoined !== null ? (
            <View style={classStyle("board-screen__membership-row")}>
              {membershipActionLoading ? (
                <ActivityIndicator color={colors.primary} />
              ) : isJoined ? (
                <TouchableOpacity
                  style={classStyle("board-screen__leave-community-button")}
                  onPress={handleLeaveCommunity}
                  activeOpacity={0.8}
                >
                  <Text style={classStyle("board-screen__leave-community-button-text")}>모임 탈퇴</Text>
                </TouchableOpacity>
              ) : isKicked ? (
                <View style={classStyle("board-screen__join-pending-pill")}>
                  <Text style={classStyle("board-screen__join-pending-text")}>가입 불가</Text>
                </View>
              ) : joinRequestPending ? (
                <View style={classStyle("board-screen__join-pending-pill")}>
                  <Text style={classStyle("board-screen__join-pending-text")}>가입 승인 대기 중</Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={classStyle("board-screen__join-community-button")}
                  onPress={handleJoinCommunity}
                  activeOpacity={0.8}
                >
                  <Text style={classStyle("board-screen__join-community-button-text")}>모임 가입</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null}
        </View>
      </View>

      <ScrollView
        style={classStyle("board-screen__scroll-container")}
        contentContainerStyle={classStyle(isApprovedMember ? "board-screen__scroll-content" : "board-screen__scroll-content-compact")}
      >
        {/* Board Title Section */}
        <View style={classStyle("board-screen__title-section")}>
          <View style={classStyle("board-screen__title-row")}>
            {communityImageUrl ? (
              <CroppedImage
                src={communityImageUrl}
                alt={communityName}
                className="board-screen__community-image"
                crop={communityImageCrop}
              />
            ) : (
              <View style={classStyle("board-screen__icon-container")}>
                <Text style={classStyle("board-screen__icon-text")}>🐕</Text>
              </View>
            )}
            <Text style={classStyle("board-screen__board-title")}>
              {communityName}{" "}
              <Text style={classStyle("board-screen__fire-emoji")}></Text>
            </Text>
            <TouchableOpacity
              style={classStyle(
                "board-screen__like-button",
                communityLiked && "board-screen__like-button-active",
              )}
              onPress={handleToggleCommunityLike}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={communityLiked ? "관심 모임 해제" : "관심 모임 등록"}
            >
              <Heart
                size={16}
                color={communityLiked ? colors.primary : colors.textSecondary}
                fill={communityLiked ? colors.primary : "none"}
              />
              <Text style={classStyle("board-screen__like-button-text")}>
                모임 관심 {communityLikeCount}
              </Text>
            </TouchableOpacity>
            {canManageCommunity ? (
              <TouchableOpacity
                style={classStyle("board-screen__manage-button")}
                onPress={handleNavigateToManage}
                activeOpacity={0.8}
              >
                <Settings2 size={16} color={colors.textPrimary} />
                <Text style={classStyle("board-screen__manage-button-text")}>모임 관리</Text>
              </TouchableOpacity>
            ) : null}
          </View>
          {communitySimpleIntroduce ? (
            <Text style={classStyle("board-screen__simple-description")}>
              {communitySimpleIntroduce}
            </Text>
          ) : null}
          {communityIntroduce ? (
            <Text style={classStyle("board-screen__detail-description")}>
              {communityIntroduce}
            </Text>
          ) : null}
        </View>

        {membershipResolved && !isApprovedMember ? (
          <View style={classStyle("board-screen__members-only-notice")}>
            <Text style={classStyle("board-screen__members-only-banner-text")}>
              {isKicked
                ? "강제 탈퇴된 모임입니다. 다시 가입할 수 없습니다."
                : joinRequestPending
                ? "가입 승인이 완료되면 게시글 상세 열람·작성을 이용할 수 있습니다."
                : "게시글 상세 열람·작성은 모임원만 가능합니다."}
            </Text>
          </View>
        ) : null}

        {/* Post Search */}
        <View style={classStyle("board-screen__search-row")}>
          <View style={classStyle("board-screen__search-input-wrap")}>
            <TextInput
              style={classStyle("board-screen__search-input")}
              value={searchValue}
              onChangeText={setSearchValue}
              placeholder="제목·내용 검색"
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
                <Text style={classStyle("board-screen__search-clear-symbol")}>×</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              style={classStyle("board-screen__search-submit")}
              onPress={handleSubmitSearch}
              accessibilityRole="button"
              accessibilityLabel="검색"
            >
              <Search size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={classStyle("board-screen__filter-button")}
            onPress={handleToggleSortBy}
          >
            {sortBy === "latest" ? (
              <Clock size={16} color={colors.textSecondary} />
            ) : (
              <Flame size={16} color={colors.textSecondary} />
            )}
            <Text style={classStyle("board-screen__filter-text")}>{sortBy === "latest" ? "최신순" : "인기순"}</Text>
          </TouchableOpacity>
        </View>

        <View style={classStyle("board-screen__actions-row")}>
          <CategorySelect
            variant="inline"
            includeAll
            showLabel={false}
            categories={categories}
            value={selectedCategoryId}
            onChange={handleSelectCategory}
            disabled={categories.length === 0}
          />
        </View>

        {/* Posts Table */}
        <View style={classStyle("board-screen__table-container")}>
          {/* Table Header */}
          <View style={classStyle("board-screen__table-header")}>
            <Text style={classStyle("board-screen__table-header-text", "board-screen__post-title-column")}>제목</Text>
            <Text style={classStyle("board-screen__table-header-text", "board-screen__author-column")}>작성자</Text>
            <Text style={classStyle("board-screen__table-header-text", "board-screen__date-column")}>날짜</Text>
            <Text style={classStyle("board-screen__table-header-text", "board-screen__count-column")}>좋아요</Text>
            <Text style={classStyle("board-screen__table-header-text", "board-screen__count-column")}>조회</Text>
          </View>

          {/* Table Rows */}
          {loading ? (
            <View style={classStyle("board-screen__table-row")}>
              <Text style={classStyle("board-screen__table-cell")}>로딩 중...</Text>
            </View>
          ) : posts.length > 0 ? (
            posts.map((post) => {
              return (
                <View key={post.id} style={classStyle("board-screen__table-row")}>
                  <TouchableOpacity
                    style={classStyle("board-screen__table-row-main")}
                    onPress={() => handleOpenPost(post.id)}
                  >
                    <View style={classStyle("board-screen__post-title-column", "board-screen__post-title-cell")}>
                      {post.image || post.images?.length ? <ImageIcon size={12} color={colors.textTertiary} /> : null}
                      <Text style={classStyle("board-screen__table-cell", "board-screen__post-title")} numberOfLines={1}>
                        {post.title || post.content}
                      </Text>
                    </View>
                    <Text style={classStyle("board-screen__table-cell", "board-screen__author-column")} numberOfLines={1}>
                      {post.authorNickname?.trim() || `사용자 ${post.userId}`}
                    </Text>
                    <Text style={classStyle("board-screen__table-cell", "board-screen__date-column")}>
                      {post.createdAt ? post.createdAt.slice(2, 10) : ""}
                    </Text>
                    <View style={classStyle("board-screen__count-column", "board-screen__post-count-cell")}>
                      <Heart size={11} color={colors.primary} />
                      <Text style={classStyle("board-screen__table-cell", "board-screen__post-count")}>{post.likeCount ?? 0}</Text>
                    </View>
                    <View style={classStyle("board-screen__count-column", "board-screen__post-count-cell")}>
                      <Eye size={11} color={colors.textTertiary} />
                      <Text style={classStyle("board-screen__table-cell", "board-screen__post-count")}>{post.viewCount}</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })
          ) : (
            <View style={classStyle("board-screen__table-row")}>
              <Text style={classStyle("board-screen__table-cell")}>게시글이 없습니다</Text>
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
          style={classStyle("board-screen__floating-button")}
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
        <View style={classStyle("board-screen__leave-modal-root")}>
          <View style={classStyle("board-screen__leave-modal-card")}>
            <Text style={classStyle("board-screen__leave-modal-title")}>모임 탈퇴</Text>
            <Text style={classStyle("board-screen__leave-modal-message")}>
              이 모임에서 나가시겠습니까?
            </Text>
            <View style={classStyle("board-screen__leave-modal-actions")}>
              <TouchableOpacity
                style={classStyle("board-screen__leave-modal-cancel")}
                onPress={() => setLeaveModalVisible(false)}
                disabled={membershipActionLoading}
              >
                <Text style={classStyle("board-screen__leave-modal-cancel-text")}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={classStyle("board-screen__leave-modal-confirm")}
                onPress={() => void confirmLeaveCommunity()}
                disabled={membershipActionLoading}
              >
                <Text style={classStyle("board-screen__leave-modal-confirm-text")}>탈퇴</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

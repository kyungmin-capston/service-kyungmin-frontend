import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Plus, Filter, Settings2, Trash2 } from "lucide-react";
import { styles } from "@/styles/screens/BoardScreen.styles";
import { colors } from "@/styles";
import { CategorySelect } from "@/components/common";
import type { CategoryOption } from "@/components/common";
import { deletePost, getCategoriesByCommunity, getCommunity, getPosts } from "@/services";
import type { PostDTO } from "@/types/post";
import { getCurrentUserId } from "@/utils/authStorage";
import { canDeletePost, isCommunityManager } from "@/utils/community";
import type { MemberRank } from "@/types/community";

export function BoardScreen() {
  const navigate = useNavigate();
  const { boardId } = useParams();
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [communityName, setCommunityName] = useState(
    "대형견 모임 (강남역 산책 모임)",
  );
  const [categoryTags, setCategoryTags] = useState<string[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [filterCategoryId, setFilterCategoryId] = useState<number | null>(null);
  const [myRank, setMyRank] = useState<MemberRank | null>(null);

  const canManageCommunity = isCommunityManager(myRank);

  useEffect(() => {
    if (!boardId) return;
    const cid = Number(boardId);
    getCommunity(cid, { userId: getCurrentUserId() })
      .then((res) => {
        setCommunityName(res.data.communityName);
        setMyRank(res.data.myRank ?? null);
      })
      .catch(() => {
        setMyRank(null);
      });
    getCategoriesByCommunity(cid)
      .then((res) => {
        const rows = (res.data ?? []).map((c) => ({ id: c.id, name: c.name }));
        setCategories(rows);
        setCategoryTags(rows.map((c) => c.name));
      })
      .catch(() => {
        setCategories([]);
        setCategoryTags([]);
      });
  }, [boardId]);

  useEffect(() => {
    loadPosts();
  }, [sortBy, currentPage, boardId, filterCategoryId]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const pageSize = 10;
      const res = await getPosts({
        communityId: boardId ? Number(boardId) : undefined,
        categoryId: filterCategoryId ?? undefined,
        limit: pageSize,
        offset: (currentPage - 1) * pageSize,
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

  const handleNavigateBack = () => {
    navigate("/home");
  };

  const handleNavigateToCreatePost = () => {
    navigate(`/board/${boardId}/create`);
  };

  const handleNavigateToManage = () => {
    navigate(`/board/${boardId}/manage`);
  };

  const handleNavigateToPost = (postId: number) => {
    navigate(`/post/${postId}`);
  };

  const handleToggleSortBy = () => {
    setSortBy(sortBy === "latest" ? "popular" : "latest");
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
          <Text style={styles.headerTitle}>게시판</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer}>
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

        {canManageCommunity ? (
          <View style={styles.manageRow}>
            <TouchableOpacity
              style={styles.manageButton}
              onPress={handleNavigateToManage}
            >
              <Settings2 size={18} color={colors.textPrimary} />
              <Text style={styles.manageButtonText}>커뮤니티 관리</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Category and Write Button */}
        <View style={styles.actionsRow}>
          <CategorySelect
            variant="inline"
            includeAll
            categories={categories}
            value={filterCategoryId}
            onChange={(id) => {
              setFilterCategoryId(id);
              setCurrentPage(1);
            }}
          />
          <TouchableOpacity
            style={styles.writeButton}
            onPress={handleNavigateToCreatePost}
          >
            <Text style={styles.writeButtonText}>게시글 작성</Text>
            <Plus size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Post Search */}
        <View style={styles.searchRow}>
          <TouchableOpacity style={styles.searchButton}>
            <Text style={styles.searchButtonText}>게시글 검색</Text>
          </TouchableOpacity>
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
                    onPress={() => navigate(`/post/${post.id}`)}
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

        {/* Pagination */}
        <View style={styles.pagination}>
          <TouchableOpacity style={styles.pageButton}>
            <Text style={styles.pageButtonText}>1</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pageButton}>
            <Text style={styles.pageText}>2</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pageButton}>
            <Text style={styles.pageText}>3</Text>
          </TouchableOpacity>
          <Text style={styles.pageText}>...</Text>
          <TouchableOpacity style={styles.pageButton}>
            <Text style={styles.pageText}>67</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pageButton}>
            <Text style={styles.pageText}>68</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}


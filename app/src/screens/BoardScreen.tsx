import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Plus, Filter } from "lucide-react";
import { styles } from "@/styles/screens/BoardScreen.styles";
import { colors } from "@/styles";
import { getCategoriesByCommunity, getCommunity, getPosts } from "@/services";
import type { PostDTO } from "@/types/post";
import type { CategoryDTO } from "@/types/category";
import { getCurrentUserId } from "@/utils/authStorage";
import { Pagination } from "@/components/common";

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
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  /** null = 전체 카테고리 */
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  useEffect(() => {
    if (!boardId) return;
    const cid = Number(boardId);
    setCategories([]);
    setSelectedCategoryId(null);
    setCurrentPage(1);
    getCommunity(cid, { userId: getCurrentUserId() })
      .then((res) => setCommunityName(res.data.communityName))
      .catch(() => { });
    getCategoriesByCommunity(cid)
      .then((res) => {
        setCategories(res.data ?? []);
      })
      .catch(() => { });
  }, [boardId]);

  useEffect(() => {
    void loadPosts();
  }, [sortBy, currentPage, boardId, selectedCategoryId]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const pageSize = 10;
      const res = await getPosts({
        communityId: boardId ? Number(boardId) : undefined,
        categoryId: selectedCategoryId ?? undefined,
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
    navigate(-1);
  };

  const handleToggleSortBy = () => {
    setSortBy(sortBy === "latest" ? "popular" : "latest");
  };

  const handleSelectCategory = (categoryId: number | null) => {
    setSelectedCategoryId(categoryId);
    setCurrentPage(1);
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
          <TouchableOpacity
            style={styles.writeButton}
            onPress={() => navigate(`/board/${boardId}/create`)}
          >
            <Text style={styles.writeButtonText}>게시글 작성</Text>
            <Plus size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Tags — 가로 스크롤 */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tagsScroll}
          contentContainerStyle={styles.tagsContainer}
          nestedScrollEnabled
        >
          <TouchableOpacity
            style={[styles.tag, selectedCategoryId === null && styles.tagActive]}
            onPress={() => handleSelectCategory(null)}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.tagText, selectedCategoryId === null && styles.tagTextActive]}
            >
              전체
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => {
            const selected = selectedCategoryId === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.tag, selected && styles.tagActive]}
                onPress={() => handleSelectCategory(cat.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.tagText, selected && styles.tagTextActive]}>{cat.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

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
            posts.map((post) => (
              <TouchableOpacity
                key={post.id}
                style={styles.tableRow}
                onPress={() => navigate(`/post/${post.id}`)}
              >
                <Text style={[styles.tableCell, styles.col1]} numberOfLines={1}>
                  {post.title || post.content}
                </Text>
                <Text style={[styles.tableCell, styles.col2]}>
                  {post.createdAt ? post.createdAt.slice(0, 10) : ""}
                </Text>
                <Text style={[styles.tableCell, styles.col3]}>{post.viewCount}</Text>
              </TouchableOpacity>
            ))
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
    </View>
  );
}


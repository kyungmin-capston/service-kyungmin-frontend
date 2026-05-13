import { useState, useEffect, useRef } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput } from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Plus, Filter, Search } from "lucide-react";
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
  const [communityName, setCommunityName] = useState<string>("");
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [searchValue, setSearchValue] = useState("");
  /** 검색 버튼으로 확정된 검색어(API에만 사용, 입력과 분리) */
  const appliedSearchRef = useRef("");
  /** null = 전체 카테고리 */
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  useEffect(() => {
    if (!boardId) return;
    const cid = Number(boardId);
    setCategories([]);
    setSelectedCategoryId(null);
    setCurrentPage(1);
    setSearchValue("");
    appliedSearchRef.current = "";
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

  const loadPosts = async (pageOverride?: number) => {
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

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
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
          {/* <TouchableOpacity
            style={styles.writeButton}
            onPress={() => navigate(`/board/${boardId}/create`)}
          >
            <Text style={styles.writeButtonText}>게시글 작성</Text>
            <Plus size={20} color={colors.textPrimary} />
          </TouchableOpacity> */}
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
          <View style={styles.searchInputWrap}>
            <TextInput
              style={styles.searchInput}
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
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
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

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigate(`/board/${boardId}/create`)}
      >
        <Plus size={24} color={colors.textPrimary} />
      </TouchableOpacity>
    </View>
  );
}


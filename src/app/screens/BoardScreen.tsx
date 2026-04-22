import { useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Plus, Filter } from "lucide-react";

export function BoardScreen() {
  const navigate = useNavigate();
  const { boardId } = useParams();
  const [sortBy, setSortBy] = useState("최신순");

  // Mock data
  const posts = [
    { id: 1, title: "제목", author: "1111111111111", date: "2026/3/26", views: 12 },
    { id: 2, title: "날짜", author: "2222222222", date: "2026/3/26", views: 12 },
    { id: 3, title: "조회수", author: "333333333", date: "2026/3/26", views: 12 },
    { id: 4, title: "", author: "44444444444444", date: "2026/3/26", views: 12 },
    { id: 5, title: "", author: "511111111111111", date: "2026/3/26", views: 12 },
    { id: 6, title: "", author: "622222222222", date: "2026/3/26", views: 12 },
    { id: 7, title: "", author: "73333333333", date: "2026/3/26", views: 12 },
    { id: 8, title: "", author: "84444444444444", date: "2026/3/26", views: 12 },
    { id: 9, title: "", author: "911111111111111", date: "2026/3/26", views: 12 },
    { id: 10, title: "", author: "1022222222222", date: "2026/3/26", views: 12 },
  ];

  const totalPages = 68;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate("/")}
        >
          <ArrowLeft size={24} color="#ffffff" />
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
            대형견 모임 (강남역 산책 모임){" "}
            <Text style={styles.fireEmoji}>🔥</Text>
          </Text>
        </View>

        {/* Tags */}
        <View style={styles.tagsContainer}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>스포</Text>
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>의상</Text>
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>적극적 ~</Text>
          </View>
        </View>

        {/* Category and Write Button */}
        <View style={styles.actionsRow}>
          <View style={styles.categoryContainer}>
            <Text style={styles.categoryLabel}>카테고리</Text>
            <Text style={styles.categoryValue}>#C</Text>
            <Text style={styles.arrow}>▸</Text>
          </View>
          <TouchableOpacity 
            style={styles.writeButton}
            onPress={() => navigate(`/board/${boardId}/create`)}
          >
            <Text style={styles.writeButtonText}>게시글 작성</Text>
            <Plus size={20} color="#333" />
          </TouchableOpacity>
        </View>

        {/* Post Search */}
        <View style={styles.searchRow}>
          <TouchableOpacity style={styles.searchButton}>
            <Text style={styles.searchButtonText}>게시글 검색</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setSortBy(sortBy === "최신순" ? "인기순" : "최신순")}
          >
            <Filter size={16} color="#666" />
            <Text style={styles.filterText}>{sortBy}</Text>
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
          {posts.map((post, index) => (
            <TouchableOpacity
              key={post.id}
              style={styles.tableRow}
              onPress={() => navigate(`/post/${post.id}`)}
            >
              <Text style={[styles.tableCell, styles.col1]} numberOfLines={1}>
                {post.title || post.author}
              </Text>
              <Text style={[styles.tableCell, styles.col2]}>{post.date}</Text>
              <Text style={[styles.tableCell, styles.col3]}>{post.views}</Text>
            </TouchableOpacity>
          ))}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFEF0",
  },
  header: {
    backgroundColor: "#2B2B2B",
    paddingTop: 44,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5E5E5",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
  },
  scrollContainer: {
    flex: 1,
  },
  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFE5B4",
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    fontSize: 24,
  },
  boardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    lineHeight: 22,
  },
  fireEmoji: {
    fontSize: 16,
  },
  tagsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F0F0F0",
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: "#666",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#ffffff",
  },
  categoryContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryLabel: {
    fontSize: 14,
    color: "#666",
  },
  categoryValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  arrow: {
    fontSize: 14,
    color: "#999",
  },
  writeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  writeButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  searchButton: {
    flex: 1,
    backgroundColor: "#F0F0F0",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  searchButtonText: {
    fontSize: 14,
    color: "#999",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F0F0F0",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  filterText: {
    fontSize: 14,
    color: "#666",
  },
  tableContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  tableCell: {
    fontSize: 13,
    color: "#333",
  },
  col1: {
    flex: 2,
  },
  col2: {
    flex: 1,
    textAlign: "center",
  },
  col3: {
    width: 50,
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  pageButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 6,
    backgroundColor: "#333",
  },
  pageButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  pageText: {
    fontSize: 14,
    color: "#666",
  },
});
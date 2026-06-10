import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { Trash2, RefreshCw } from "lucide-react";
import { getPosts, deletePost } from "@/services";
import type { PostDTO } from "@/types/post";
import { styles } from "@/styles/screens/admin/AdminScreen.styles";

export function AdminPostsScreen() {
  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const LIMIT = 20;

  useEffect(() => { loadPosts(0); }, []);

  const loadPosts = async (newOffset: number) => {
    setLoading(true);
    try {
      const res = await getPosts({ limit: LIMIT, offset: newOffset });
      setPosts(res.data.items ?? []);
      setTotalCount(Number(res.data.totalCount ?? 0));
      setOffset(newOffset);
    } catch {} finally { setLoading(false); }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`'${title}' 게시글을 삭제하시겠습니까?`)) return;
    try {
      await deletePost(id);
      await loadPosts(offset);
    } catch { alert("삭제에 실패했습니다."); }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, styles.headerRow]}>
        <Text style={styles.headerTitleNoMargin}>게시글 관리</Text>
        <TouchableOpacity onPress={() => loadPosts(0)}>
          <RefreshCw size={18} />
        </TouchableOpacity>
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, styles.colNarrow]}>ID</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>제목</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>작성자</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>조회수</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>작성일</Text>
        <Text style={[styles.tableHeaderText, styles.colNarrow]}></Text>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : posts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>게시글이 없어요</Text>
          </View>
        ) : (
          posts.map((post) => (
            <View key={post.id} style={styles.tableRow}>
              <Text style={[styles.tableCellSub, styles.colNarrow]}>{post.id}</Text>
              <Text style={[styles.tableCell, styles.colNormal]} numberOfLines={1}>{post.title ?? post.content}</Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>{post.userId ?? "-"}</Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>{post.viewCount ?? 0}</Text>
              <Text style={[styles.tableCellSmall, styles.colNormal]}>{post.createdAt?.slice(0, 10) ?? "-"}</Text>
              <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(post.id, post.title ?? post.content ?? "")}>
                <Trash2 size={16} color="#F44336" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.pagination}>
        <Text style={styles.paginationText}>총 {totalCount}개</Text>
        <View style={styles.paginationButtons}>
          <TouchableOpacity
            onPress={() => loadPosts(Math.max(0, offset - LIMIT))}
            disabled={offset === 0}
            style={[styles.pageButton, offset === 0 ? styles.pageButtonDisabled : styles.pageButtonActive]}
          >
            <Text style={offset === 0 ? styles.pageButtonTextDisabled : styles.pageButtonText}>이전</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadPosts(offset + LIMIT)}
            disabled={offset + LIMIT >= totalCount}
            style={[styles.pageButton, offset + LIMIT >= totalCount ? styles.pageButtonDisabled : styles.pageButtonActive]}
          >
            <Text style={offset + LIMIT >= totalCount ? styles.pageButtonTextDisabled : styles.pageButtonText}>다음</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
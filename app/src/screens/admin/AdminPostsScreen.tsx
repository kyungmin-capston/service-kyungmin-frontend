import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { Trash2, RefreshCw } from "lucide-react";
import { getPosts, deletePost } from "@/services";
import type { PostDTO } from "@/types/post";
import { colors, spacing, borderRadius } from "@/styles";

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
    <View style={{ flex: 1, backgroundColor: colors.backgroundCream }}>
      <View style={{
        backgroundColor: colors.white, paddingHorizontal: spacing.xl,
        paddingTop: spacing.xl, paddingBottom: spacing.lg,
        borderBottomWidth: 1, borderBottomColor: colors.gray200,
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: colors.textPrimary }}>
          게시글 관리
        </Text>
        <TouchableOpacity onPress={() => loadPosts(0)}>
          <RefreshCw size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1 }}>
        <View style={{
          flexDirection: "row", backgroundColor: colors.gray100,
          paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
          borderBottomWidth: 1, borderBottomColor: colors.gray200,
        }}>
          {["ID", "제목", "작성자", "조회수", "작성일", ""].map((h, i) => (
            <Text key={i} style={{
              flex: i === 0 ? 0.5 : i === 5 ? 0.5 : 1,
              fontSize: 12, fontWeight: "600", color: colors.textSecondary,
            }}>{h}</Text>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
        ) : posts.length === 0 ? (
          <View style={{ padding: 40, alignItems: "center" }}>
            <Text style={{ color: colors.textSecondary }}>게시글이 없어요</Text>
          </View>
        ) : (
          posts.map((post) => (
            <View key={post.id} style={{
              flexDirection: "row", alignItems: "center",
              paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
              borderBottomWidth: 1, borderBottomColor: colors.gray200,
              backgroundColor: colors.white,
            }}>
              <Text style={{ flex: 0.5, fontSize: 13, color: colors.textSecondary }}>{post.id}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textPrimary }} numberOfLines={1}>{post.title ?? post.content}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary }}>{post.userNickname ?? "-"}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary }}>{post.viewCount ?? 0}</Text>
              <Text style={{ flex: 1, fontSize: 12, color: colors.textSecondary }}>{post.createdAt?.slice(0, 10) ?? "-"}</Text>
              <TouchableOpacity
                style={{ flex: 0.5, alignItems: "center" }}
                onPress={() => handleDelete(post.id, post.title ?? post.content ?? "")}
              >
                <Trash2 size={16} color={colors.error} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <View style={{
        flexDirection: "row", justifyContent: "space-between", alignItems: "center",
        padding: spacing.lg, backgroundColor: colors.white,
        borderTopWidth: 1, borderTopColor: colors.gray200,
      }}>
        <Text style={{ fontSize: 13, color: colors.textSecondary }}>총 {totalCount}개</Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <TouchableOpacity
            onPress={() => loadPosts(Math.max(0, offset - LIMIT))}
            disabled={offset === 0}
            style={{
              paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
              borderRadius: borderRadius.md, borderWidth: 1,
              borderColor: offset === 0 ? colors.gray200 : colors.primary,
            }}
          >
            <Text style={{ color: offset === 0 ? colors.textTertiary : colors.primary, fontSize: 13 }}>이전</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadPosts(offset + LIMIT)}
            disabled={offset + LIMIT >= totalCount}
            style={{
              paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
              borderRadius: borderRadius.md, borderWidth: 1,
              borderColor: offset + LIMIT >= totalCount ? colors.gray200 : colors.primary,
            }}
          >
            <Text style={{ color: offset + LIMIT >= totalCount ? colors.textTertiary : colors.primary, fontSize: 13 }}>다음</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Trash2, RefreshCw } from "lucide-react";
import { getCommunity, getPosts, deletePost } from "@/services";
import type { PostDTO } from "@/types/post";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

export function AdminPostsScreen() {
  const navigate = useNavigate();
  const { communityId: communityIdParam } = useParams();
  const communityId = Number(communityIdParam);

  const [communityName, setCommunityName] = useState("");
  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const limit = 10;

  const loadPosts = useCallback(
    async (newOffset: number) => {
      if (!communityId || Number.isNaN(communityId)) return;
      setLoading(true);
      try {
        const res = await getPosts({
          communityId,
          limit,
          offset: newOffset,
        });
        setPosts(res.data.items ?? []);
        setTotalCount(Number(res.data.totalCount ?? 0));
        setOffset(newOffset);
      } catch {
      } finally {
        setLoading(false);
      }
    },
    [communityId],
  );

  useEffect(() => {
    if (!communityId || Number.isNaN(communityId)) return;
    void getCommunity(communityId)
      .then((res) => setCommunityName(res.data.communityName ?? ""))
      .catch(() => setCommunityName(""));
    void loadPosts(0);
  }, [communityId, loadPosts]);

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`'${title}' 게시글을 삭제하시겠습니까?`)) return;
    try {
      await deletePost(id);
      await loadPosts(offset);
    } catch {
      alert("삭제에 실패했습니다.");
    }
  };

  return (
    <View style={classStyle("admin-screen__container")}>
      <View style={classStyle("admin-screen-header")}>
        <TouchableOpacity
          style={classStyle("admin-screen-back-row")}
          onPress={() => navigate("/admin/communities")}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
          <Text style={classStyle("admin-screen-back-text")}>커뮤니티 관리</Text>
        </TouchableOpacity>
        <View style={classStyle("admin-screen-header-row")}>
          <Text style={classStyle("admin-screen-header-title-no-margin")}>
            {communityName ? `${communityName} · 게시글 관리` : "게시글 관리"}
          </Text>
          <TouchableOpacity onPress={() => loadPosts(0)}>
            <RefreshCw size={18} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={classStyle("admin-screen__table-header")}>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-narrow")}>ID</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>제목</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>작성자</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>조회수</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>작성일</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-narrow")}></Text>
      </View>

      <ScrollView style={classStyle("admin-screen__list")}>
        {loading ? (
          <ActivityIndicator style={classStyle("admin-screen__loading")} />
        ) : posts.length === 0 ? (
          <View style={classStyle("admin-screen__empty-container")}>
            <Text style={classStyle("admin-screen__empty-text")}>게시글이 없어요</Text>
          </View>
        ) : (
          posts.map((post) => (
            <View key={post.id} style={classStyle("admin-screen__table-row")}>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-narrow")}>{post.id}</Text>
              <Text style={classStyle("admin-screen__table-cell", "admin-screen__col-normal")} numberOfLines={1}>
                {post.title ?? post.content}
              </Text>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")}>
                {post.userId ?? "-"}
              </Text>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")}>
                {post.viewCount ?? 0}
              </Text>
              <Text style={classStyle("admin-screen__table-cell-small", "admin-screen__col-normal")}>
                {post.createdAt?.slice(0, 10) ?? "-"}
              </Text>
              <TouchableOpacity
                style={classStyle("admin-screen__delete-button")}
                onPress={() =>
                  handleDelete(post.id, post.title ?? post.content ?? "")
                }
              >
                <Trash2 size={16} color={colors.error} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <View style={classStyle("admin-screen__pagination")}>
        <Text style={classStyle("admin-screen__pagination-text")}>총 {totalCount}개</Text>
        <View style={classStyle("admin-screen__pagination-buttons")}>
          <TouchableOpacity
            onPress={() => loadPosts(Math.max(0, offset - limit))}
            disabled={offset === 0}
            style={classStyle(
              "admin-screen__page-button",
              offset === 0 ? "admin-screen__page-button-disabled" : "admin-screen__page-button-active",
            )}
          >
            <Text
              style={classStyle(offset === 0 ? "admin-screen__page-button-text-disabled" : "admin-screen__page-button-text")}
            >
              이전
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadPosts(offset + limit)}
            disabled={offset + limit >= totalCount}
            style={classStyle(
              "admin-screen__page-button",
              offset + limit >= totalCount ? "admin-screen__page-button-disabled" : "admin-screen__page-button-active",
            )}
          >
            <Text
              style={classStyle(offset + limit >= totalCount ? "admin-screen__page-button-text-disabled" : "admin-screen__page-button-text")}
            >
              다음
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

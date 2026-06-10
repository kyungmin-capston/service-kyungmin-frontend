import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { Trash2, Search, RefreshCw } from "lucide-react";
import { searchCommunities, deleteCommunity } from "@/services";
import type { CommunityDTO } from "@/types/community";
import { colors, spacing, borderRadius } from "@/styles";

export function AdminCommunitiesScreen() {
  const [communities, setCommunities] = useState<CommunityDTO[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const SIZE = 20;

  useEffect(() => { loadCommunities(0); }, []);

  const loadCommunities = async (newPage: number) => {
    setLoading(true);
    try {
      const res = await searchCommunities({
        keyword: keyword || undefined,
        page: newPage,
        size: SIZE,
        sortType: "LATEST",
      });
      setCommunities(res.data.content ?? []);
      setTotalCount(Number(res.data.totalElements ?? 0));
      setPage(newPage);
    } catch {} finally { setLoading(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`'${name}' 커뮤니티를 삭제하시겠습니까?`)) return;
    try {
      await deleteCommunity(id);
      await loadCommunities(page);
    } catch { alert("삭제에 실패했습니다."); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.backgroundCream }}>
      <View style={{
        backgroundColor: colors.white, paddingHorizontal: spacing.xl,
        paddingTop: spacing.xl, paddingBottom: spacing.lg,
        borderBottomWidth: 1, borderBottomColor: colors.gray200,
      }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: spacing.md }}>
          커뮤니티 관리
        </Text>
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={{
            flex: 1, flexDirection: "row", alignItems: "center",
            backgroundColor: colors.gray100, borderRadius: borderRadius.md,
            paddingHorizontal: spacing.md, gap: spacing.sm,
          }}>
            <Search size={16} color={colors.textTertiary} />
            <TextInput
              style={{ flex: 1, fontSize: 14, color: colors.textPrimary, paddingVertical: spacing.sm }}
              placeholder="커뮤니티 이름 검색"
              placeholderTextColor={colors.placeholder}
              value={keyword}
              onChangeText={setKeyword}
              onSubmitEditing={() => loadCommunities(0)}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity
            onPress={() => loadCommunities(0)}
            style={{
              backgroundColor: colors.primary, borderRadius: borderRadius.md,
              paddingHorizontal: spacing.lg, justifyContent: "center",
            }}
          >
            <Text style={{ color: colors.white, fontWeight: "600" }}>검색</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { setKeyword(""); loadCommunities(0); }}
            style={{
              borderRadius: borderRadius.md, paddingHorizontal: spacing.md,
              justifyContent: "center", borderWidth: 1, borderColor: colors.gray200,
            }}
          >
            <RefreshCw size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }}>
        <View style={{
          flexDirection: "row", backgroundColor: colors.gray100,
          paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
          borderBottomWidth: 1, borderBottomColor: colors.gray200,
        }}>
          {["ID", "커뮤니티명", "소개", "좋아요", "멤버", ""].map((h, i) => (
            <Text key={i} style={{
              flex: i === 0 ? 0.5 : i === 5 ? 0.5 : 1,
              fontSize: 12, fontWeight: "600", color: colors.textSecondary,
            }}>{h}</Text>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
        ) : communities.length === 0 ? (
          <View style={{ padding: 40, alignItems: "center" }}>
            <Text style={{ color: colors.textSecondary }}>커뮤니티가 없어요</Text>
          </View>
        ) : (
          communities.map((c) => (
            <View key={c.id} style={{
              flexDirection: "row", alignItems: "center",
              paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
              borderBottomWidth: 1, borderBottomColor: colors.gray200,
              backgroundColor: colors.white,
            }}>
              <Text style={{ flex: 0.5, fontSize: 13, color: colors.textSecondary }}>{c.id}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textPrimary }} numberOfLines={1}>{c.communityName}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary }} numberOfLines={1}>{c.simpleIntroduce}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary }}>{String(c.likeCount)}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary }}>{String(c.memberCount)}</Text>
              <TouchableOpacity
                style={{ flex: 0.5, alignItems: "center" }}
                onPress={() => handleDelete(c.id, c.communityName)}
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
            onPress={() => loadCommunities(Math.max(0, page - 1))}
            disabled={page === 0}
            style={{
              paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
              borderRadius: borderRadius.md, borderWidth: 1,
              borderColor: page === 0 ? colors.gray200 : colors.primary,
            }}
          >
            <Text style={{ color: page === 0 ? colors.textTertiary : colors.primary, fontSize: 13 }}>이전</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadCommunities(page + 1)}
            disabled={(page + 1) * SIZE >= totalCount}
            style={{
              paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
              borderRadius: borderRadius.md, borderWidth: 1,
              borderColor: (page + 1) * SIZE >= totalCount ? colors.gray200 : colors.primary,
            }}
          >
            <Text style={{ color: (page + 1) * SIZE >= totalCount ? colors.textTertiary : colors.primary, fontSize: 13 }}>다음</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
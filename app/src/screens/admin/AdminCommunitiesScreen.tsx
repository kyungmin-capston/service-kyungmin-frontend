import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { Trash2, Search, RefreshCw } from "lucide-react";
import { searchCommunities, deleteCommunity } from "@/services";
import type { CommunityDTO } from "@/types/community";
import { styles } from "@/styles/screens/admin/AdminScreen.styles";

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
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>커뮤니티 관리</Text>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Search size={16} />
            <TextInput
              style={styles.searchInput}
              placeholder="커뮤니티 이름 검색"
              value={keyword}
              onChangeText={setKeyword}
              onSubmitEditing={() => loadCommunities(0)}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity style={styles.searchButton} onPress={() => loadCommunities(0)}>
            <Text style={styles.searchButtonText}>검색</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetButton} onPress={() => { setKeyword(""); loadCommunities(0); }}>
            <RefreshCw size={16} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, styles.colNarrow]}>ID</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>커뮤니티명</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>소개</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>좋아요</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>멤버</Text>
        <Text style={[styles.tableHeaderText, styles.colNarrow]}></Text>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : communities.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>커뮤니티가 없어요</Text>
          </View>
        ) : (
          communities.map((c) => (
            <View key={c.id} style={styles.tableRow}>
              <Text style={[styles.tableCellSub, styles.colNarrow]}>{c.id}</Text>
              <Text style={[styles.tableCell, styles.colNormal]} numberOfLines={1}>{c.communityName}</Text>
              <Text style={[styles.tableCellSub, styles.colNormal]} numberOfLines={1}>{c.simpleIntroduce}</Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>{String(c.likeCount)}</Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>{String(c.memberCount)}</Text>
              <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(c.id, c.communityName)}>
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
            onPress={() => loadCommunities(Math.max(0, page - 1))}
            disabled={page === 0}
            style={[styles.pageButton, page === 0 ? styles.pageButtonDisabled : styles.pageButtonActive]}
          >
            <Text style={page === 0 ? styles.pageButtonTextDisabled : styles.pageButtonText}>이전</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadCommunities(page + 1)}
            disabled={(page + 1) * SIZE >= totalCount}
            style={[styles.pageButton, (page + 1) * SIZE >= totalCount ? styles.pageButtonDisabled : styles.pageButtonActive]}
          >
            <Text style={(page + 1) * SIZE >= totalCount ? styles.pageButtonTextDisabled : styles.pageButtonText}>다음</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
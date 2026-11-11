import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { useNavigate } from "react-router";
import { Trash2, Search, RefreshCw, Users, Tag, ChevronRight } from "lucide-react";
import { searchCommunities, deleteCommunity } from "@/services";
import type { CommunityDTO } from "@/types/community";
import { styles } from "@/styles/screens/admin/AdminScreen.styles";

export function AdminCommunitiesScreen() {
  const navigate = useNavigate();
  const [communities, setCommunities] = useState<CommunityDTO[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const size = 10;

  useEffect(() => { loadCommunities(0); }, []);

  const loadCommunities = async (newPage: number) => {
    setLoading(true);
    try {
      const res = await searchCommunities({
        keyword: keyword || undefined,
        page: newPage,
        size: size,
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
      <View id="admin-screen-header">
        <Text id="admin-screen-header-title">커뮤니티 관리</Text>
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
        <View style={styles.colNarrow}>
          <Text style={styles.tableHeaderText}>ID</Text>
        </View>
        <View style={styles.colNormal}>
          <Text style={styles.tableHeaderText}>커뮤니티명</Text>
        </View>
        <View style={styles.colNormal}>
          <Text style={styles.tableHeaderText}>소개</Text>
        </View>
        <View style={styles.colNormal}>
          <Text style={styles.tableHeaderText}>좋아요</Text>
        </View>
        <View style={styles.colNormal}>
          <Text style={styles.tableHeaderText}>멤버</Text>
        </View>
        <View style={styles.colAction}>
          <Text style={[styles.tableHeaderText, styles.tableHeaderTextCenter]}>회원</Text>
        </View>
        <View style={styles.colAction}>
          <Text style={[styles.tableHeaderText, styles.tableHeaderTextCenter]}>카테고리</Text>
        </View>
        <View style={styles.colDelete}>
          <Text style={[styles.tableHeaderText, styles.tableHeaderTextCenter]}>삭제</Text>
        </View>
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
            <TouchableOpacity
              key={c.id}
              style={styles.tableRowPressable}
              onPress={() => navigate(`/admin/communities/${c.id}/posts`)}
              activeOpacity={0.7}
            >
              <Text style={[styles.tableCellSub, styles.colNarrow]}>{c.id}</Text>
              <View style={[styles.colNormal, styles.rowTitleCell]}>
                <Text style={[styles.tableCell, { flex: 1 }]} numberOfLines={1}>
                  {c.communityName}
                </Text>
                <ChevronRight size={14} color="#999" />
              </View>
              <Text style={[styles.tableCellSub, styles.colNormal]} numberOfLines={1}>
                {c.simpleIntroduce}
              </Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>
                {String(c.likeCount)}
              </Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>
                {String(c.memberCount)}
              </Text>
              <View style={styles.colAction}>
                <TouchableOpacity
                  style={styles.rowActionButton}
                  onPress={() => navigate(`/admin/communities/${c.id}/members`)}
                >
                  <Users size={14} color="#fff" />
                  <Text style={styles.rowActionButtonText}>회원</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.colAction}>
                <TouchableOpacity
                  style={styles.rowActionButton}
                  onPress={() => navigate(`/admin/communities/${c.id}/categories`)}
                >
                  <Tag size={14} color="#fff" />
                  <Text style={styles.rowActionButtonText}>카테고리</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.colDelete}>
                <TouchableOpacity
                  style={styles.deleteIconButton}
                  onPress={() => void handleDelete(c.id, c.communityName)}
                >
                  <Trash2 size={16} color="#F44336" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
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
            disabled={(page + 1) * size >= totalCount}
            style={[styles.pageButton, (page + 1) * size >= totalCount ? styles.pageButtonDisabled : styles.pageButtonActive]}
          >
            <Text style={(page + 1) * size >= totalCount ? styles.pageButtonTextDisabled : styles.pageButtonText}>다음</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
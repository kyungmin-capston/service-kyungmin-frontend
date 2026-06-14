import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { Trash2, Search, RefreshCw } from "lucide-react";
import { getUsers, deleteUser } from "@/services";
import type { UserDTO } from "@/types/user";
import { styles } from "@/styles/screens/admin/AdminScreen.styles";

export function AdminUsersScreen() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [offset, setOffset] = useState(0);
  const limit = 10;

  useEffect(() => { loadUsers(0); }, []);

  const loadUsers = async (newOffset: number) => {
    setLoading(true);
    try {
      const res = await getUsers({
        searchValue: searchValue || null,
        limit: limit,
        offset: newOffset,
      });
      setUsers(res.data.users ?? []);
      setTotalCount(res.data.totalCount ?? 0);
      setOffset(newOffset);
    } catch {} finally { setLoading(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`'${name}' 회원을 삭제하시겠습니까?`)) return;
    try {
      await deleteUser(id);
      await loadUsers(offset);
    } catch { alert("삭제에 실패했습니다."); }
  };

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>회원 관리</Text>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Search size={16} />
            <TextInput
              style={styles.searchInput}
              placeholder="아이디, 닉네임, 이메일 검색"
              value={searchValue}
              onChangeText={setSearchValue}
              onSubmitEditing={() => loadUsers(0)}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity style={styles.searchButton} onPress={() => loadUsers(0)}>
            <Text style={styles.searchButtonText}>검색</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetButton} onPress={() => { setSearchValue(""); loadUsers(0); }}>
            <RefreshCw size={16} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 테이블 헤더 */}
      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, styles.colNarrow]}>ID</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>아이디</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>닉네임</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>이메일</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>지역</Text>
        <Text style={[styles.tableHeaderText, styles.colNormal]}>가입일</Text>
        <Text style={[styles.tableHeaderText, styles.colNarrow]}></Text>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : users.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>회원이 없어요</Text>
          </View>
        ) : (
          users.map((user) => (
            <View key={user.id} style={styles.tableRow}>
              <Text style={[styles.tableCellSub, styles.colNarrow]}>{user.id}</Text>
              <Text style={[styles.tableCell, styles.colNormal]}>{user.userName}</Text>
              <Text style={[styles.tableCell, styles.colNormal]}>{user.userNickname}</Text>
              <Text style={[styles.tableCellSub, styles.colNormal]} numberOfLines={1}>{user.userEmail ?? "-"}</Text>
              <Text style={[styles.tableCellSub, styles.colNormal]}>{user.region ?? "-"}</Text>
              <Text style={[styles.tableCellSmall, styles.colNormal]}>{user.createdAt?.slice(0, 10) ?? "-"}</Text>
              <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(user.id, user.userName)}>
                <Trash2 size={16} color="#F44336" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* 페이지네이션 */}
      <View style={styles.pagination}>
        <Text style={styles.paginationText}>총 {totalCount}명</Text>
        <View style={styles.paginationButtons}>
          <TouchableOpacity
            onPress={() => loadUsers(Math.max(0, offset - limit))}
            disabled={offset === 0}
            style={[styles.pageButton, offset === 0 ? styles.pageButtonDisabled : styles.pageButtonActive]}
          >
            <Text style={offset === 0 ? styles.pageButtonTextDisabled : styles.pageButtonText}>이전</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadUsers(offset + limit)}
            disabled={offset + limit >= totalCount}
            style={[styles.pageButton, offset + limit >= totalCount ? styles.pageButtonDisabled : styles.pageButtonActive]}
          >
            <Text style={offset + limit >= totalCount ? styles.pageButtonTextDisabled : styles.pageButtonText}>다음</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
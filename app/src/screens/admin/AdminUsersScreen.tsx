import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { Trash2, Search, RefreshCw } from "lucide-react";
import { getUsers, deleteUser } from "@/services";
import type { UserDTO } from "@/types/user";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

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
        userNickname: searchValue || null,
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
    <View style={classStyle("admin-screen__container")}>
      {/* 헤더 */}
      <View style={classStyle("admin-screen-header")}>
        <Text style={classStyle("admin-screen-header-title")}>회원 관리</Text>
        <View style={classStyle("admin-screen__search-row")}>
          <View style={classStyle("admin-screen__search-box")}>
            <Search size={16} />
            <TextInput
              style={classStyle("admin-screen__search-input")}
              placeholder="닉네임 검색"
              value={searchValue}
              onChangeText={setSearchValue}
              onSubmitEditing={() => loadUsers(0)}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity style={classStyle("admin-screen__search-button")} onPress={() => loadUsers(0)}>
            <Text style={classStyle("admin-screen__search-button-text")}>검색</Text>
          </TouchableOpacity>
          <TouchableOpacity style={classStyle("admin-screen__reset-button")} onPress={() => { setSearchValue(""); loadUsers(0); }}>
            <RefreshCw size={16} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 테이블 헤더 */}
      <View style={classStyle("admin-screen__table-header")}>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-narrow")}>ID</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>아이디</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>닉네임</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>이메일</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>지역</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-normal")}>가입일</Text>
        <Text style={classStyle("admin-screen__table-header-text", "admin-screen__col-narrow")}></Text>
      </View>

      <ScrollView style={classStyle("admin-screen__list")}>
        {loading ? (
          <ActivityIndicator style={classStyle("admin-screen__loading")} />
        ) : users.length === 0 ? (
          <View style={classStyle("admin-screen__empty-container")}>
            <Text style={classStyle("admin-screen__empty-text")}>회원이 없어요</Text>
          </View>
        ) : (
          users.map((user) => (
            <View key={user.id} style={classStyle("admin-screen__table-row")}>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-narrow")}>{user.id}</Text>
              <Text style={classStyle("admin-screen__table-cell", "admin-screen__col-normal")}>{user.userName}</Text>
              <Text style={classStyle("admin-screen__table-cell", "admin-screen__col-normal")}>{user.userNickname}</Text>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")} numberOfLines={1}>{user.userEmail ?? "-"}</Text>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")}>{user.region ?? "-"}</Text>
              <Text style={classStyle("admin-screen__table-cell-small", "admin-screen__col-normal")}>{user.createdAt?.slice(0, 10) ?? "-"}</Text>
              <TouchableOpacity style={classStyle("admin-screen__delete-button")} onPress={() => handleDelete(user.id, user.userName)}>
                <Trash2 size={16} color={colors.error} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* 페이지네이션 */}
      <View style={classStyle("admin-screen__pagination")}>
        <Text style={classStyle("admin-screen__pagination-text")}>총 {totalCount}명</Text>
        <View style={classStyle("admin-screen__pagination-buttons")}>
          <TouchableOpacity
            onPress={() => loadUsers(Math.max(0, offset - limit))}
            disabled={offset === 0}
            style={classStyle(
              "admin-screen__page-button",
              offset === 0 ? "admin-screen__page-button-disabled" : "admin-screen__page-button-active",
            )}
          >
            <Text style={classStyle(offset === 0 ? "admin-screen__page-button-text-disabled" : "admin-screen__page-button-text")}>이전</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadUsers(offset + limit)}
            disabled={offset + limit >= totalCount}
            style={classStyle(
              "admin-screen__page-button",
              offset + limit >= totalCount ? "admin-screen__page-button-disabled" : "admin-screen__page-button-active",
            )}
          >
            <Text style={classStyle(offset + limit >= totalCount ? "admin-screen__page-button-text-disabled" : "admin-screen__page-button-text")}>다음</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
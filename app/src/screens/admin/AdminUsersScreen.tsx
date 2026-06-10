import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { Trash2, Search, RefreshCw } from "lucide-react";
import { getUsers, deleteUser } from "@/services";
import type { UserDTO } from "@/types/user";
import { colors, spacing, borderRadius } from "@/styles";

export function AdminUsersScreen() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [offset, setOffset] = useState(0);
  const LIMIT = 20;

  useEffect(() => { loadUsers(0); }, []);

  const loadUsers = async (newOffset: number) => {
    setLoading(true);
    try {
      const res = await getUsers({
        searchValue: searchValue || null,
        limit: LIMIT,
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
    <View style={{ flex: 1, backgroundColor: colors.backgroundCream }}>
      {/* 헤더 */}
      <View style={{
        backgroundColor: colors.white,
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.xl,
        paddingBottom: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.gray200,
      }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: spacing.md }}>
          회원 관리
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
              placeholder="아이디, 닉네임, 이메일 검색"
              placeholderTextColor={colors.placeholder}
              value={searchValue}
              onChangeText={setSearchValue}
              onSubmitEditing={() => loadUsers(0)}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity
            onPress={() => loadUsers(0)}
            style={{
              backgroundColor: colors.primary, borderRadius: borderRadius.md,
              paddingHorizontal: spacing.lg, justifyContent: "center",
            }}
          >
            <Text style={{ color: colors.white, fontWeight: "600" }}>검색</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { setSearchValue(""); loadUsers(0); }}
            style={{
              borderRadius: borderRadius.md, paddingHorizontal: spacing.md,
              justifyContent: "center", borderWidth: 1, borderColor: colors.gray200,
            }}
          >
            <RefreshCw size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 테이블 */}
      <ScrollView style={{ flex: 1 }}>
        {/* 테이블 헤더 */}
        <View style={{
          flexDirection: "row", backgroundColor: colors.gray100,
          paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
          borderBottomWidth: 1, borderBottomColor: colors.gray200,
        }}>
          {["ID", "아이디", "닉네임", "이메일", "지역", "가입일", ""].map((h, i) => (
            <Text key={i} style={{
              flex: i === 0 ? 0.5 : i === 6 ? 0.5 : 1,
              fontSize: 12, fontWeight: "600", color: colors.textSecondary,
            }}>{h}</Text>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
        ) : users.length === 0 ? (
          <View style={{ padding: 40, alignItems: "center" }}>
            <Text style={{ color: colors.textSecondary }}>회원이 없어요</Text>
          </View>
        ) : (
          users.map((user) => (
            <View key={user.id} style={{
              flexDirection: "row", alignItems: "center",
              paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
              borderBottomWidth: 1, borderBottomColor: colors.gray200,
              backgroundColor: colors.white,
            }}>
              <Text style={{ flex: 0.5, fontSize: 13, color: colors.textSecondary }}>{user.id}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textPrimary }}>{user.userName}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textPrimary }}>{user.userNickname}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary }} numberOfLines={1}>{user.userEmail ?? "-"}</Text>
              <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary }}>{user.region ?? "-"}</Text>
              <Text style={{ flex: 1, fontSize: 12, color: colors.textSecondary }}>{user.createdAt?.slice(0, 10) ?? "-"}</Text>
              <TouchableOpacity
                style={{ flex: 0.5, alignItems: "center" }}
                onPress={() => handleDelete(user.id, user.userName)}
              >
                <Trash2 size={16} color={colors.error} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* 페이지네이션 */}
      <View style={{
        flexDirection: "row", justifyContent: "space-between", alignItems: "center",
        padding: spacing.lg, backgroundColor: colors.white,
        borderTopWidth: 1, borderTopColor: colors.gray200,
      }}>
        <Text style={{ fontSize: 13, color: colors.textSecondary }}>
          총 {totalCount}명
        </Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <TouchableOpacity
            onPress={() => loadUsers(Math.max(0, offset - LIMIT))}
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
            onPress={() => loadUsers(offset + LIMIT)}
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
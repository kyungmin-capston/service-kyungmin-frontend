import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { useNavigate } from "react-router";
import { Trash2, Search, RefreshCw, Users, Tag, ChevronRight } from "lucide-react";
import { searchCommunities, deleteCommunity } from "@/services";
import type { CommunityDTO } from "@/types/community";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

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
    <View style={classStyle("admin-screen__container")}>
      <View style={classStyle("admin-screen-header")}>
        <Text style={classStyle("admin-screen-header-title")}>커뮤니티 관리</Text>
        <View style={classStyle("admin-screen__search-row")}>
          <View style={classStyle("admin-screen__search-box")}>
            <Search size={16} />
            <TextInput
              style={classStyle("admin-screen__search-input")}
              placeholder="커뮤니티 이름 검색"
              value={keyword}
              onChangeText={setKeyword}
              onSubmitEditing={() => loadCommunities(0)}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity style={classStyle("admin-screen__search-button")} onPress={() => loadCommunities(0)}>
            <Text style={classStyle("admin-screen__search-button-text")}>검색</Text>
          </TouchableOpacity>
          <TouchableOpacity style={classStyle("admin-screen__reset-button")} onPress={() => { setKeyword(""); loadCommunities(0); }}>
            <RefreshCw size={16} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={classStyle("admin-screen__table-header")}>
        <View style={classStyle("admin-screen__col-narrow")}>
          <Text style={classStyle("admin-screen__table-header-text")}>ID</Text>
        </View>
        <View style={classStyle("admin-screen__col-normal")}>
          <Text style={classStyle("admin-screen__table-header-text")}>커뮤니티명</Text>
        </View>
        <View style={classStyle("admin-screen__col-normal")}>
          <Text style={classStyle("admin-screen__table-header-text")}>소개</Text>
        </View>
        <View style={classStyle("admin-screen__col-normal")}>
          <Text style={classStyle("admin-screen__table-header-text")}>좋아요</Text>
        </View>
        <View style={classStyle("admin-screen__col-normal")}>
          <Text style={classStyle("admin-screen__table-header-text")}>멤버</Text>
        </View>
        <View style={classStyle("admin-screen__col-action")}>
          <Text style={classStyle("admin-screen__table-header-text", "admin-screen__table-header-text-center")}>회원</Text>
        </View>
        <View style={classStyle("admin-screen__col-action")}>
          <Text style={classStyle("admin-screen__table-header-text", "admin-screen__table-header-text-center")}>카테고리</Text>
        </View>
        <View style={classStyle("admin-screen__col-delete")}>
          <Text style={classStyle("admin-screen__table-header-text", "admin-screen__table-header-text-center")}>삭제</Text>
        </View>
      </View>

      <ScrollView style={classStyle("admin-screen__list")}>
        {loading ? (
          <ActivityIndicator style={classStyle("admin-screen__loading")} />
        ) : communities.length === 0 ? (
          <View style={classStyle("admin-screen__empty-container")}>
            <Text style={classStyle("admin-screen__empty-text")}>커뮤니티가 없어요</Text>
          </View>
        ) : (
          communities.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={classStyle("admin-screen__table-row-pressable")}
              onPress={() => navigate(`/admin/communities/${c.id}/posts`)}
              activeOpacity={0.7}
            >
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-narrow")}>{c.id}</Text>
              <View style={classStyle("admin-screen__col-normal", "admin-screen__row-title-cell")}>
                <Text style={classStyle("admin-screen__table-cell", "admin-screen__col-fill")} numberOfLines={1}>
                  {c.communityName}
                </Text>
                <ChevronRight size={14} color={colors.textTertiary} />
              </View>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")} numberOfLines={1}>
                {c.simpleIntroduce}
              </Text>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")}>
                {String(c.likeCount)}
              </Text>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-normal")}>
                {String(c.memberCount)}
              </Text>
              <View style={classStyle("admin-screen__col-action")}>
                <TouchableOpacity
                  style={classStyle("admin-screen__row-action-button")}
                  onPress={() => navigate(`/admin/communities/${c.id}/members`)}
                >
                  <Users size={14} color={colors.white} />
                  <Text style={classStyle("admin-screen__row-action-button-text")}>회원</Text>
                </TouchableOpacity>
              </View>
              <View style={classStyle("admin-screen__col-action")}>
                <TouchableOpacity
                  style={classStyle("admin-screen__row-action-button")}
                  onPress={() => navigate(`/admin/communities/${c.id}/categories`)}
                >
                  <Tag size={14} color={colors.white} />
                  <Text style={classStyle("admin-screen__row-action-button-text")}>카테고리</Text>
                </TouchableOpacity>
              </View>
              <View style={classStyle("admin-screen__col-delete")}>
                <TouchableOpacity
                  style={classStyle("admin-screen__delete-icon-button")}
                  onPress={() => void handleDelete(c.id, c.communityName)}
                >
                  <Trash2 size={16} color={colors.error} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <View style={classStyle("admin-screen__pagination")}>
        <Text style={classStyle("admin-screen__pagination-text")}>총 {totalCount}개</Text>
        <View style={classStyle("admin-screen__pagination-buttons")}>
          <TouchableOpacity
            onPress={() => loadCommunities(Math.max(0, page - 1))}
            disabled={page === 0}
            style={classStyle(
              "admin-screen__page-button",
              page === 0 ? "admin-screen__page-button-disabled" : "admin-screen__page-button-active",
            )}
          >
            <Text style={classStyle(page === 0 ? "admin-screen__page-button-text-disabled" : "admin-screen__page-button-text")}>이전</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => loadCommunities(page + 1)}
            disabled={(page + 1) * size >= totalCount}
            style={classStyle(
              "admin-screen__page-button",
              (page + 1) * size >= totalCount ? "admin-screen__page-button-disabled" : "admin-screen__page-button-active",
            )}
          >
            <Text style={classStyle((page + 1) * size >= totalCount ? "admin-screen__page-button-text-disabled" : "admin-screen__page-button-text")}>다음</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
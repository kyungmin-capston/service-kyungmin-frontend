import { useState, useEffect, useCallback, useRef } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator,
  TextInput, Animated,
} from "react-native";
import { Clock, Heart, Search, Users, UsersRound, X } from "lucide-react";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { getRegionDetails, getRegions, searchCommunities } from "@/services";
import { styles } from "@/styles/screens/GroupsScreen.styles";
import { colors } from "@/styles";
import { getCurrentUserId } from "@/utils/authStorage";
import { getCommunityImageUrl } from "@/utils/imageUrl";
import type { Community } from "@/types/home";
import type { CommunitySortType } from "@/types/community";
import type { RegionDTO, RegionDetailDTO } from "@/types/region";

// const PLACEHOLDER_IMG =
//   "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080";

const PAGE_SIZE = 20;

interface Group {
  id: number;
  title: string;
  image: string;
  regionId: number;
  regionDetailId: number | null;
  likes: number;
  members: number;
}

export function GroupsScreen() {
  const navigate = useNavigate();
  const userId = getCurrentUserId();
  const [groups, setGroups] = useState<Group[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [sortType, setSortType] = useState<CommunitySortType>("LATEST");
  const loadingRef = useRef(false);
  const requestIdRef = useRef(0);

  const [showSearch, setShowSearch] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [regions, setRegions] = useState<RegionDTO[]>([]);
  const [details, setDetails] = useState<RegionDetailDTO[]>([]);
  const [regionDetailNames, setRegionDetailNames] = useState<Record<number, string>>({});
  const [selectedRegion, setSelectedRegion] = useState<RegionDTO | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<RegionDetailDTO | null>(null);
  const [searchResults, setSearchResults] = useState<Community[]>([]);
  const [searching, setSearching] = useState(false);
  const searchAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    getRegions().then((res) => setRegions(res.data ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedRegion) {
      setDetails([]);
      return;
    }
    getRegionDetails(selectedRegion.id!).then((res) => setDetails(res.data ?? [])).catch(() => {});
  }, [selectedRegion]);

  const loadMore = useCallback(async (pageToLoad: number, reset = false) => {
    if ((!reset && loadingRef.current) || (!hasMore && !reset)) return;
    if (reset) {
      requestIdRef.current += 1;
      loadingRef.current = false;
      setGroups([]);
      setPage(0);
      setHasMore(true);
    }
    loadingRef.current = true;
    setLoading(true);
    const requestId = ++requestIdRef.current;
    try {
      const res = await searchCommunities({
        page: pageToLoad,
        size: PAGE_SIZE,
        sortType,
        userId,
      });
      if (requestId !== requestIdRef.current) return;
      const rows = res.data.content ?? [];
      const regionIds = [...new Set(rows.map((community) => community.regionId))];
      const detailsById: Record<number, string> = {};
      await Promise.all(regionIds.map(async (regionId) => {
        try {
          const detailsRes = await getRegionDetails(regionId);
          (detailsRes.data ?? []).forEach((detail) => {
            if (detail.id != null && detail.regionDetailName) {
              detailsById[detail.id] = detail.regionDetailName;
            }
          });
        } catch (error) {
          console.error(`Failed to load region details for region ${regionId}`, error);
        }
      }));
      if (requestId !== requestIdRef.current) return;
      setRegionDetailNames((prev) => ({ ...prev, ...detailsById }));
      const mapped: Group[] = rows.map((c) => ({
        id: c.id,
        title: c.communityName ?? "모임",
        image: getCommunityImageUrl(c) ?? "",
        regionId: c.regionId,
        regionDetailId: c.regionDetailId,
        likes: Number(c.likeCount ?? 0),
        members: Number(c.memberCount ?? 0),
      }));
      setGroups((prev) => (reset ? mapped : [...prev, ...mapped]));
      setHasMore(rows.length === PAGE_SIZE);
      setPage(pageToLoad + 1);
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.error("Failed to load groups", error);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        loadingRef.current = false;
      }
    }
  }, [hasMore, sortType, userId]);

  useEffect(() => {
    loadMore(0, true);
  }, [sortType]);

  const handleScroll = (e: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const isBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 80;
    if (isBottom && hasMore && !loading) {
      loadMore(page);
    }
  };

  const openSearch = () => {
    setShowSearch(true);
    Animated.spring(searchAnim, { toValue: 1, useNativeDriver: false }).start();
  };

  const closeSearch = () => {
    Animated.timing(searchAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start(() => {
      setShowSearch(false);
      setKeyword("");
      setSearchResults([]);
      setSelectedRegion(null);
      setSelectedDetail(null);
    });
  };

  const dismissSearchAndNavigate = (path: string) => {
    searchAnim.stopAnimation();
    searchAnim.setValue(0);
    setShowSearch(false);
    setKeyword("");
    setSearchResults([]);
    setSelectedRegion(null);
    setSelectedDetail(null);
    navigate(path);
  };

  const handleSearch = async () => {
    setSearching(true);
    try {
      const res = await searchCommunities({
        page: 0,
        size: PAGE_SIZE,
        sortType,
        userId,
        keyword: keyword || undefined,
        regionId: selectedRegion?.id,
        regionDetailId: selectedDetail?.id,
      });
      setSearchResults(
        (res.data.content ?? []).map((community) => ({
          id: community.id,
          title: community.communityName ?? "모임",
          image: getCommunityImageUrl(community) ?? "",
          likes: Number(community.likeCount ?? 0),
          members: Number(community.memberCount ?? 0),
          liked: community.liked ?? false,
          isHot: false,
        }))
      );
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <View style={styles.container}>
      <View id="groups-screen-header">
        <Text id="groups-screen-header-title">모임</Text>
      </View>

      <TouchableOpacity
        style={styles.searchContainer}
        onPress={openSearch}
        activeOpacity={0.8}
      >
        <Search size={20} color={colors.textTertiary} />
        <Text style={styles.searchInput}>모임 검색</Text>
      </TouchableOpacity>

      <View style={styles.sortRow}>
        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setSortType((current) => current === "LATEST" ? "MOST_LIKED" : "LATEST")}
          accessibilityRole="button"
          accessibilityLabel={sortType === "LATEST" ? "하트순으로 정렬" : "최신순으로 정렬"}
        >
          {sortType === "MOST_LIKED" ? (
            <Heart size={14} color={colors.primary} fill={colors.primary} />
          ) : (
            <Clock size={14} color={colors.textSecondary} />
          )}
          <Text style={sortType === "MOST_LIKED" ? styles.sortButtonTextActive : styles.sortButtonText}>
            {sortType === "MOST_LIKED" ? "하트순" : "최신순"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        onScroll={handleScroll}
        scrollEventThrottle={400}
      >
        <View style={styles.groupsList}>
          {groups.map((group) => (
            <TouchableOpacity
              key={group.id}
              style={styles.groupCard}
              onPress={() => navigate(`/board/${group.id}`)}
            >
              <View style={styles.groupImageContainer}>
                <ImageWithFallback
                  src={group.image}
                  alt={group.title}
                  style={styles.groupImage}
                />
                <View style={styles.groupMembersBadge}>
                  <Users size={12} color={colors.white} />
                  <Text style={styles.groupBadgeText}>{group.members}</Text>
                </View>
                <View style={styles.groupLikeBadge}>
                  <Heart size={12} color={colors.white} />
                  <Text style={styles.groupBadgeText}>{group.likes}</Text>
                </View>
              </View>
              <View style={styles.groupTitleRow}>
                <Text style={styles.groupTitle} numberOfLines={1}>
                  {group.title}
                </Text>
                {(() => {
                  const regionName = regions.find((region) => region.id === group.regionId)?.regionName;
                  const detailName = group.regionDetailId == null
                    ? undefined
                    : regionDetailNames[group.regionDetailId];
                  const location = [regionName, detailName].filter(Boolean).join(" ");
                  return location ? (
                    <Text style={styles.groupLocation} numberOfLines={1}>
                      {location}
                    </Text>
                  ) : null;
                })()}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {loading && (
          <ActivityIndicator
            style={styles.loadingContainer}
            color={colors.primary}
          />
        )}

        {!hasMore && groups.length > 0 && (
          <Text style={styles.endMessage}>
            모든 모임을 불러왔어요 🐾
          </Text>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigate("/groups/create")}
        accessibilityLabel="모임 생성"
      >
        <UsersRound size={24} color={colors.textPrimary} />
      </TouchableOpacity>

      {showSearch && (
        <Animated.View
          style={[
            styles.searchOverlay,
            {
              opacity: searchAnim,
              transform: [{
                translateY: searchAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-30, 0],
                }),
              }],
            },
          ]}
        >
          <View style={styles.searchOverlayHeader}>
            <View style={styles.searchOverlayInput}>
              <Search size={18} color={colors.white} />
              <TextInput
                style={styles.searchOverlayInputText}
                placeholder="모임 이름으로 검색"
                placeholderTextColor="rgba(255,255,255,0.5)"
                value={keyword}
                onChangeText={setKeyword}
                onSubmitEditing={handleSearch}
                autoFocus
                returnKeyType="search"
              />
              {keyword.length > 0 && (
                <TouchableOpacity onPress={() => setKeyword("")}>
                  <X size={16} color={colors.white} />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity onPress={closeSearch}>
              <Text style={styles.searchOverlayCancelText}>취소</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchFilterRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row" }}>
                {regions.map((region) => (
                  <TouchableOpacity
                    key={region.id}
                    style={[
                      styles.searchFilterChip,
                      selectedRegion?.id === region.id && styles.searchFilterChipActive,
                    ]}
                    onPress={() => {
                      setSelectedRegion(selectedRegion?.id === region.id ? null : region);
                      setSelectedDetail(null);
                    }}
                  >
                    <Text style={[
                      styles.searchFilterChipText,
                      selectedRegion?.id === region.id && styles.searchFilterChipTextActive,
                    ]}>
                      {region.regionName}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {selectedRegion && details.length > 0 && (
            <View style={styles.searchFilterRow}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row" }}>
                  {details.map((detail) => (
                    <TouchableOpacity
                      key={detail.id}
                      style={[
                        styles.searchFilterChip,
                        selectedDetail?.id === detail.id && styles.searchFilterChipActive,
                      ]}
                      onPress={() => setSelectedDetail(selectedDetail?.id === detail.id ? null : detail)}
                    >
                      <Text style={[
                        styles.searchFilterChipText,
                        selectedDetail?.id === detail.id && styles.searchFilterChipTextActive,
                      ]}>
                        {detail.regionDetailName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>검색</Text>
          </TouchableOpacity>

          <ScrollView style={{ flex: 1, marginTop: 8 }}>
            {searching && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>검색 중...</Text>
              </View>
            )}
            {!searching && searchResults.length === 0 && keyword.length > 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateEmoji}>🐾</Text>
                <Text style={styles.emptyStateText}>검색 결과가 없어요</Text>
              </View>
            )}
            {!searching && searchResults.map((community) => (
              <TouchableOpacity
                key={community.id}
                style={styles.searchResultItem}
                onPress={() => dismissSearchAndNavigate(`/board/${community.id}`)}
              >
                <ImageWithFallback
                  src={community.image}
                  alt={community.title}
                  style={styles.searchResultImage}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.searchResultTitle}>{community.title}</Text>
                  <Text style={styles.searchResultMeta}>
                    ❤️ {community.likes}  👥 {community.members}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
}
import { useState, useEffect, useCallback, useRef } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator,
  TextInput, Animated,
} from "react-native";
import { Clock, Heart, Search, Users, UsersRound, X } from "lucide-react";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { Pagination } from "@/components/common";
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

const PAGE_SIZE = 10;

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
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [sortType, setSortType] = useState<CommunitySortType>("LATEST");

  const [keyword, setKeyword] = useState("");
  const [regions, setRegions] = useState<RegionDTO[]>([]);
  const [details, setDetails] = useState<RegionDetailDTO[]>([]);
  const [regionDetailNames, setRegionDetailNames] = useState<Record<number, string>>({});
  const [selectedRegion, setSelectedRegion] = useState<RegionDTO | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<RegionDetailDTO | null>(null);
  const [showRegionDropdown, setShowRegionDropdown] = useState(false);
  const [showDetailDropdown, setShowDetailDropdown] = useState(false);
  const [searching, setSearching] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);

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

  const mapCommunitiesToGroups = useCallback((rows: Community[]): Group[] => rows.map((c) => ({
    id: c.id,
    title: c.communityName ?? "모임",
    image: getCommunityImageUrl(c) ?? "",
    regionId: c.regionId,
    regionDetailId: c.regionDetailId,
    likes: Number(c.likeCount ?? 0),
    members: Number(c.memberCount ?? 0),
  })), []);

  const loadGroupsPage = useCallback(async (pageToLoad: number) => {
    setLoading(true);
    setIsSearchMode(false);
    try {
      const res = await searchCommunities({
        page: pageToLoad - 1,
        size: PAGE_SIZE,
        sortType,
        userId,
      });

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

      setRegionDetailNames((prev) => ({ ...prev, ...detailsById }));
      setGroups(mapCommunitiesToGroups(rows));
      setCurrentPage(pageToLoad);
      setTotalPages(Math.max(1, res.data.totalPages ?? 1));
    } catch (error) {
      console.error("Failed to load groups", error);
      setGroups([]);
      setCurrentPage(1);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [mapCommunitiesToGroups, sortType, userId]);

  useEffect(() => {
    void loadGroupsPage(1);
  }, [sortType, loadGroupsPage]);

  const loadSearchPage = useCallback(async (pageToLoad: number) => {
    setLoading(true);
    setIsSearchMode(true);
    try {
      const res = await searchCommunities({
        page: pageToLoad - 1,
        size: PAGE_SIZE,
        sortType,
        userId,
        keyword: keyword || undefined,
        regionId: selectedRegion?.id,
        regionDetailId: selectedDetail?.id,
      });

      const rows = res.data.content ?? [];
      setGroups(mapCommunitiesToGroups(rows));
      setCurrentPage(pageToLoad);
      setTotalPages(Math.max(1, res.data.totalPages ?? 1));
    } catch {
      setGroups([]);
      setCurrentPage(1);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [keyword, mapCommunitiesToGroups, selectedDetail?.id, selectedRegion?.id, sortType, userId]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    if (isSearchMode) {
      void loadSearchPage(page);
      return;
    }
    void loadGroupsPage(page);
  };

  const handleSearch = async (
    nextKeyword: string = keyword,
    nextRegion: RegionDTO | null = selectedRegion,
    nextDetail: RegionDetailDTO | null = selectedDetail,
  ) => {
    setSearching(true);
    try {
      const res = await searchCommunities({
        page: 0,
        size: PAGE_SIZE,
        sortType,
        userId,
        keyword: nextKeyword || undefined,
        regionId: nextRegion?.id,
        regionDetailId: nextDetail?.id,
      });

      const rows = res.data.content ?? [];
      setGroups(mapCommunitiesToGroups(rows));
      setCurrentPage(1);
      setTotalPages(Math.max(1, res.data.totalPages ?? 1));
      setIsSearchMode(true);
    } catch {
      setGroups([]);
      setCurrentPage(1);
      setTotalPages(1);
      setIsSearchMode(true);
    } finally {
      setSearching(false);
    }
  };

  return (
    <View style={styles.container}>
      <View id="groups-screen-header">
        <Text id="groups-screen-header-title">모임</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={handleSearch}
          placeholder="모임 검색"
          placeholderTextColor={colors.textTertiary}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {keyword.length > 0 && (
          <TouchableOpacity onPress={() => setKeyword("")} hitSlop={8}>
            <X size={16} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.searchIconButton} onPress={handleSearch}>
          <Search size={17} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchFilterSection}>
        <View style={styles.searchFilterBar}>
          <View style={styles.searchDropdownRow}>
            <View style={styles.searchDropdownWrapper}>
              <TouchableOpacity
                style={styles.searchDropdownHalf}
                onPress={() => {
                  setShowRegionDropdown((prev) => !prev);
                  setShowDetailDropdown(false);
                }}
              >
                <Text style={styles.searchDropdownText}>
                  {selectedRegion ? selectedRegion.regionName : "지역"}
                </Text>
                <Text style={styles.searchDropdownArrow}>▾</Text>
              </TouchableOpacity>

              {showRegionDropdown && (
                <View style={styles.searchDropdownMenu}>
                  <View style={styles.searchDropdownScroll}>
                    <TouchableOpacity
                      style={styles.searchDropdownItem}
                      onPress={() => {
                        setSelectedRegion(null);
                        setSelectedDetail(null);
                        setShowRegionDropdown(false);
                      }}
                    >
                      <Text style={styles.searchDropdownItemText}>전체</Text>
                    </TouchableOpacity>
                    {regions.map((region) => (
                      <TouchableOpacity
                        key={region.id}
                        style={styles.searchDropdownItem}
                        onPress={() => {
                          setSelectedRegion(region);
                          setSelectedDetail(null);
                          setShowRegionDropdown(false);
                        }}
                      >
                        <Text style={styles.searchDropdownItemText}>{region.regionName}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>

            <View style={styles.searchDropdownWrapper}>
              <TouchableOpacity
                style={[
                  styles.searchDropdownHalf,
                  !selectedRegion || details.length === 0 ? { opacity: 0.85 } : null,
                ]}
                onPress={() => {
                  if (!selectedRegion || details.length === 0) return;
                  setShowDetailDropdown((prev) => !prev);
                }}
                disabled={!selectedRegion || details.length === 0}
              >
                <Text style={styles.searchDropdownText}>
                  {selectedRegion && details.length > 0
                    ? selectedDetail ? selectedDetail.regionDetailName : "전체"
                    : "전체"}
                </Text>
                <Text style={styles.searchDropdownArrow}>▾</Text>
              </TouchableOpacity>

              {showDetailDropdown && selectedRegion && details.length > 0 && (
                <View style={styles.searchDropdownMenu}>
                  <View style={styles.searchDropdownScroll}>
                    <TouchableOpacity
                      style={styles.searchDropdownItem}
                      onPress={() => {
                        setSelectedDetail(null);
                        setShowDetailDropdown(false);
                        void handleSearch(keyword, selectedRegion, null);
                      }}
                    >
                      <Text style={styles.searchDropdownItemText}>전체</Text>
                    </TouchableOpacity>
                    {details.map((detail) => (
                      <TouchableOpacity
                        key={detail.id}
                        style={styles.searchDropdownItem}
                        onPress={() => {
                          setSelectedDetail(detail);
                          setShowDetailDropdown(false);
                          void handleSearch(keyword, selectedRegion, detail);
                        }}
                      >
                        <Text style={styles.searchDropdownItemText}>{detail.regionDetailName}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.sortButton, styles.sortButtonActive]}
            onPress={() => setSortType((current) => current === "LATEST" ? "MOST_LIKED" : "LATEST")}
            accessibilityRole="button"
            accessibilityLabel={sortType === "LATEST" ? "하트순으로 정렬" : "최신순으로 정렬"}
          >
            {sortType === "MOST_LIKED" ? (
              <Heart size={13} color={colors.primary} fill={colors.primary} />
            ) : (
              <Clock size={13} color={colors.primary} />
            )}
            <Text style={styles.sortButtonTextActive}>
              {sortType === "MOST_LIKED" ? "하트순" : "최신순"}
            </Text>
          </TouchableOpacity>
        </View>

      </View>

      <ScrollView style={styles.scrollContainer}>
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
          {!loading && groups.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>🐾</Text>
              <Text style={styles.emptyStateText}>아직 찾는 모임이 없어요</Text>
            </View>
          )}
          {searching && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>검색 중...</Text>
            </View>
          )}
        </View>

        {loading && (
          <ActivityIndicator
            style={styles.loadingContainer}
            color={colors.primary}
          />
        )}

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigate("/groups/create")}
        accessibilityLabel="모임 생성"
      >
        <UsersRound size={24} color={colors.textPrimary} />
      </TouchableOpacity>
    </View>
  );
}
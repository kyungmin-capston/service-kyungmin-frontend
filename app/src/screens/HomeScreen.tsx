import { useState, useEffect, useRef } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Animated, Modal,
} from "react-native";
import {
  Search, MapPin, Heart, ChevronLeft,
  ChevronRight, Users, Plus, X,
} from "lucide-react";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { styles } from "@/styles/screens/HomeScreen.styles";
import { colors } from "@/styles";
import { searchCommunities, toggleCommunityLike, getPosts, getRegions, getRegionDetails } from "@/services";
import { getCurrentUserId } from "@/utils/authStorage";
import type { RegionDTO, RegionDetailDTO } from "@/types/region";

const PLACEHOLDER_IMG =
  "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080";

interface Pet {
  id: number;
  name: string;
  age: string;
  breed: string;
  image: string;
}

interface Community {
  id: number;
  title: string;
  image: string;
  likes: number;
  members: number;
  liked: boolean;
  isHot: boolean;
}

interface PopularPost {
  id: number;
  title: string;
  author: string;
  likes: number;
  comments: number;
  image: string;
}

const PET_FIELDS = [
  { label: "이름 *", key: "name", placeholder: "예) 멍멍이" },
  { label: "나이", key: "age", placeholder: "예) 3살" },
  { label: "견종/묘종", key: "breed", placeholder: "예) 리트리버" },
] as const;

export function HomeScreen() {
  const navigate = useNavigate();
  const userId = getCurrentUserId();

  // 펫
  const [pets, setPets] = useState<Pet[]>([]);
  const [currentPetIndex, setCurrentPetIndex] = useState(0);
  const [showPetModal, setShowPetModal] = useState(false);
  const [petForm, setPetForm] = useState({ name: "", age: "", breed: "" });

  // 검색 오버레이
  const [showSearch, setShowSearch] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [regions, setRegions] = useState<RegionDTO[]>([]);
  const [details, setDetails] = useState<RegionDetailDTO[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<RegionDTO | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<RegionDetailDTO | null>(null);
  const [searchResults, setSearchResults] = useState<Community[]>([]);
  const [searching, setSearching] = useState(false);
  const searchAnim = useRef(new Animated.Value(0)).current;

  // 커뮤니티
  const [selectedTab, setSelectedTab] = useState("hot");
  const [sortType, setSortType] = useState<"LATEST" | "MOST_LIKED">("LATEST");
  const [communities, setCommunities] = useState<Community[]>([]);
  const [popularPosts, setPopularPosts] = useState<PopularPost[]>([]);

  useEffect(() => { loadCommunities(); }, [sortType]);
  useEffect(() => { loadPopularPosts(); }, []);
  useEffect(() => {
    getRegions().then((r) => setRegions(r.data ?? [])).catch(() => {});
  }, []);
  useEffect(() => {
    if (!selectedRegion) { setDetails([]); return; }
    getRegionDetails(selectedRegion.id).then((r) => setDetails(r.data ?? [])).catch(() => {});
  }, [selectedRegion]);

  const loadCommunities = async () => {
    try {
      const res = await searchCommunities({ page: 0, size: 10, sortType, userId });
      setCommunities(
        (res.data.content ?? []).map((c, i) => ({
          id: c.id,
          title: c.communityName ?? "모임",
          image: PLACEHOLDER_IMG,
          likes: Number(c.likeCount ?? 0),
          members: Number(c.memberCount ?? 0),
          liked: c.liked ?? false,
          isHot: i === 0,
        }))
      );
    } catch {}
  };

  const loadPopularPosts = async () => {
    try {
      const res = await getPosts({ limit: 4, offset: 0 });
      setPopularPosts(
        (res.data.items ?? []).map((p) => ({
          id: p.id,
          title: p.title ?? p.content ?? "",
          author: p.userNickname ?? "익명",
          likes: p.likeCount ?? 0,
          comments: p.commentCount ?? 0,
          image: PLACEHOLDER_IMG,
        }))
      );
    } catch {}
  };

  const handleLike = async (communityId: number) => {
    try {
      await toggleCommunityLike(communityId, userId);
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === communityId
            ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 }
            : c
        )
      );
    } catch {}
  };

  const openSearch = () => {
    setShowSearch(true);
    Animated.spring(searchAnim, { toValue: 1, useNativeDriver: false }).start();
  };

  const closeSearch = () => {
    Animated.timing(searchAnim, {
      toValue: 0, duration: 200, useNativeDriver: false,
    }).start(() => {
      setShowSearch(false);
      setKeyword("");
      setSearchResults([]);
      setSelectedRegion(null);
      setSelectedDetail(null);
    });
  };

  const handleSearch = async () => {
    setSearching(true);
    try {
      const res = await searchCommunities({
        page: 0, size: 20, sortType: "LATEST", userId,
        keyword: keyword || undefined,
        regionId: selectedRegion?.id,
        regionDetailId: selectedDetail?.id,
      });
      setSearchResults(
        (res.data.content ?? []).map((c) => ({
          id: c.id,
          title: c.communityName ?? "모임",
          image: PLACEHOLDER_IMG,
          likes: Number(c.likeCount ?? 0),
          members: Number(c.memberCount ?? 0),
          liked: c.liked ?? false,
          isHot: false,
        }))
      );
    } catch {} finally { setSearching(false); }
  };

  const handleAddPet = () => {
    if (!petForm.name.trim()) return;
    const newPet: Pet = {
      id: Date.now(),
      name: petForm.name,
      age: petForm.age,
      breed: petForm.breed,
      image: PLACEHOLDER_IMG,
    };
    setPets((prev) => [...prev, newPet]);
    setCurrentPetIndex(pets.length);
    setPetForm({ name: "", age: "", breed: "" });
    setShowPetModal(false);
  };

  const isAddSlide = pets.length > 0 && currentPetIndex === pets.length;
  const currentPet = pets[currentPetIndex];

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerLabel}>Location</Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationText}>강북구, 서울동부시 ~</Text>
            <MapPin size={16} color={colors.white} />
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {/* 검색창 */}
        <TouchableOpacity
          style={styles.searchContainer}
          onPress={openSearch}
          activeOpacity={0.8}
        >
          <Search size={20} color={colors.textTertiary} />
          <Text style={[styles.searchInput, { color: colors.textTertiary }]}>
            모임 · 모집
          </Text>
        </TouchableOpacity>

        {/* 펫 카드 */}
        <View style={styles.dogCardWrapper}>
          {pets.length > 0 ? (
            <TouchableOpacity
              style={styles.navArrowLeft}
              onPress={() => setCurrentPetIndex((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View style={styles.dogCardNavSpacer} />
          )}

          {pets.length === 0 ? (
            <TouchableOpacity style={styles.emptyPetCard} onPress={() => setShowPetModal(true)}>
              <Text style={styles.emptyPetText}>펫이 없습니다</Text>
              <Text style={styles.emptyPetSubText}>펫을 등록해주세요</Text>
            </TouchableOpacity>
          ) : isAddSlide ? (
            <TouchableOpacity style={styles.emptyPetCard} onPress={() => setShowPetModal(true)}>
              <Plus size={28} color={colors.textPrimary} />
              <Text style={styles.emptyPetText}>펫 추가</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.dogCard}>
              <ImageWithFallback
                src={currentPet.image}
                alt={currentPet.name}
                style={styles.dogImage}
              />
              <View style={styles.dogInfo}>
                <Text style={styles.dogName}>{`이름 · ${currentPet.name}`}</Text>
                <Text style={styles.dogDetails}>{`나이 · ${currentPet.age}`}</Text>
                <Text style={styles.dogDetails}>{`견종 · ${currentPet.breed}`}</Text>
              </View>
              <TouchableOpacity style={styles.walkButton} onPress={() => navigate("/walk")}>
                <Text style={styles.walkButtonText}>산책</Text>
                <Text style={styles.walkButtonText}>하기</Text>
              </TouchableOpacity>
            </View>
          )}

          {pets.length > 0 ? (
            <TouchableOpacity
              style={styles.navArrowRight}
              onPress={() => setCurrentPetIndex((p) => Math.min(pets.length, p + 1))}
            >
              <ChevronRight size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View style={styles.dogCardNavSpacer} />
          )}
        </View>

        {/* 탭 */}
        <View style={styles.tabsContainer}>
          {[
            { key: "hot", label: "🔥 hot 모임" },
            { key: "posts", label: "인기있는 게시물" },
            { key: "answers", label: "인기있는 답변" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, selectedTab === tab.key && styles.tabActive]}
              onPress={() => setSelectedTab(tab.key)}
            >
              <Text style={[styles.tabText, selectedTab === tab.key && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* hot 모임 */}
        {selectedTab === "hot" && (
          <>
            <View style={styles.sortRow}>
              <TouchableOpacity
                style={styles.sortButton}
                onPress={() => setSortType(sortType === "LATEST" ? "MOST_LIKED" : "LATEST")}
              >
                <Heart
                  size={14}
                  color={sortType === "MOST_LIKED" ? colors.primary : colors.textSecondary}
                  fill={sortType === "MOST_LIKED" ? colors.primary : "none"}
                />
                <Text style={sortType === "MOST_LIKED" ? styles.sortButtonTextActive : styles.sortButtonText}>
                  {sortType === "MOST_LIKED" ? "하트순" : "최신순"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.boardsGrid}>
              {communities.map((community) => (
                <TouchableOpacity
                  key={community.id}
                  style={styles.boardCard}
                  onPress={() => navigate(`/board/${community.id}`)}
                >
                  <View style={styles.boardImageContainer}>
                    <ImageWithFallback
                      src={community.image}
                      alt={community.title}
                      style={styles.boardImage}
                    />
                    {community.isHot && (
                      <View style={styles.hotBadge}>
                        <Text style={styles.hotBadgeText}>🔥 hot</Text>
                      </View>
                    )}
                    <View style={styles.membersBadge}>
                      <Users size={12} color={colors.white} />
                      <Text style={styles.membersText}>{community.members}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.likeBadge}
                      onPress={(e) => { e.stopPropagation(); handleLike(community.id); }}
                    >
                      <Heart
                        size={12}
                        color={colors.white}
                        fill={community.liked ? colors.white : "none"}
                      />
                      <Text style={styles.likeText}>{community.likes}</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.boardTitle}>{community.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* 인기 게시물 */}
        {selectedTab === "posts" && (
          <View style={styles.postsContainer}>
            {popularPosts.map((post) => (
              <TouchableOpacity
                key={post.id}
                style={styles.postCard}
                onPress={() => navigate(`/post/${post.id}`)}
              >
                <ImageWithFallback src={post.image} alt={post.title} style={styles.postImage} />
                <View style={styles.postInfo}>
                  <Text style={styles.postTitle} numberOfLines={2}>{post.title}</Text>
                  <Text style={styles.postAuthor}>{post.author}</Text>
                  <View style={styles.postStats}>
                    <View style={styles.postStat}>
                      <Heart size={14} color={colors.primary} />
                      <Text style={styles.postStatText}>{post.likes}</Text>
                    </View>
                    <Text style={styles.postStatText}>{`댓글 ${post.comments}`}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* 인기 답변 */}
        {selectedTab === "answers" && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateEmoji}>🐾</Text>
            <Text style={styles.emptyStateText}>준비 중이에요</Text>
          </View>
        )}
      </ScrollView>

      {/* 검색 오버레이 */}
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
          {/* 검색 헤더 */}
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

          {/* 지역 필터 */}
          <View style={styles.searchFilterRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row" }}>
                {regions.map((r) => (
                  <TouchableOpacity
                    key={r.id}
                    style={[
                      styles.searchFilterChip,
                      selectedRegion?.id === r.id && styles.searchFilterChipActive,
                    ]}
                    onPress={() => {
                      setSelectedRegion(selectedRegion?.id === r.id ? null : r);
                      setSelectedDetail(null);
                    }}
                  >
                    <Text style={[
                      styles.searchFilterChipText,
                      selectedRegion?.id === r.id && styles.searchFilterChipTextActive,
                    ]}>
                      {r.regionName}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* 구/군 필터 */}
          {selectedRegion && details.length > 0 && (
            <View style={styles.searchFilterRow}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row" }}>
                  {details.map((d) => (
                    <TouchableOpacity
                      key={d.id}
                      style={[
                        styles.searchFilterChip,
                        selectedDetail?.id === d.id && styles.searchFilterChipActive,
                      ]}
                      onPress={() => setSelectedDetail(selectedDetail?.id === d.id ? null : d)}
                    >
                      <Text style={[
                        styles.searchFilterChipText,
                        selectedDetail?.id === d.id && styles.searchFilterChipTextActive,
                      ]}>
                        {d.regionDetailName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* 검색 버튼 */}
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>검색</Text>
          </TouchableOpacity>

          {/* 검색 결과 */}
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
            {!searching && searchResults.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={styles.searchResultItem}
                onPress={() => { closeSearch(); navigate(`/board/${c.id}`); }}
              >
                <ImageWithFallback
                  src={c.image}
                  alt={c.title}
                  style={styles.searchResultImage}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.searchResultTitle}>{c.title}</Text>
                  <Text style={styles.searchResultMeta}>❤️ {c.likes}  👥 {c.members}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      )}

      {/* 펫 등록 모달 */}
      <Modal
        visible={showPetModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPetModal(false)}
      >
        <View style={styles.petModalOverlay}>
          <View style={styles.petModalContent}>
            <Text style={styles.petModalTitle}>🐾 펫 등록</Text>
            {PET_FIELDS.map((field) => (
              <View key={field.key}>
                <Text style={styles.petModalLabel}>{field.label}</Text>
                <TextInput
                  style={styles.petModalInput}
                  placeholder={field.placeholder}
                  placeholderTextColor={colors.placeholder}
                  value={petForm[field.key]}
                  onChangeText={(v) => setPetForm((prev) => ({ ...prev, [field.key]: v }))}
                />
              </View>
            ))}
            <TouchableOpacity style={styles.petModalSubmit} onPress={handleAddPet}>
              <Text style={styles.petModalSubmitText}>등록하기</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.petModalCancel} onPress={() => setShowPetModal(false)}>
              <Text style={styles.petModalCancelText}>취소</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
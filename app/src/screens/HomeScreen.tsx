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
import {
  searchCommunities, toggleCommunityLike, getPosts,
  getRegions, getRegionDetails,
  createPet, updatePet, deletePet, getUserPets
} from "@/services";
import type { PetDTO } from "@/services/petServices";
import { getCurrentUserId, getStoredUser } from "@/utils/authStorage";
import { toImageDisplayUrl, getCommunityImageUrl } from "@/utils/imageUrl";
import type { RegionDTO, RegionDetailDTO } from "@/types/region";
import type { Community, PopularPost } from "@/types/home";
import type { UploadedImage } from "@/types/storage";
import { ImageUploader, BirthDateCalendar, formatPetBirthDate } from "@/components/common";

const PET_FIELDS = [
  { label: "이름 *", key: "petName", placeholder: "예) 멍멍이" },
  { label: "몸무게 (kg)", key: "petWeight", placeholder: "예) 5" },
] as const;

function formatProfileLocation(region?: string | null, regionDetail?: string | null): string {
  const parts = [regionDetail, region].filter((v): v is string => Boolean(v?.trim()));
  return parts.length > 0 ? parts.join(", ") : "지역 미설정";
}

function parsePetBirth(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function HomeScreen() {
  const navigate = useNavigate();
  const userId = getCurrentUserId();

  // 펫
  const [pets, setPets] = useState<PetDTO[]>([]);
  const [currentPetIndex, setCurrentPetIndex] = useState(0);
  const [showPetModal, setShowPetModal] = useState(false);
  const [editingPetId, setEditingPetId] = useState<number | null>(null);
  const [petForm, setPetForm] = useState({ petName: "", petWeight: "" });
  const [allergies, setAllergies] = useState<string[]>([]);
  const [allergyInput, setAllergyInput] = useState("");
  const [petSubmitting, setPetSubmitting] = useState(false);
  const [petImage, setPetImage] = useState<UploadedImage[]>([]);        // 추가
  const [petImageUrls, setPetImageUrls] = useState<Record<number, string>>({});  // 추가
  const [petBirthDate, setPetBirthDate] = useState<Date | null>(null);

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

  useEffect(() => { loadPets(); }, []);
  useEffect(() => { loadCommunities(); }, [sortType]);
  useEffect(() => { loadPopularPosts(); }, []);
  useEffect(() => {
    getRegions().then((r) => setRegions(r.data ?? [])).catch(() => {});
  }, []);
  useEffect(() => {
    if (!selectedRegion) { setDetails([]); return; }
    getRegionDetails(selectedRegion.id!).then((r) => setDetails(r.data ?? [])).catch(() => {});
  }, [selectedRegion]);

  const loadPets = async () => {
  try {
    const res = await getUserPets(userId);
    const petList = res.data ?? [];
    setPets(petList);
    const urlMap: Record<number, string> = {};
    for (const pet of petList) {
      const url = toImageDisplayUrl(pet.petImage);
      if (url) urlMap[pet.id] = url;
    }
    setPetImageUrls(urlMap);
    return petList;
  } catch {
    return [];
  }
};

  const loadCommunities = async () => {
    try {
      const res = await searchCommunities({ page: 0, size: 10, sortType, userId });
      setCommunities(
        (res.data.content ?? []).map((c, i) => ({
          id: c.id,
          title: c.communityName ?? "모임",
          image: getCommunityImageUrl(c) ?? "",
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
          author: `사용자 ${p.userId}`,
          likes: p.likeCount ?? 0,
          views: p.viewCount ?? 0,
          image: p.image ?? p.images?.[0] ?? "",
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
        page: 0, size: 20, sortType: "LATEST", userId,
        keyword: keyword || undefined,
        regionId: selectedRegion?.id,
        regionDetailId: selectedDetail?.id,
      });
      setSearchResults(
        (res.data.content ?? []).map((c) => ({
          id: c.id,
          title: c.communityName ?? "모임",
          image: getCommunityImageUrl(c) ?? "",
          likes: Number(c.likeCount ?? 0),
          members: Number(c.memberCount ?? 0),
          liked: c.liked ?? false,
          isHot: false,
        }))
      );
    } catch {} finally { setSearching(false); }
  };

  const handleAddAllergy = () => {
    const trimmed = allergyInput.trim();
    if (!trimmed || allergies.includes(trimmed)) return;
    setAllergies((prev) => [...prev, trimmed]);
    setAllergyInput("");
  };

  const handleRemoveAllergy = (item: string) => {
    setAllergies((prev) => prev.filter((a) => a !== item));
  };
  const resetPetForm = () => {
    setEditingPetId(null);
    setPetForm({ petName: "", petWeight: "" });
    setAllergies([]);
    setAllergyInput("");
    setPetImage([]);
    setPetBirthDate(null);
  };

  const openCreatePetModal = () => {
    resetPetForm();
    setShowPetModal(true);
  };

  const openEditPetModal = (pet: PetDTO) => {
    setEditingPetId(pet.id);
    setPetForm({
      petName: pet.petName,
      petWeight: pet.petWeight != null ? String(pet.petWeight) : "",
    });
    setPetBirthDate(parsePetBirth(pet.petBirth));
    setAllergies(pet.petAllergy ? pet.petAllergy.split("|").filter(Boolean) : []);
    setPetImage(
      pet.petImage
        ? [{
            objectKey: pet.petImage,
            previewUrl: petImageUrls[pet.id] ?? toImageDisplayUrl(pet.petImage) ?? "",
          }]
        : []
    );
    setAllergyInput("");
    setShowPetModal(true);
  };

  const closePetModal = () => {
    setShowPetModal(false);
    resetPetForm();
  };

  const handleSubmitPet = async () => {
  if (!petForm.petName.trim()) return;
  try {
    setPetSubmitting(true);

    const petBirth = petBirthDate ? formatPetBirthDate(petBirthDate) : null;
    const payload = {
      petName: petForm.petName.trim(),
      petBirth,
      petWeight: petForm.petWeight ? Number(petForm.petWeight) : null,
      petImage: petImage[0]?.objectKey ?? null,
      petAllergy: allergies.length > 0 ? allergies.join("|") : null,
    };

    if (editingPetId != null) {
      await updatePet(editingPetId, payload);
    } else {
      await createPet({ userId, ...payload });
      setCurrentPetIndex(pets.length);
    }

    await loadPets();
    closePetModal();
  } catch {
    alert(editingPetId != null ? "펫 수정에 실패했습니다." : "펫 등록에 실패했습니다.");
  } finally {
    setPetSubmitting(false);
  }
};

  const handleDeletePet = async () => {
    if (editingPetId == null) return;
    const petName = petForm.petName.trim() || "이 펫";
    if (!confirm(`'${petName}'을(를) 삭제하시겠습니까?`)) return;

    try {
      setPetSubmitting(true);
      const deletedIndex = pets.findIndex((p) => p.id === editingPetId);
      await deletePet(editingPetId);
      closePetModal();
      const petList = await loadPets();
      setCurrentPetIndex((prev) => {
        if (petList.length === 0) return 0;
        let next = prev;
        if (deletedIndex >= 0 && prev > deletedIndex) next -= 1;
        return Math.min(Math.max(0, next), petList.length);
      });
    } catch {
      alert("펫 삭제에 실패했습니다.");
    } finally {
      setPetSubmitting(false);
    }
  };

  const isAddSlide = pets.length > 0 && currentPetIndex === pets.length;
  const currentPet = pets[currentPetIndex];
  const storedUser = getStoredUser();
  const profileLocationText = formatProfileLocation(storedUser?.region, storedUser?.regionDetail);

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View id="home-screen-header">
        <View id="home-screen-header-content">
          <Text id="home-screen-header-label">Location</Text>
          <View id="home-screen-location-row">
            <Text id="home-screen-location-text">{profileLocationText}</Text>
            <MapPin size={16} color={colors.white} />
          </View>
        </View>
      </View>

      <ScrollView id="home-scroll" style={styles.scrollContainer}>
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
            <TouchableOpacity style={styles.emptyPetCard} onPress={openCreatePetModal}>
              <Text style={styles.emptyPetText}>펫이 없습니다</Text>
              <Text style={styles.emptyPetSubText}>펫을 등록해주세요</Text>
            </TouchableOpacity>
          ) : isAddSlide ? (
            <TouchableOpacity style={styles.emptyPetCard} onPress={openCreatePetModal}>
              <Plus size={28} color={colors.textPrimary} />
              <Text style={styles.emptyPetText}>펫 추가</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.dogCard}>
              <TouchableOpacity
                style={styles.dogCardMain}
                onPress={() => openEditPetModal(currentPet)}
                activeOpacity={0.85}
              >
                <ImageWithFallback
                  src={petImageUrls[currentPet.id] ?? ""}
                  alt={currentPet.petName}
                  style={styles.dogImage}
                />
                <View style={styles.dogInfo}>
                  <Text style={styles.dogName}>{`이름 · ${currentPet.petName}`}</Text>
                  {currentPet.petBirth && (
                    <Text style={styles.dogDetails}>{`생일 · ${currentPet.petBirth}`}</Text>
                  )}
                  {currentPet.petWeight && (
                    <Text style={styles.dogDetails}>{`몸무게 · ${currentPet.petWeight}kg`}</Text>
                  )}
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.walkButton}
                onPress={() => navigate("/walk", { state: { pet: currentPet } })}
              >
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
            { key: "hot", label: "🔥 hot" },
            { key: "posts", label: "인기있는 게시물" },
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
                        <Text style={styles.hotBadgeText}>🔥 HOT</Text>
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
                <View style={styles.postInfo}>
                  <Text style={styles.postTitle} numberOfLines={2}>{post.title}</Text>
                  <Text style={styles.postAuthor}>{post.author}</Text>
                  <View style={styles.postStats}>
                    <View style={styles.postStat}>
                      <Heart size={14} color={colors.primary} />
                      <Text style={styles.postStatText}>{post.likes}</Text>
                    </View>
                    <Text style={styles.postStatText}>{`조회 ${post.views}`}</Text>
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

      {/* 모임 생성 플로팅 버튼 */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigate("/groups/create")}
      >
        <Plus size={24} color={colors.textPrimary} />
      </TouchableOpacity>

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
            {!searching && searchResults.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={styles.searchResultItem}
                onPress={() => dismissSearchAndNavigate(`/board/${c.id}`)}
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
        onRequestClose={closePetModal}
      >
        <View style={styles.petModalOverlay}>
          <ScrollView>
            <View style={styles.petModalContent}>
              <Text style={styles.petModalTitle}>
                {editingPetId != null ? "🐾 펫 수정" : "🐾 펫 등록"}
              </Text>


{/* 이름/몸무게 필드 */}
{PET_FIELDS.map((field) => (
  <View key={field.key}>
    <Text style={styles.petModalLabel}>{field.label}</Text>
    <TextInput
      style={styles.petModalInput}
      placeholder={field.placeholder}
      placeholderTextColor={colors.placeholder}
      value={petForm[field.key]}
      onChangeText={(v) => setPetForm((prev) => ({ ...prev, [field.key]: v }))}
      keyboardType={field.key === "petWeight" ? "numeric" : "default"}
      editable={!petSubmitting}
    />
  </View>
))}

{/* 생년월일 */}
<View>
  <Text style={styles.petModalLabel}>생년월일</Text>
  <BirthDateCalendar
    value={petBirthDate}
    onChange={setPetBirthDate}
    disabled={petSubmitting}
  />
</View>

{/* 펫 사진 */}
<View>
  <Text style={styles.petModalLabel}>펫 사진</Text>
  <ImageUploader
    value={petImage}
    onChange={setPetImage}
    maxCount={1}
    disabled={petSubmitting}
  />
</View>

{/* 알러지 */}
<View>
  <Text style={styles.petModalLabel}>알러지</Text>
  <View style={styles.allergyInputRow}>
    <TextInput
      style={[styles.petModalInput, { flex: 1 }]}
      placeholder="예) 토마토"
      placeholderTextColor={colors.placeholder}
      value={allergyInput}
      onChangeText={setAllergyInput}
      onSubmitEditing={handleAddAllergy}
      returnKeyType="done"
      editable={!petSubmitting}
    />
    <TouchableOpacity style={styles.allergyAddButton} onPress={handleAddAllergy}>
      <Plus size={18} color={colors.white} />
    </TouchableOpacity>
  </View>
  {allergies.length > 0 && (
    <View style={styles.allergyTagsRow}>
      {allergies.map((item) => (
        <TouchableOpacity
          key={item}
          style={styles.allergyTag}
          onPress={() => handleRemoveAllergy(item)}
        >
          <Text style={styles.allergyTagText}>{item}</Text>
          <X size={12} color={colors.primary} />
        </TouchableOpacity>
      ))}
    </View>
  )}
  <Text style={styles.allergyHint}>태그를 누르면 삭제돼요</Text>
</View>

<TouchableOpacity
  style={[
    styles.petModalSubmit,
    editingPetId != null && styles.petModalSubmitEdit,
  ]}
  onPress={handleSubmitPet}
  disabled={petSubmitting}
>
  <Text style={styles.petModalSubmitText}>
    {petSubmitting
      ? editingPetId != null
        ? "수정 중..."
        : "등록 중..."
      : editingPetId != null
        ? "수정하기"
        : "등록하기"}
  </Text>
</TouchableOpacity>
{editingPetId != null && (
  <TouchableOpacity
    style={styles.petModalDelete}
    onPress={() => void handleDeletePet()}
    disabled={petSubmitting}
  >
    <Text style={styles.petModalDeleteText}>삭제하기</Text>
  </TouchableOpacity>
)}
<TouchableOpacity
  style={styles.petModalCancel}
  onPress={closePetModal}
  disabled={petSubmitting}
>
  <Text style={styles.petModalCancelText}>취소</Text>
</TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
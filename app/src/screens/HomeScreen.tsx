import { useState, useEffect, useRef } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal,
} from "react-native";
import {
  MapPin, Heart, ChevronLeft,
  ChevronRight, Users, Plus, X,
} from "lucide-react";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { styles } from "@/styles/screens/HomeScreen.styles";
import { colors } from "@/styles";
import {
  searchCommunities, toggleCommunityLike, getPosts, getRegions, getRegionDetails,
  createPet, updatePet, deletePet, getUserPets
} from "@/services";
import type { PetDTO } from "@/services/petServices";
import { getCurrentUserId, getStoredUser } from "@/utils/authStorage";
import { toImageDisplayUrl, getCommunityImageUrl } from "@/utils/imageUrl";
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

function formatPetBirthDisplay(dateStr?: string | null): string {
  if (!dateStr) return "";
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return dateStr;

  const [, year, month, day] = match;
  return `${year}년 ${Number(month)}월 ${Number(day)}일생`;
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

  // 커뮤니티
  const [selectedTab, setSelectedTab] = useState("hot");
  const [communities, setCommunities] = useState<Community[]>([]);
  const [popularPosts, setPopularPosts] = useState<PopularPost[]>([]);

  useEffect(() => { loadPets(); }, []);
  useEffect(() => { loadCommunities(); }, []);
  useEffect(() => { loadPopularPosts(); }, []);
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
      const res = await searchCommunities({ page: 0, size: 10, sortType: "LATEST", userId });
      const communityRows = res.data.content ?? [];
      const regionNames = new Map<number, string>();
      const regionDetailNames = new Map<number, string>();

      try {
        const regionsRes = await getRegions();
        (regionsRes.data ?? []).forEach((region) => {
          if (region.id != null && region.regionName) {
            regionNames.set(region.id, region.regionName);
          }
        });

        const regionIds = [...new Set(communityRows.map((community) => community.regionId))];
        await Promise.all(regionIds.map(async (regionId) => {
          try {
            const detailsRes = await getRegionDetails(regionId);
            (detailsRes.data ?? []).forEach((detail) => {
              if (detail.id != null && detail.regionDetailName) {
                regionDetailNames.set(detail.id, detail.regionDetailName);
              }
            });
          } catch (error) {
            console.error(`Failed to load region details for region ${regionId}`, error);
          }
        }));
      } catch (error) {
        console.error("Failed to load regions for community cards", error);
      }

      const sortedCommunities = communityRows.map((c) => ({
          id: c.id,
          title: c.communityName ?? "모임",
          location: [
            regionNames.get(c.regionId),
            c.regionDetailId == null ? undefined : regionDetailNames.get(c.regionDetailId),
          ].filter(Boolean).join(" "),
          image: getCommunityImageUrl(c) ?? "",
          likes: Number(c.likeCount ?? 0),
          members: Number(c.memberCount ?? 0),
          liked: c.liked ?? false,
          isHot: false,
        }))
        .sort((a, b) => (b.likes + b.members) - (a.likes + a.members))
        .map((community, index) => ({ ...community, isHot: index === 0 }));
      setCommunities(sortedCommunities);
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
                  <Text style={styles.dogName}>{`${currentPet.petName}`}</Text>
                  {currentPet.petBirth && (
                    <Text style={styles.dogDetails}>{formatPetBirthDisplay(currentPet.petBirth)}</Text>
                  )}
                  {currentPet.petWeight && (
                    <Text style={styles.dogDetails}>{`${currentPet.petWeight}kg`}</Text>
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
            { key: "hot", label: "🔥 HOT" },
            { key: "posts", label: "인기글" },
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
                  <View style={styles.boardTitleRow}>
                    <Text style={styles.boardTitle} numberOfLines={1}>{community.title}</Text>
                    {community.location ? (
                      <Text style={styles.boardLocation} numberOfLines={1}>
                        {community.location}
                      </Text>
                    ) : null}
                  </View>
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
import { useState, useEffect, useRef } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal,
} from "react-native";
import {
  MapPin, Heart, Image as ImageIcon, Eye, ChevronLeft,
  ChevronRight, ChevronDown, Users, Plus, X,
} from "lucide-react";
import { useNavigate } from "react-router";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
import {
  searchCommunities, toggleCommunityLike, getPopularPosts, getRegions, getRegionDetails,
  createPet, updatePet, deletePet, getUserPets, getDogBreeds
} from "@/services";
import type { PetDTO } from "@/services/petServices";
import { getCurrentUserId, getStoredUser } from "@/utils/authStorage";
import { getCommunityImageUrl, getPostImageUrls, toImageDisplayUrl } from "@/utils/imageUrl";
import type { Community, PopularPost } from "@/types/home";
import type { CommunityDTO } from "@/types/community";
import type { UploadedImage } from "@/types/storage";
import {
  ImageUploader,
  BirthDateCalendar,
  CroppedImage,
  formatPetBirthDate,
} from "@/components/common";

const PET_FIELDS = [
  { label: "이름 *", key: "petName", placeholder: "예) 멍멍이" },
  { label: "몸무게 (kg)", key: "petWeight", placeholder: "예) 5" },
] as const;
const OTHER_BREED_OPTION = "기타 (직접 입력)";
/** 백엔드 UserPetCreateDTO.petName @Size(max = 10)과 맞춘다 */
const PET_NAME_MAX_LENGTH = 10;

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

function formatPostDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  const year = String(date.getFullYear() % 100).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function toHomeCommunities(communityRows: CommunityDTO[]): Promise<Community[]> {
  if (communityRows.length === 0) return [];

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

  return communityRows.map((community) => ({
    id: community.id,
    title: community.communityName ?? "모임",
    simpleIntroduce: community.simpleIntroduce?.trim() ?? "",
    location: [
      regionNames.get(community.regionId),
      community.regionDetailId == null
        ? undefined
        : regionDetailNames.get(community.regionDetailId),
    ].filter(Boolean).join(" "),
    image: getCommunityImageUrl(community) ?? "",
    imageCrop: community.imageCrop ?? undefined,
    likes: Number(community.likeCount ?? 0),
    members: Number(community.memberCount ?? 0),
    liked: community.liked ?? false,
    isHot: false,
  }));
}

export function HomeScreen() {
  const navigate = useNavigate();
  const userId = getCurrentUserId();

  // 펫
  const [pets, setPets] = useState<PetDTO[]>([]);
  const [currentPetIndex, setCurrentPetIndex] = useState(0);
  const [showPetModal, setShowPetModal] = useState(false);
  const [editingPetId, setEditingPetId] = useState<number | null>(null);
  const [petForm, setPetForm] = useState({
    petName: "",
    petWeight: "",
    petBreed: "",
    customBreed: "",
  });
  const [dogBreeds, setDogBreeds] = useState<string[]>([]);
  const [dogBreedsLoadError, setDogBreedsLoadError] = useState(false);
  const [breedDropdownOpen, setBreedDropdownOpen] = useState(false);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [allergyInput, setAllergyInput] = useState("");
  const [petSubmitting, setPetSubmitting] = useState(false);
  const [petImage, setPetImage] = useState<UploadedImage[]>([]);        // 추가
  const [petImageUrls, setPetImageUrls] = useState<Record<number, string>>({});  // 추가
  const [petBirthDate, setPetBirthDate] = useState<Date | null>(null);

  // 커뮤니티
  const [selectedTab, setSelectedTab] = useState("hot");
  const [communities, setCommunities] = useState<Community[]>([]);
  const [favoriteCommunities, setFavoriteCommunities] = useState<Community[]>([]);
  const [favoriteCommunitiesLoading, setFavoriteCommunitiesLoading] = useState(false);
  const [favoriteCommunitiesLoaded, setFavoriteCommunitiesLoaded] = useState(false);
  const [popularPosts, setPopularPosts] = useState<PopularPost[]>([]);

  useEffect(() => { loadPets(); }, []);
  useEffect(() => { loadDogBreeds(); }, []);
  useEffect(() => { loadCommunities(); }, []);
  useEffect(() => { loadPopularPosts(); }, []);
  const loadDogBreeds = async () => {
    try {
      const res = await getDogBreeds();
      setDogBreeds(res.data);
      setDogBreedsLoadError(false);
    } catch (error) {
      console.error("Failed to load dog breeds:", error);
      setDogBreedsLoadError(true);
    }
  };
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
      const sortedCommunities = (await toHomeCommunities(communityRows))
        .sort((a, b) => (b.likes + b.members) - (a.likes + a.members))
        .map((community, index) => ({ ...community, isHot: index === 0 }));
      setCommunities(sortedCommunities);
    } catch {}
  };

  const loadFavoriteCommunities = async () => {
    if (favoriteCommunitiesLoaded || favoriteCommunitiesLoading) return;

    setFavoriteCommunitiesLoading(true);
    try {
      const pageSize = 10;
      const firstPage = await searchCommunities({
        page: 0,
        size: pageSize,
        sortType: "LATEST",
        userId,
      });
      const rows = [...(firstPage.data.content ?? [])];

      for (let page = 1; page < firstPage.data.totalPages; page += 1) {
        const res = await searchCommunities({
          page,
          size: pageSize,
          sortType: "LATEST",
          userId,
        });
        rows.push(...(res.data.content ?? []));
      }

      const uniqueLikedRows = [...new Map<number, CommunityDTO>(
        rows
          .filter((community) => community.liked)
          .map((community): [number, CommunityDTO] => [community.id, community]),
      ).values()];
      setFavoriteCommunities(await toHomeCommunities(uniqueLikedRows));
      setFavoriteCommunitiesLoaded(true);
    } catch (error) {
      console.error("Failed to load favorite communities:", error);
    } finally {
      setFavoriteCommunitiesLoading(false);
    }
  };

  const loadPopularPosts = async () => {
    try {
      const posts = await getPopularPosts();
      setPopularPosts(
        posts.slice(0, 10).map((p) => ({
          id: p.id,
          title: p.title ?? p.content ?? "",
          author: p.authorNickname?.trim() || `사용자 ${p.userId}`,
          communityName: p.communityName?.trim() || `모임 ${p.communityId}`,
          likes: p.likeCount ?? 0,
          views: p.viewCount ?? 0,
          image: getPostImageUrls({ image: p.image, images: p.images })[0] ?? "",
          createdAt: formatPostDate(p.createdAt),
        }))
      );
    } catch (error) {
      console.error("Failed to load popular posts:", error);
    }
  };

  const handleLike = async (communityId: number) => {
    const community =
      communities.find((item) => item.id === communityId) ??
      favoriteCommunities.find((item) => item.id === communityId);
    if (!community) return;

    const nextLiked = !community.liked;
    try {
      await toggleCommunityLike(communityId, userId);
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === communityId
            ? { ...c, liked: nextLiked, likes: Math.max(0, c.likes + (nextLiked ? 1 : -1)) }
            : c
        )
      );
      setFavoriteCommunities((prev) => {
        if (!nextLiked) return prev.filter((item) => item.id !== communityId);

        const source = prev.find((item) => item.id === communityId) ?? community;
        const likedCommunity = {
          ...source,
          liked: true,
          likes: source.liked ? source.likes : source.likes + 1,
        };
        return [likedCommunity, ...prev.filter((item) => item.id !== communityId)];
      });
    } catch {}
  };

  const loadCommunityCard = (community: Community) => (
    <TouchableOpacity
      key={community.id}
      style={classStyle("home-screen__board-card")}
      onPress={() => navigate(`/board/${community.id}`)}
    >
      <View style={classStyle("home-screen__board-image-container")}>
        <CroppedImage
          src={community.image}
          alt={community.title}
          className="home-screen__board-image"
          crop={community.imageCrop}
        />
        <View style={classStyle("home-screen__members-badge")}>
          <Users size={12} color={colors.white} />
          <Text style={classStyle("home-screen__members-text")}>{community.members}</Text>
        </View>
        <TouchableOpacity
          style={classStyle("home-screen__like-badge")}
          onPress={(event) => { event.stopPropagation(); void handleLike(community.id); }}
          accessibilityRole="button"
          accessibilityLabel={community.liked ? "관심 모임 해제" : "관심 모임 등록"}
        >
          <Heart
            size={12}
            color={colors.white}
            fill={community.liked ? colors.white : "none"}
          />
          <Text style={classStyle("home-screen__like-text")}>{community.likes}</Text>
        </TouchableOpacity>
      </View>
      <View style={classStyle("home-screen__board-title-row")}>
        <Text style={classStyle("home-screen__board-title")} numberOfLines={1}>{community.title}</Text>
        {community.location ? (
          <Text style={classStyle("home-screen__board-location")} numberOfLines={1}>
            {community.location}
          </Text>
        ) : null}
      </View>
      {community.simpleIntroduce ? (
        <Text style={classStyle("home-screen__board-description")} numberOfLines={2}>
          {community.simpleIntroduce}
        </Text>
      ) : null}
    </TouchableOpacity>
  );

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
    setPetForm({ petName: "", petWeight: "", petBreed: "", customBreed: "" });
    setBreedDropdownOpen(false);
    setAllergies([]);
    setAllergyInput("");
    setPetImage([]);
    setPetBirthDate(null);
  };

  const openCreatePetModal = () => {
    resetPetForm();
    setBreedDropdownOpen(false);
    setShowPetModal(true);
  };

  const openEditPetModal = (pet: PetDTO) => {
    setBreedDropdownOpen(false);
    setEditingPetId(pet.id);
    const savedBreed = pet.petBreed ?? "";
    const isKnownBreed = dogBreeds.includes(savedBreed) || savedBreed === "믹스견";
    setPetForm({
      petName: pet.petName,
      petWeight: pet.petWeight != null ? String(pet.petWeight) : "",
      petBreed: savedBreed
        ? isKnownBreed ? savedBreed : OTHER_BREED_OPTION
        : "",
      customBreed: savedBreed && !isKnownBreed ? savedBreed : "",
    });
    setPetBirthDate(parsePetBirth(pet.petBirth));
    setAllergies(pet.petAllergy ? pet.petAllergy.split("|").filter(Boolean) : []);
    setPetImage(
      pet.petImage
        ? [{
            objectKey: pet.petImage,
            previewUrl: petImageUrls[pet.id] ?? toImageDisplayUrl(pet.petImage) ?? "",
            cropRect: pet.petImageCrop ?? undefined,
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
  const trimmedPetName = petForm.petName.trim();
  if (!trimmedPetName) {
    alert("이름을 입력해 주세요.");
    return;
  }
  if (trimmedPetName.length > PET_NAME_MAX_LENGTH) {
    alert(`이름은 ${PET_NAME_MAX_LENGTH}자 이하로 입력해 주세요.`);
    return;
  }
  const trimmedPetWeight = petForm.petWeight.trim();
  if (trimmedPetWeight && !(Number(trimmedPetWeight) > 0)) {
    alert("몸무게는 0보다 큰 숫자로 입력해 주세요.");
    return;
  }
  try {
    setPetSubmitting(true);

    const petBirth = petBirthDate ? formatPetBirthDate(petBirthDate) : null;
    if (
      petForm.petBreed === OTHER_BREED_OPTION &&
      !petForm.customBreed.trim()
    ) {
      alert("견종을 입력해 주세요.");
      return;
    }
    const payload = {
      petName: trimmedPetName,
      petBirth,
      petWeight: trimmedPetWeight ? Number(trimmedPetWeight) : null,
      petBreed:
        petForm.petBreed === OTHER_BREED_OPTION
          ? petForm.customBreed.trim()
          : petForm.petBreed || null,
      petImage: petImage[0]?.objectKey ?? null,
      petImageCrop: petImage[0]?.cropRect ?? null,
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

const breedNames =
  petForm.petBreed &&
  petForm.petBreed !== OTHER_BREED_OPTION &&
  !dogBreeds.includes(petForm.petBreed)
    ? [petForm.petBreed, ...dogBreeds]
    : dogBreeds;
const breedOptions = ["선택 안 함", ...breedNames, "믹스견", OTHER_BREED_OPTION].filter(
  (breed, index, breeds) => breeds.indexOf(breed) === index,
);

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
    <View style={classStyle("home-screen__container")}>
      {/* 헤더 */}
      <View style={classStyle("home-screen-header")}>
        <View style={classStyle("home-screen-header-content")}>
          <Text style={classStyle("home-screen-header-label")}>Location</Text>
          <View style={classStyle("home-screen-location-row")}>
            <Text style={classStyle("home-screen-location-text")}>{profileLocationText}</Text>
            <MapPin size={16} color={colors.white} />
          </View>
        </View>
      </View>

      <ScrollView id="home-scroll" style={classStyle("home-screen__scroll-container")}>
        {/* 펫 카드 */}
        <View style={classStyle("home-screen__dog-card-wrapper")}>
          {pets.length > 0 ? (
            <TouchableOpacity
              style={classStyle("home-screen__nav-arrow-left")}
              onPress={() => setCurrentPetIndex((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View style={classStyle("home-screen__dog-card-nav-spacer")} />
          )}

          {pets.length === 0 ? (
            <TouchableOpacity style={classStyle("home-screen__empty-pet-card")} onPress={openCreatePetModal}>
              <Text style={classStyle("home-screen__empty-pet-text")}>펫이 없습니다</Text>
              <Text style={classStyle("home-screen__empty-pet-sub-text")}>펫을 등록해주세요</Text>
            </TouchableOpacity>
          ) : isAddSlide ? (
            <TouchableOpacity style={classStyle("home-screen__empty-pet-card")} onPress={openCreatePetModal}>
              <Plus size={28} color={colors.textPrimary} />
              <Text style={classStyle("home-screen__empty-pet-text")}>펫 추가</Text>
            </TouchableOpacity>
          ) : (
            <View style={classStyle("home-screen__dog-card")}>
              <TouchableOpacity
                style={classStyle("home-screen__dog-card-main")}
                onPress={() => openEditPetModal(currentPet)}
                activeOpacity={0.85}
              >
                <CroppedImage
                  src={petImageUrls[currentPet.id] ?? toImageDisplayUrl(currentPet.petImage) ?? ""}
                  alt={currentPet.petName}
                  className="home-screen__dog-image"
                  crop={currentPet.petImageCrop}
                />
                <View style={classStyle("home-screen__dog-info")}>
                  <Text style={classStyle("home-screen__dog-name")}>{`${currentPet.petName}`}</Text>
                  {currentPet.petBirth && (
                    <Text style={classStyle("home-screen__dog-details")}>{formatPetBirthDisplay(currentPet.petBirth)}</Text>
                  )}
                  {currentPet.petBreed && (
                    <Text style={classStyle("home-screen__dog-details")}>{currentPet.petBreed}</Text>
                  )}
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={classStyle("home-screen__walk-button")}
                onPress={() => navigate("/walk", { state: { pet: currentPet } })}
              >
                <Text style={classStyle("home-screen__walk-button-text")}>산책</Text>
                <Text style={classStyle("home-screen__walk-button-text")}>하기</Text>
              </TouchableOpacity>
            </View>
          )}

          {pets.length > 0 ? (
            <TouchableOpacity
              style={classStyle("home-screen__nav-arrow-right")}
              onPress={() => setCurrentPetIndex((p) => Math.min(pets.length, p + 1))}
            >
              <ChevronRight size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View style={classStyle("home-screen__dog-card-nav-spacer")} />
          )}
        </View>

        {/* 탭 */}
        <View style={classStyle("home-screen__tabs-container")}>
          {[
            { key: "hot", label: "🔥 HOT" },
            { key: "posts", label: "인기글" },
            { key: "favorites", label: "내 관심모임" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={classStyle("home-screen__tab", selectedTab === tab.key && "home-screen__tab-active")}
              onPress={() => {
                setSelectedTab(tab.key);
                if (tab.key === "favorites") void loadFavoriteCommunities();
              }}
            >
              <View style={classStyle("home-screen__tab-content")}>
                {tab.key === "favorites" ? (
                  <Heart
                    size={14}
                    color={selectedTab === tab.key ? colors.white : colors.textSecondary}
                    fill={selectedTab === tab.key ? colors.white : "none"}
                  />
                ) : null}
                <Text style={classStyle(
                  "home-screen__tab-text",
                  selectedTab === tab.key && "home-screen__tab-text-active",
                )}>
                  {tab.label}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* hot 모임 */}
        {selectedTab === "hot" && (
          <View style={classStyle("home-screen__boards-grid")}>
            {communities.map(loadCommunityCard)}
          </View>
        )}

        {selectedTab === "favorites" && (
          favoriteCommunitiesLoading ? (
            <View style={classStyle("home-screen__empty-state")}>
              <Text style={classStyle("home-screen__empty-state-text")}>관심 모임을 불러오는 중...</Text>
            </View>
          ) : favoriteCommunities.length === 0 ? (
            <View style={classStyle("home-screen__empty-state")}>
              <Heart size={30} color={colors.primary} />
              <Text style={classStyle("home-screen__empty-state-text")}>좋아요한 모임이 없어요.</Text>
            </View>
          ) : (
            <View style={classStyle("home-screen__boards-grid")}>
              {favoriteCommunities.map(loadCommunityCard)}
            </View>
          )
        )}

        {/* 인기 게시물 */}
        {selectedTab === "posts" && (
          <View style={classStyle("home-screen__posts-container")}>
            <View style={classStyle("home-screen__post-row", "home-screen__post-label-row")}>
              <Text style={classStyle("home-screen__post-column", "home-screen__post-title-column", "home-screen__post-label")}>제목</Text>
              <Text style={classStyle("home-screen__post-column", "home-screen__post-community-column", "home-screen__post-label")}>모임</Text>
              <Text style={classStyle("home-screen__post-column", "home-screen__post-author-column", "home-screen__post-label")}>작성자</Text>
              <Text style={classStyle("home-screen__post-column", "home-screen__post-date-column", "home-screen__post-label")}>날짜</Text>
              <Text style={classStyle("home-screen__post-column", "home-screen__post-count-column", "home-screen__post-label")}>좋아요</Text>
              <Text style={classStyle("home-screen__post-column", "home-screen__post-count-column", "home-screen__post-label")}>조회수</Text>
            </View>
            {popularPosts.map((post) => (
              <TouchableOpacity
                key={post.id}
                style={classStyle("home-screen__post-row", "home-screen__post-card")}
                onPress={() => navigate(`/post/${post.id}?source=popular`, { state: { postListSource: "popular" } })}
              >
                <View style={classStyle("home-screen__post-column", "home-screen__post-title-column", "home-screen__post-title-cell")}>
                  {post.image ? <ImageIcon size={13} color={colors.textTertiary} /> : null}
                  <Text style={classStyle("home-screen__post-title")} numberOfLines={1}>{post.title}</Text>
                </View>
                <Text style={classStyle("home-screen__post-column", "home-screen__post-community-column", "home-screen__post-value")} numberOfLines={1}>{post.communityName}</Text>
                <Text style={classStyle("home-screen__post-column", "home-screen__post-author-column", "home-screen__post-value")} numberOfLines={1}>{post.author}</Text>
                <Text style={classStyle("home-screen__post-column", "home-screen__post-date-column", "home-screen__post-value")}>{post.createdAt}</Text>
                <View style={classStyle("home-screen__post-column", "home-screen__post-count-column", "home-screen__post-count-cell")}>
                  <Heart size={12} color={colors.primary} />
                  <Text style={classStyle("home-screen__post-value")}>{post.likes}</Text>
                </View>
                <View style={classStyle("home-screen__post-column", "home-screen__post-count-column", "home-screen__post-count-cell")}>
                  <Eye size={12} color={colors.textTertiary} />
                  <Text style={classStyle("home-screen__post-value")}>{post.views}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* 인기 답변 */}
        {selectedTab === "answers" && (
          <View style={classStyle("home-screen__empty-state")}>
            <Text style={classStyle("home-screen__empty-state-emoji")}>🐾</Text>
            <Text style={classStyle("home-screen__empty-state-text")}>준비 중이에요</Text>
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
        <View style={classStyle("home-screen__pet-modal-overlay")}>
          <ScrollView style={classStyle("home-screen__pet-modal-scroll")}>
            <View style={classStyle("home-screen__pet-modal-content")}>
              <Text style={classStyle("home-screen__pet-modal-title")}>
                {editingPetId != null ? "🐾 펫 수정" : "🐾 펫 등록"}
              </Text>

{/* 이름/몸무게 필드 */}
{PET_FIELDS.map((field) => (
  <View key={field.key}>
    <Text style={classStyle("home-screen__pet-modal-label")}>{field.label}</Text>
    <TextInput
      style={classStyle("home-screen__pet-modal-input")}
      placeholder={field.placeholder}
      placeholderTextColor={colors.placeholder}
      value={petForm[field.key]}
      onChangeText={(v) => setPetForm((prev) => ({ ...prev, [field.key]: v }))}
      keyboardType={field.key === "petWeight" ? "numeric" : "default"}
      editable={!petSubmitting}
    />
  </View>
))}

<View>
  <Text style={classStyle("home-screen__pet-modal-label")}>견종</Text>
  <TouchableOpacity
    style={classStyle("home-screen__breed-select-trigger")}
    onPress={() => setBreedDropdownOpen((open) => !open)}
    disabled={petSubmitting}
    accessibilityRole="button"
    accessibilityLabel="견종 선택"
  >
    <Text style={classStyle("home-screen__breed-select-value")}>
      {petForm.petBreed || "선택 안 함"}
    </Text>
    <ChevronDown size={18} color={colors.textTertiary} />
  </TouchableOpacity>
  {breedDropdownOpen && (
    <View style={classStyle("home-screen__breed-dropdown")}>
      <ScrollView
        style={classStyle("home-screen__breed-dropdown-list")}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
        {breedOptions.map((breed) => (
          <TouchableOpacity
            key={breed}
            style={classStyle(
              "home-screen__breed-option",
              (petForm.petBreed || "선택 안 함") === breed &&
                "home-screen__breed-option-selected",
            )}
            onPress={() => {
              setPetForm((prev) => ({
                ...prev,
                petBreed: breed === "선택 안 함" ? "" : breed,
                customBreed:
                  breed === OTHER_BREED_OPTION ? prev.customBreed : "",
              }));
              setBreedDropdownOpen(false);
            }}
            disabled={petSubmitting}
          >
            <Text style={classStyle("home-screen__breed-option-text")}>{breed}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  )}
  {petForm.petBreed === OTHER_BREED_OPTION && (
    <TextInput
      style={classStyle("home-screen__pet-modal-input")}
      placeholder="견종을 직접 입력해 주세요"
      placeholderTextColor={colors.placeholder}
      value={petForm.customBreed}
      onChangeText={(customBreed) =>
        setPetForm((prev) => ({ ...prev, customBreed }))
      }
      editable={!petSubmitting}
      maxLength={80}
    />
  )}
  {dogBreedsLoadError && (
    <Text style={classStyle("home-screen__allergy-hint")}>
      견종 목록을 불러오지 못했습니다. 기존 견종은 유지됩니다.
    </Text>
  )}
</View>

{/* 생년월일 */}
<View>
  <Text style={classStyle("home-screen__pet-modal-label")}>생년월일</Text>
  <BirthDateCalendar
    value={petBirthDate}
    onChange={setPetBirthDate}
    disabled={petSubmitting}
  />
</View>

{/* 펫 사진 */}
<View>
  <Text style={classStyle("home-screen__pet-modal-label")}>펫 사진</Text>
  <ImageUploader
    value={petImage}
    onChange={setPetImage}
    maxCount={1}
    cropAspectRatio={1}
    disabled={petSubmitting}
  />
</View>

{/* 알러지 */}
<View>
  <Text style={classStyle("home-screen__pet-modal-label")}>알러지</Text>
  <View style={classStyle("home-screen__allergy-input-row")}>
    <TextInput
      style={classStyle("home-screen__pet-modal-input", "home-screen__allergy-input")}
      placeholder="예) 토마토"
      placeholderTextColor={colors.placeholder}
      value={allergyInput}
      onChangeText={setAllergyInput}
      onSubmitEditing={handleAddAllergy}
      returnKeyType="done"
      editable={!petSubmitting}
    />
    <TouchableOpacity style={classStyle("home-screen__allergy-add-button")} onPress={handleAddAllergy}>
      <Plus size={18} color={colors.white} />
    </TouchableOpacity>
  </View>
  {allergies.length > 0 && (
    <View style={classStyle("home-screen__allergy-tags-row")}>
      {allergies.map((item) => (
        <TouchableOpacity
          key={item}
          style={classStyle("home-screen__allergy-tag")}
          onPress={() => handleRemoveAllergy(item)}
        >
          <Text style={classStyle("home-screen__allergy-tag-text")}>{item}</Text>
          <X size={12} color={colors.primary} />
        </TouchableOpacity>
      ))}
    </View>
  )}
  <Text style={classStyle("home-screen__allergy-hint")}>태그를 누르면 삭제돼요</Text>
</View>

<TouchableOpacity
  style={classStyle(
    "home-screen__pet-modal-submit",
    editingPetId != null && "home-screen__pet-modal-submit-edit",
  )}
  onPress={handleSubmitPet}
  disabled={petSubmitting}
>
  <Text style={classStyle("home-screen__pet-modal-submit-text")}>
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
    style={classStyle("home-screen__pet-modal-delete")}
    onPress={() => void handleDeletePet()}
    disabled={petSubmitting}
  >
    <Text style={classStyle("home-screen__pet-modal-delete-text")}>삭제하기</Text>
  </TouchableOpacity>
)}
<TouchableOpacity
  style={classStyle("home-screen__pet-modal-cancel")}
  onPress={closePetModal}
  disabled={petSubmitting}
>
  <Text style={classStyle("home-screen__pet-modal-cancel-text")}>취소</Text>
</TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, Modal } from "react-native";
import { useNavigate } from "react-router";
import { Plus, Minus, ChevronDown } from "lucide-react";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import {
  getRegionDetails,
  getRegions,
  getMyCommunities,
  joinCommunity,
  leaveCommunity,
  searchCommunities,
} from "@/services";
import { styles } from "@/styles/screens/GroupsScreen.styles";
import { colors } from "@/styles";
import type { RegionDTO, RegionDetailDTO } from "@/types/region";
import { getCurrentUserId } from "@/utils/authStorage";

interface Group {
  id: number;
  name?: string;
  title?: string;
  description?: string;
  image: string;
}

const PLACEHOLDER_IMG =
  "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral";

const INITIAL_MY_GROUPS: Group[] = [
  {
    id: 1,
    name: "서울 강남구",
    image:
      "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  },
  {
    id: 2,
    name: "서울 서대문구",
    image:
      "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  },
];

const INITIAL_RECOMMENDED: Group[] = [
  {
    id: 101,
    title: "대형견 모임 (강남구 산책 모임)ㄴ..",
    description: "소혁, 형성, 청렴등등...",
    image:
      "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  },
  {
    id: 102,
    title: "대형견 모임 (강남구 산책 모임)ㄴ..",
    description: "소혁, 형성, 청렴등등...",
    image:
      "https://images.unsplash.com/photo-1775831553949-2275837142f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGRvZyUyMG91dGRvb3J8ZW58MXx8fHwxNzc2Mzg5NDE0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  },
  {
    id: 103,
    title: "대형견 모임 (강남구 산책 모임)ㄴ..",
    description: "소혁, 형성, 청렴등등...",
    image:
      "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  },
];

export function GroupsScreen() {
  const navigate = useNavigate();
  const [city, setCity] = useState("서울");
  const [district, setDistrict] = useState("강남구");
  const [showCityModal, setShowCityModal] = useState(false);
  const [showDistrictModal, setShowDistrictModal] = useState(false);

  const cities = ["서울", "부산", "대구", "인천", "광주", "대전"];
  const districts: { [key: string]: string[] } = {
    서울: ["강남구", "마포구", "송파구", "강서구", "서초구"],
    부산: ["해운대구", "부산진구", "동래구", "남구"],
    대구: ["중구", "동구", "서구", "남구", "북구"],
    인천: ["남동구", "부평구", "계양구", "서구"],
    광주: ["동구", "서구", "남구", "북구", "광산구"],
    대전: ["동구", "중구", "서구", "유성구", "대덕구"],
  };

  const [regionsFromApi, setRegionsFromApi] = useState<RegionDTO[]>([]);
  const [detailRows, setDetailRows] = useState<RegionDetailDTO[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<number | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<number | null>(null);

  const [myGroups, setMyGroups] = useState<Group[]>(INITIAL_MY_GROUPS);
  const [recommendedGroups, setRecommendedGroups] =
    useState<Group[]>(INITIAL_RECOMMENDED);

  const refreshCommunityLists = useCallback(async () => {
    const uid = getCurrentUserId();
    try {
      const [myRes, recRes] = await Promise.all([
        getMyCommunities(uid, 0, 20),
        searchCommunities({
          page: 0,
          size: 20,
          sortType: "LATEST",
          userId: uid,
          ...(selectedRegionId != null ? { regionId: selectedRegionId } : {}),
          ...(selectedDetailId != null
            ? { regionDetailId: selectedDetailId }
            : {}),
        }),
      ]);
      const myRows = myRes.data.content ?? [];
      if (myRows.length > 0) {
        setMyGroups(
          myRows.map((c) => ({
            id: c.id,
            name: c.communityName,
            image: PLACEHOLDER_IMG,
          })),
        );
      }
      const recRows = recRes.data.content ?? [];
      if (recRows.length > 0) {
        setRecommendedGroups(
          recRows.map((c) => ({
            id: c.id,
            title: c.communityName,
            description: c.simpleIntroduce,
            image: PLACEHOLDER_IMG,
          })),
        );
      }
    } catch {
      /* 더미 목록 유지 */
    }
  }, [selectedRegionId, selectedDetailId]);

  useEffect(() => {
    getRegions()
      .then((res) => {
        if (res.data?.length) setRegionsFromApi(res.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    getMyCommunities(getCurrentUserId(), 0, 20)
      .then((res) => {
        const rows = res.data.content ?? [];
        if (rows.length === 0) return;
        setMyGroups(
          rows.map((c) => ({
            id: c.id,
            name: c.communityName,
            image: PLACEHOLDER_IMG,
          })),
        );
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    searchCommunities({
      page: 0,
      size: 20,
      sortType: "LATEST",
      userId: getCurrentUserId(),
      ...(selectedRegionId != null ? { regionId: selectedRegionId } : {}),
      ...(selectedDetailId != null
        ? { regionDetailId: selectedDetailId }
        : {}),
    })
      .then((res) => {
        const rows = res.data.content ?? [];
        if (rows.length === 0) return;
        setRecommendedGroups(
          rows.map((c) => ({
            id: c.id,
            title: c.communityName,
            description: c.simpleIntroduce,
            image: PLACEHOLDER_IMG,
          })),
        );
      })
      .catch(() => {});
  }, [selectedRegionId, selectedDetailId]);

  useEffect(() => {
    if (!selectedRegionId) {
      setDetailRows([]);
      return;
    }
    getRegionDetails(selectedRegionId)
      .then((res) => setDetailRows(res.data ?? []))
      .catch(() => setDetailRows([]));
  }, [selectedRegionId]);

  const handleRemoveFromMyGroups = async (groupId: number) => {
    try {
      await leaveCommunity(groupId, getCurrentUserId());
      await refreshCommunityLists();
    } catch {
      const group = myGroups.find((g) => g.id === groupId);
      if (group) {
        setMyGroups(myGroups.filter((g) => g.id !== groupId));
        setRecommendedGroups([
          ...recommendedGroups,
          {
            id: group.id,
            title: group.name || "모임",
            description: "추천 모임으로 이동됨",
            image: group.image,
          },
        ]);
      }
    }
  };

  const handleAddToMyGroups = async (groupId: number) => {
    try {
      await joinCommunity({
        communityId: groupId,
        userId: getCurrentUserId(),
      });
      await refreshCommunityLists();
    } catch {
      const group = recommendedGroups.find((g) => g.id === groupId);
      if (group) {
        setRecommendedGroups(recommendedGroups.filter((g) => g.id !== groupId));
        setMyGroups([
          ...myGroups,
          {
            id: group.id,
            name: group.title || "새 모임",
            image: group.image,
          },
        ]);
      }
    }
  };

  const handleCitySelect = (selectedCity: string) => {
    if (regionsFromApi.length > 0) {
      const r = regionsFromApi.find((x) => x.regionName === selectedCity);
      setCity(selectedCity);
      setDistrict("");
      setSelectedDetailId(null);
      setSelectedRegionId(r?.id ?? null);
    } else {
      setCity(selectedCity);
      setDistrict(districts[selectedCity]?.[0] || "");
      setSelectedRegionId(null);
      setSelectedDetailId(null);
    }
    setShowCityModal(false);
  };

  const handleDistrictSelect = (selectedDistrict: string) => {
    if (regionsFromApi.length > 0) {
      const d = detailRows.find((x) => x.regionDetailName === selectedDistrict);
      setDistrict(selectedDistrict);
      setSelectedDetailId(d?.id ?? null);
    } else {
      setDistrict(selectedDistrict);
    }
    setShowDistrictModal(false);
  };

  const cityOptions =
    regionsFromApi.length > 0
      ? regionsFromApi
          .map((r) => r.regionName)
          .filter((n): n is string => Boolean(n))
      : cities;

  const districtOptions =
    regionsFromApi.length > 0
      ? detailRows
          .map((d) => d.regionDetailName)
          .filter((n): n is string => Boolean(n))
      : districts[city] || [];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>모임</Text>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {/* My Groups Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>내 모임</Text>
          <View style={styles.myGroupsGrid}>
            {myGroups.map((group) => (
              <View key={group.id} style={styles.myGroupCard}>
                <TouchableOpacity onPress={() => navigate(`/board/${group.id}`)}>
                  <ImageWithFallback
                    src={group.image}
                    alt={group.name}
                    style={styles.myGroupImage}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.removeGroupButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleRemoveFromMyGroups(group.id);
                  }}
                >
                  <Minus size={16} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.myGroupName} numberOfLines={2} ellipsizeMode="tail">
                  {group.name}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recommended Groups Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>추천 모임</Text>

          {/* Location Selectors */}
          <View style={styles.locationRow}>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowCityModal(true)}
            >
              <Text style={styles.dropdownText}>{city}</Text>
              <ChevronDown size={16} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowDistrictModal(true)}
            >
              <Text style={styles.dropdownText}>{district || "구 선택"}</Text>
              <ChevronDown size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Recommended Groups List */}
          <View style={styles.groupsList}>
            {recommendedGroups.map((group) => (
              <TouchableOpacity
                key={group.id}
                style={styles.groupCard}
                onPress={() => navigate(`/board/${group.id}`)}
              >
                <ImageWithFallback
                  src={group.image}
                  alt={group.title}
                  style={styles.groupImage}
                />
                <View style={styles.groupInfo}>
                  <Text style={styles.groupTitle} numberOfLines={1}>
                    {group.title}
                  </Text>
                  <Text style={styles.groupDescription} numberOfLines={1}>
                    {group.description}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.joinButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleAddToMyGroups(group.id);
                  }}
                >
                  <Plus size={20} color={colors.textPrimary} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* City Selection Modal */}
      <Modal
        visible={showCityModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCityModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCityModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>지역 선택</Text>
            <ScrollView style={styles.modalList}>
              {cityOptions.map((cityOption) => (
                <TouchableOpacity
                  key={cityOption}
                  style={[
                    styles.modalItem,
                    cityOption === city && styles.modalItemSelected,
                  ]}
                  onPress={() => handleCitySelect(cityOption)}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      cityOption === city && styles.modalItemTextSelected,
                    ]}
                  >
                    {cityOption}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* District Selection Modal */}
      <Modal
        visible={showDistrictModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDistrictModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDistrictModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>구 선택</Text>
            <ScrollView style={styles.modalList}>
              {districtOptions.map((districtOption) => (
                <TouchableOpacity
                  key={districtOption}
                  style={[
                    styles.modalItem,
                    districtOption === district && styles.modalItemSelected,
                  ]}
                  onPress={() => handleDistrictSelect(districtOption)}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      districtOption === district && styles.modalItemTextSelected,
                    ]}
                  >
                    {districtOption}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

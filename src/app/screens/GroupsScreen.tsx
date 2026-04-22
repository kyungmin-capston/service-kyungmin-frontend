import { useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Image, Modal } from "react-native";
import { useNavigate } from "react-router";
import { Plus, Minus, ChevronDown, ArrowLeft } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

interface Group {
  id: number;
  name?: string;
  title?: string;
  description?: string;
  image: string;
}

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

  const [myGroups, setMyGroups] = useState<Group[]>([
    {
      id: 1,
      name: "서울 강남구",
      image: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 2,
      name: "서울 서대문구",
      image: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
  ]);

  const [recommendedGroups, setRecommendedGroups] = useState<Group[]>([
    {
      id: 101,
      title: "대형견 모임 (강남구 산책 모임)ㄴ..",
      description: "소혁, 형성, 청렴등등...",
      image: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 102,
      title: "대형견 모임 (강남구 산책 모임)ㄴ..",
      description: "소혁, 형성, 청렴등등...",
      image: "https://images.unsplash.com/photo-1775831553949-2275837142f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGRvZyUyMG91dGRvb3J8ZW58MXx8fHwxNzc2Mzg5NDE0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 103,
      title: "대형견 모임 (강남구 산책 모임)ㄴ..",
      description: "소혁, 형성, 청렴등등...",
      image: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
  ]);

  const handleRemoveFromMyGroups = (groupId: number) => {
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
  };

  const handleAddToMyGroups = (groupId: number) => {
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
  };

  const handleCitySelect = (selectedCity: string) => {
    setCity(selectedCity);
    setDistrict(districts[selectedCity]?.[0] || "");
    setShowCityModal(false);
  };

  const handleDistrictSelect = (selectedDistrict: string) => {
    setDistrict(selectedDistrict);
    setShowDistrictModal(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigate("/")}>
          <ArrowLeft size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>모임 설정</Text>
        <View style={{ width: 24 }} />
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
                    source={{ uri: group.image }}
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
                  <Minus size={16} color="#333" />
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
              <ChevronDown size={16} color="#666" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowDistrictModal(true)}
            >
              <Text style={styles.dropdownText}>{district}</Text>
              <ChevronDown size={16} color="#666" />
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
                  source={{ uri: group.image }}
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
                  <Plus size={20} color="#333" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigate("/groups/create")}
      >
        <Plus size={24} color="#333" />
      </TouchableOpacity>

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
              {cities.map((cityOption) => (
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
              {(districts[city] || []).map((districtOption) => (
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFEF0",
  },
  header: {
    backgroundColor: "#2B2B2B",
    paddingTop: 44,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
  },
  scrollContainer: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  myGroupsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  myGroupCard: {
    alignItems: "center",
    gap: 6,
    width: 80,
  },
  myGroupImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: "#E5E5E5",
  },
  addGroupButton: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 4,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  removeGroupButton: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#FFD700",
    borderRadius: 12,
    padding: 4,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  myGroupName: {
    fontSize: 12,
    color: "#333",
    textAlign: "center",
    width: 80,
    lineHeight: 16,
  },
  locationRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  dropdown: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  dropdownText: {
    fontSize: 14,
    color: "#333",
  },
  groupsList: {
    gap: 12,
  },
  groupCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF9E6",
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  groupImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: "#E5E5E5",
  },
  groupInfo: {
    flex: 1,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  groupDescription: {
    fontSize: 12,
    color: "#666",
  },
  joinButton: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 6,
  },
  floatingButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#FFD700",
    borderRadius: 30,
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    width: "80%",
    maxHeight: "70%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginBottom: 16,
    textAlign: "center",
  },
  modalList: {
    maxHeight: 300,
  },
  modalItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#F8F9FA",
  },
  modalItemSelected: {
    backgroundColor: "#FFD700",
  },
  modalItemText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
  },
  modalItemTextSelected: {
    fontWeight: "600",
  },
});
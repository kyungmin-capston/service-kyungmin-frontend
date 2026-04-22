import { useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Image } from "react-native";
import { useNavigate } from "react-router";
import { ChevronDown } from "lucide-react";

export function CreateGroupScreen() {
  const navigate = useNavigate();
  const [city, setCity] = useState("서울");
  const [district, setDistrict] = useState("강남구");
  const [groupName, setGroupName] = useState("");
  const [description1, setDescription1] = useState("");
  const [description2, setDescription2] = useState("");
  const [members, setMembers] = useState("");

  const handleSubmit = () => {
    // Handle group creation
    navigate("/groups");
  };

  const handleCancel = () => {
    navigate("/groups");
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1741666033972-3e8b1f9fe6d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXQlMjBwcm9maWxlJTIwcGljdHVyZXxlbnwxfHx8fDE3NzYzODg1MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" }}
          style={styles.headerAvatar}
        />
        <Text style={styles.headerTitle}>새로운 모임 만들기</Text>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {/* Location Selectors */}
        <View style={styles.locationRow}>
          <TouchableOpacity style={styles.dropdown}>
            <Text style={styles.dropdownText}>{city}</Text>
            <ChevronDown size={16} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.dropdown}>
            <Text style={styles.dropdownText}>{district}</Text>
            <ChevronDown size={16} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Profile Image */}
        <View style={styles.imageSection}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" }}
            style={styles.profileImage}
          />
          <TextInput
            style={styles.imageUrlInput}
            placeholder="https://m.blog.naver.com/pureljm108/1e020z02951"
            placeholderTextColor="#999"
          />
        </View>

        {/* Group Name */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>모임 이름</Text>
          <TextInput
            style={styles.inputBox}
            placeholder="강한공모"
            placeholderTextColor="#CCC"
            value={groupName}
            onChangeText={setGroupName}
          />
        </View>

        {/* Description 1 */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>모임 간단 소개</Text>
          <TextInput
            style={styles.inputBox}
            placeholder="강남구에서 만나서 산책합시다! 진짜.. 강남시.."
            placeholderTextColor="#CCC"
            value={description1}
            onChangeText={setDescription1}
          />
        </View>

        {/* Description 2 */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>모임 소개글</Text>
          <TextInput
            style={styles.textArea}
            placeholder="(선택사항)"
            placeholderTextColor="#CCC"
            value={description2}
            onChangeText={setDescription2}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Members */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>모임 수제한</Text>
          <TextInput
            style={styles.inputBox}
            placeholder="(선택사항)"
            placeholderTextColor="#CCC"
            value={members}
            onChangeText={setMembers}
            keyboardType="numeric"
          />
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelButtonText}>취소</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>확인</Text>
        </TouchableOpacity>
      </View>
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
    alignItems: "center",
    gap: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E5E5E5",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  locationRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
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
  imageSection: {
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#E5E5E5",
  },
  imageUrlInput: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
    color: "#333",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  inputSection: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: "#999",
    marginBottom: 8,
  },
  inputBox: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  textArea: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333",
    height: 100,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "600",
  },
  submitButton: {
    flex: 1,
    backgroundColor: "#FFD700",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  submitButtonText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "700",
  },
});

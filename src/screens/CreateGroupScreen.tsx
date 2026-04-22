import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image } from "react-native";
import { useNavigate } from "react-router";
import { ChevronDown } from "lucide-react";
import { styles } from "../styles/screens/CreateGroupScreen.styles";
import { colors } from "../styles/colors";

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
            <ChevronDown size={16} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.dropdown}>
            <Text style={styles.dropdownText}>{district}</Text>
            <ChevronDown size={16} color={colors.textSecondary} />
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
            placeholderTextColor={colors.textTertiary}
          />
        </View>

        {/* Group Name */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>모임 이름</Text>
          <TextInput
            style={styles.inputBox}
            placeholder="강한공모"
            placeholderTextColor={colors.placeholder}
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
            placeholderTextColor={colors.placeholder}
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
            placeholderTextColor={colors.placeholder}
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
            placeholderTextColor={colors.placeholder}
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


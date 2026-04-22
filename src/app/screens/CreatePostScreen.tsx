import { useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Image } from "react-native";
import { useNavigate, useParams } from "react-router";
import { ChevronRight } from "lucide-react";

export function CreatePostScreen() {
  const navigate = useNavigate();
  const { boardId } = useParams();
  const [category, setCategory] = useState("%C");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const handleSubmit = () => {
    // Handle post creation
    navigate(`/board/${boardId}`);
  };

  const handleCancel = () => {
    navigate(`/board/${boardId}`);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" }}
          style={styles.headerAvatar}
        />
        <Text style={styles.headerTitle}>새로운 게시글 만들기</Text>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {/* Category Selection */}
        <TouchableOpacity style={styles.categoryRow}>
          <Text style={styles.categoryLabel}>카테고리</Text>
          <View style={styles.categoryValue}>
            <Text style={styles.categoryText}>{category}</Text>
            <ChevronRight size={20} color="#999" />
          </View>
        </TouchableOpacity>

        {/* Title Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>게시글 제목</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="게시글 제목"
            placeholderTextColor="#CCC"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Content Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>게시글 내용</Text>
          <TextInput
            style={styles.contentInput}
            placeholder="게시글 내용"
            placeholderTextColor="#CCC"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Image Attachment */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>사진 첨부</Text>
          <View style={styles.imageSection}>
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" }}
              style={styles.attachedImage}
            />
            <TextInput
              style={styles.imageUrlInput}
              placeholder="https://m.blog.naver.com/pureljm108/1e020z02951"
              placeholderTextColor="#999"
              value={imageUrl}
              onChangeText={setImageUrl}
            />
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelButtonText}>취소</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>등록</Text>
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
  },
  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#ffffff",
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
  },
  categoryLabel: {
    fontSize: 14,
    color: "#666",
  },
  categoryValue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  inputSection: {
    marginTop: 16,
    marginHorizontal: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: "#999",
    marginBottom: 8,
  },
  titleInput: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: "#333",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  contentInput: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: "#333",
    height: 150,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  imageSection: {
    gap: 12,
  },
  attachedImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: "#E5E5E5",
  },
  imageUrlInput: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 12,
    color: "#333",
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

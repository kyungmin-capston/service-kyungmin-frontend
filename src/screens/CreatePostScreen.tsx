import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image } from "react-native";
import { useNavigate, useParams } from "react-router";
import { ChevronRight } from "lucide-react";
import { styles } from "../styles/screens/CreatePostScreen.styles";
import { colors } from "../styles/colors";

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
            <ChevronRight size={20} color={colors.textTertiary} />
          </View>
        </TouchableOpacity>

        {/* Title Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>게시글 제목</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="게시글 제목"
            placeholderTextColor={colors.placeholder}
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
            placeholderTextColor={colors.placeholder}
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
              placeholderTextColor={colors.textTertiary}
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


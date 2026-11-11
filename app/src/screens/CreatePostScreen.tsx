import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
} from "react-native";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";
import { CategorySelect, ImageUploader } from "@/components/common";
import { createPost, getCategoriesByCommunity } from "@/services";
import type { UploadedImage } from "@/types/storage";
import { getCurrentUserId } from "@/utils/authStorage";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

export function CreatePostScreen() {
  const navigate = useNavigate();
  const { boardId } = useParams();
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(
    [],
  );
  const [categoryId, setCategoryId] = useState(1);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [categoriesFetched, setCategoriesFetched] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);

  useEffect(() => {
    const cid = boardId ? Number(boardId) : 1;
    setCategoriesFetched(false);
    getCategoriesByCommunity(cid)
      .then((res) => {
        const rows = (res.data ?? []).map((c) => ({ id: c.id, name: c.name }));
        setCategories(rows);
        if (rows[0]) setCategoryId(rows[0].id);
      })
      .catch(() => {
        setCategories([]);
      })
      .finally(() => {
        setCategoriesFetched(true);
      });
  }, [boardId]);

  const selectedCategoryName =
    categories.find((c) => c.id === categoryId)?.name ?? `카테고리 #${categoryId}`;

  const handlePickCategory = (id: number) => {
    setCategoryId(id);
    setCategoryPickerOpen(false);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("제목과 내용을 입력해주세요.");
      return;
    }

    if (categoriesFetched && categories.length === 0) {
      toast.error("게시할 카테고리가 없습니다.");
      return;
    }

    try {
      const communityId = boardId ? Number(boardId) : 1;
      await createPost({
        categoryId: categories.length ? categoryId : 1,
        communityId,
        userId: getCurrentUserId(),
        title,
        content,
        images: uploadedImages.map((img) => img.objectKey),
      });
      toast.success("게시글이 등록되었습니다.");
      navigate(`/board/${boardId}`);
    } catch (error) {
      console.error("Failed to create post:", error);
      toast.error("게시글 작성에 실패했습니다.");
    }
  };

  const handleCancel = () => {
    navigate(`/board/${boardId}`);
  };

  return (
    <View style={classStyle("create-post-screen__container")}>
      {/* Header */}
      <View style={classStyle("create-post-screen-header")}>
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" }}
          style={classStyle("create-post-header-avatar")}
        />
        <Text style={classStyle("create-post-header-title")}>새로운 게시글 만들기</Text>
      </View>

      <ScrollView style={classStyle("create-post-screen__scroll-container")}>
        {/* Category Selection — 드롭다운 */}
        <View style={classStyle("create-post-screen__category-section")}>
          <Text style={classStyle("create-post-screen__category-section-label")}>카테고리</Text>
          <TouchableOpacity
            style={classStyle(
              "create-post-screen__category-select",
              (!categoriesFetched || categories.length === 0) && "create-post-screen__category-select-disabled",
            )}
            onPress={() => {
              if (!categoriesFetched) return;
              if (categories.length === 0) {
                toast.error("등록된 카테고리가 없습니다.");
                return;
              }
              setCategoryPickerOpen(true);
            }}
            activeOpacity={0.7}
          >
            <Text
              style={classStyle(
                "create-post-screen__category-select-text",
                (!categoriesFetched ||
                  (categoriesFetched && categories.length === 0)) && "create-post-screen__category-select-text-muted",
              )}
              numberOfLines={1}
            >
              {!categoriesFetched
                ? "카테고리를 불러오는 중..."
                : categories.length === 0
                  ? "등록된 카테고리가 없음"
                  : selectedCategoryName}
            </Text>
            <ChevronDown size={20} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>

        {/* Title Input */}
        <View style={classStyle("create-post-screen__input-section")}>
          <Text style={classStyle("create-post-screen__input-label")}>게시글 제목</Text>
          <TextInput
            style={classStyle("create-post-screen__title-input")}
            placeholder="게시글 제목"
            placeholderTextColor={colors.placeholder}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Content Input */}
        <View style={classStyle("create-post-screen__input-section")}>
          <Text style={classStyle("create-post-screen__input-label")}>게시글 내용</Text>
          <TextInput
            style={classStyle("create-post-screen__content-input")}
            placeholder="게시글 내용"
            placeholderTextColor={colors.placeholder}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Image Attachment */}
        <View style={classStyle("create-post-screen__input-section")}>
          <Text style={classStyle("create-post-screen__input-label")}>사진 첨부</Text>
          <ImageUploader value={uploadedImages} onChange={setUploadedImages} />
        </View>
      </ScrollView>

      <Modal
        visible={categoryPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCategoryPickerOpen(false)}
      >
        <View style={classStyle("create-post-screen__category-modal-root")}>
          <TouchableOpacity
            style={classStyle("absolute-fill")}
            activeOpacity={1}
            onPress={() => setCategoryPickerOpen(false)}
          />
          <View style={classStyle("create-post-screen__category-modal-sheet")}>
            <Text style={classStyle("create-post-screen__category-modal-title")}>카테고리 선택</Text>
            <ScrollView
              style={classStyle("create-post-screen__category-modal-list")}
              keyboardShouldPersistTaps="handled"
            >
              {categories.map((cat) => {
                const selected = cat.id === categoryId;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={classStyle(
                      "create-post-screen__category-option",
                      selected && "create-post-screen__category-option-selected",
                    )}
                    onPress={() => handlePickCategory(cat.id)}
                  >
                    <Text
                      style={classStyle(
                        "create-post-screen__category-option-text",
                        selected && "create-post-screen__category-option-text-selected",
                      )}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Action Buttons */}
      <View style={classStyle("create-post-screen__actions-container")}>
        <TouchableOpacity style={classStyle("create-post-screen__cancel-button")} onPress={handleCancel}>
          <Text style={classStyle("create-post-screen__cancel-button-text")}>취소</Text>
        </TouchableOpacity>
        <TouchableOpacity style={classStyle("create-post-screen__submit-button")} onPress={handleSubmit}>
          <Text style={classStyle("create-post-screen__submit-button-text")}>등록</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

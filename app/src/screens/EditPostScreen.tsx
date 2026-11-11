import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
} from "react-native";
import { useNavigate, useParams } from "react-router";
import { CategorySelect, ImageUploader } from "@/components/common";
import { getCategoriesByCommunity, getPost, updatePost } from "@/services";
import type { UploadedImage } from "@/types/storage";
import { getCurrentUserId } from "@/utils/authStorage";
import {
  getPostImageObjectKeys,
  toImageDisplayUrl,
} from "@/utils/imageUrl";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

export function EditPostScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const postId = Number(id);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [communityId, setCommunityId] = useState<number | null>(null);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(
    [],
  );
  const [categoryId, setCategoryId] = useState(1);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);

  const loadPost = useCallback(async () => {
    if (!postId || Number.isNaN(postId)) {
      alert("잘못된 게시글입니다.");
      navigate("/home");
      return;
    }

    try {
      setLoading(true);
      const res = await getPost(postId);
      const post = res.data;

      if (post.userId !== getCurrentUserId()) {
        alert("본인이 작성한 게시글만 수정할 수 있습니다.");
        navigate(`/post/${postId}`);
        return;
      }

      setCommunityId(post.communityId);
      setCategoryId(post.categoryId);
      setTitle(post.title);
      setContent(post.content);

      const objectKeys = getPostImageObjectKeys(post);
      setUploadedImages(
        objectKeys.map((key) => ({
          objectKey: key,
          previewUrl: toImageDisplayUrl(key) ?? "",
        })),
      );

      const catRes = await getCategoriesByCommunity(post.communityId);
      const rows = (catRes.data ?? []).map((c) => ({ id: c.id, name: c.name }));
      setCategories(rows);
    } catch (error) {
      console.error("Failed to load post:", error);
      alert("게시글을 불러오지 못했습니다.");
      navigate(`/post/${postId}`);
    } finally {
      setLoading(false);
    }
  }, [postId, navigate]);

  useEffect(() => {
    void loadPost();
  }, [loadPost]);

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      alert("제목과 내용을 입력해주세요.");
      return;
    }
    if (communityId == null) {
      alert("게시글 정보가 올바르지 않습니다.");
      return;
    }

    try {
      setSubmitting(true);
      await updatePost(postId, {
        categoryId: categories.length ? categoryId : 1,
        communityId,
        title: title.trim(),
        content: content.trim(),
        images: uploadedImages.map((img) => img.objectKey),
      });
      navigate(`/post/${postId}`);
    } catch (error) {
      console.error("Failed to update post:", error);
      alert("게시글 수정에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(`/post/${postId}`);
  };

  if (loading) {
    return (
      <View style={[
        classStyle(
          "create-post-screen__container",
        ),
        { justifyContent: "center", alignItems: "center" },
      ]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 12, color: colors.textSecondary }}>불러오는 중...</Text>
      </View>
    );
  }

  return (
    <View style={classStyle("create-post-screen__container")}>
      <View style={classStyle("create-post-screen-header")}>
        <Image
          source={{
            uri: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
          }}
          style={classStyle("create-post-header-avatar")}
        />
        <Text style={classStyle("create-post-header-title")}>게시글 수정</Text>
      </View>

      <ScrollView style={classStyle("create-post-screen__scroll-container")}>
        <CategorySelect
          categories={categories}
          value={categoryId}
          onChange={(id) => {
            if (id != null) setCategoryId(id);
          }}
          disabled={submitting}
        />

        <View style={classStyle("create-post-screen__input-section")}>
          <Text style={classStyle("create-post-screen__input-label")}>게시글 제목</Text>
          <TextInput
            style={classStyle("create-post-screen__title-input")}
            placeholder="게시글 제목"
            placeholderTextColor={colors.placeholder}
            value={title}
            onChangeText={setTitle}
            editable={!submitting}
          />
        </View>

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
            editable={!submitting}
          />
        </View>

        <View style={classStyle("create-post-screen__input-section")}>
          <Text style={classStyle("create-post-screen__input-label")}>사진 첨부</Text>
          <ImageUploader
            value={uploadedImages}
            onChange={setUploadedImages}
            disabled={submitting}
          />
        </View>
      </ScrollView>

      <View style={classStyle("create-post-screen__actions-container")}>
        <TouchableOpacity
          style={classStyle("create-post-screen__cancel-button")}
          onPress={handleCancel}
          disabled={submitting}
        >
          <Text style={classStyle("create-post-screen__cancel-button-text")}>취소</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[classStyle("create-post-screen__submit-button"), submitting && { opacity: 0.6 }]}
          onPress={() => void handleSubmit()}
          disabled={submitting}
        >
          <Text style={classStyle("create-post-screen__submit-button-text")}>
            {submitting ? "저장 중..." : "저장"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

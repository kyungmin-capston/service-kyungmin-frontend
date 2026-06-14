import { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { ImagePlus, X } from "lucide-react";
import { deleteImage, uploadImage } from "@/services";
import type { UploadedImage } from "@/types/storage";
import { toImageDisplayUrl } from "@/utils/imageUrl";
import { colors } from "@/styles";
import { styles } from "@/styles/components/ImageUploader.styles";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_COUNT = 10;
const ACCEPT = "image/jpeg,image/png,image/gif,image/webp";

interface ImageUploaderProps {
  value?: UploadedImage[];
  onChange: (value: UploadedImage[]) => void;
  disabled?: boolean;
  maxCount?: number;
}

function pickImageFiles(multiple: boolean): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ACCEPT;
    input.multiple = multiple;
    input.onchange = () => resolve(Array.from(input.files ?? []));
    input.click();
  });
}

export function ImageUploader({
  value = [],
  onChange,
  disabled = false,
  maxCount = MAX_IMAGE_COUNT,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [deletingKeys, setDeletingKeys] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const remaining = maxCount - value.length;
  const isDeleting = deletingKeys.size > 0;
  const isBusy = disabled || uploading || isDeleting;
  const canReplaceSingle = maxCount === 1 && value.length >= 1;
  const canPick = !isBusy && (remaining > 0 || canReplaceSingle);

  const handlePick = useCallback(async () => {
    if (!canPick) return;

    setError(null);
    const files = await pickImageFiles(!canReplaceSingle && remaining > 1);
    if (files.length === 0) return;

    const toUpload = files.slice(0, canReplaceSingle ? 1 : remaining);
    const invalidType = toUpload.find(
      (f) => !ACCEPT.split(",").includes(f.type),
    );
    if (invalidType) {
      setError("jpeg, png, gif, webp 형식만 업로드할 수 있습니다.");
      return;
    }
    const tooLarge = toUpload.find((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (tooLarge) {
      setError("파일 크기는 10MB 이하여야 합니다.");
      return;
    }

    setUploading(true);
    try {
      const uploaded: UploadedImage[] = [];
      for (const file of toUpload) {
        const { data } = await uploadImage(file, file.name);
        uploaded.push({
          objectKey: data.objectKey,
          previewUrl: toImageDisplayUrl(data.objectKey) ?? data.presignedUrl,
        });
      }
      onChange(canReplaceSingle ? uploaded : [...value, ...uploaded]);
    } catch {
      setError("이미지 업로드에 실패했습니다. MinIO와 API 서버를 확인해주세요.");
    } finally {
      setUploading(false);
    }
  }, [canPick, canReplaceSingle, remaining, value, onChange]);

  const handleRemove = useCallback(
    async (objectKey: string) => {
      if (isBusy) return;

      setError(null);
      setDeletingKeys((prev) => new Set(prev).add(objectKey));
      try {
        await deleteImage(objectKey);
        onChange(value.filter((item) => item.objectKey !== objectKey));
      } catch {
        setError("이미지 삭제에 실패했습니다.");
      } finally {
        setDeletingKeys((prev) => {
          const next = new Set(prev);
          next.delete(objectKey);
          return next;
        });
      }
    },
    [isBusy, value, onChange],
  );

  return (
    <View style={styles.container}>
      {value.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.previewList}
        >
          {value.map((item) => {
            const isItemDeleting = deletingKeys.has(item.objectKey);
            return (
              <View key={item.objectKey} style={styles.previewItem}>
                <Image source={{ uri: item.previewUrl }} style={styles.previewImage} />
                {isItemDeleting ? (
                  <View style={styles.removeIconButton}>
                    <ActivityIndicator size="small" color={colors.white} />
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.removeIconButton}
                    onPress={() => void handleRemove(item.objectKey)}
                    disabled={isBusy}
                  >
                    <X size={14} color={colors.white} />
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </ScrollView>
      ) : (
        <View style={styles.previewPlaceholder}>
          <ImagePlus size={28} color={colors.textTertiary} />
        </View>
      )}

      <View style={styles.meta}>
        <Text style={styles.statusText}>
          {value.length}/{maxCount}장
        </Text>
        {(uploading || isDeleting) && (
          <View style={styles.uploadingRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.statusText}>
              {uploading ? "업로드 중..." : "삭제 중..."}
            </Text>
          </View>
        )}
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>

      <TouchableOpacity
        style={[styles.pickButton, !canPick && styles.disabled]}
        onPress={handlePick}
        disabled={!canPick}
      >
        <Text style={styles.pickButtonText}>
          {value.length === 0
            ? "사진 선택"
            : canReplaceSingle
              ? "사진 변경"
              : `사진 추가 (${remaining}장 가능)`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  PanResponder,
  Modal,
} from "react-native";
import { ImagePlus, X } from "lucide-react";
import { deleteImage, uploadImage } from "@/services";
import type { UploadedImage } from "@/types/storage";
import { toImageDisplayUrl } from "@/utils/imageUrl";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_COUNT = 10;
const ACCEPT = "image/jpeg,image/png,image/gif,image/webp";

interface ImageUploaderProps {
  value?: UploadedImage[];
  onChange: (value: UploadedImage[]) => void;
  disabled?: boolean;
  maxCount?: number;
}

type CropSelection = {
  x: number;
  y: number;
  size: number;
};

type PendingCrop = {
  file: File;
  previewUrl: string;
};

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

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function loadImageFromUrl(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    // react-native 의 Image 컴포넌트와 이름이 겹치므로 브라우저 Image 를 명시적으로 사용
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image"));
    image.src = src;
  });
}

async function cropImageToSquare(file: File, selection: CropSelection): Promise<File> {
  const previewUrl = URL.createObjectURL(file);
  const img = await loadImageFromUrl(previewUrl);
  const canvas = document.createElement("canvas");
  const size = 1024;
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (!ctx) return file;

  const cropSizePx = Math.max(1, Math.round((selection.size / 260) * Math.min(img.width, img.height)));
  const cropX = Math.min(img.width - cropSizePx, Math.max(0, Math.round((selection.x / 260) * img.width)));
  const cropY = Math.min(img.height - cropSizePx, Math.max(0, Math.round((selection.y / 260) * img.height)));

  ctx.fillStyle = "#f3f4f6";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, cropX, cropY, cropSizePx, cropSizePx, 0, 0, size, size);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, file.type || "image/jpeg", 0.92);
  });

  URL.revokeObjectURL(previewUrl);

  if (!blob) return file;

  return new File([blob], file.name || "pet-image.jpg", {
    type: file.type || "image/jpeg",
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
  const [pendingCrop, setPendingCrop] = useState<PendingCrop | null>(null);
  const [cropSelection, setCropSelection] = useState<CropSelection>({ x: 0, y: 0, size: 0 });
  const cropStartRef = useRef<{ x: number; y: number } | null>(null);

  const remaining = maxCount - value.length;
  const isDeleting = deletingKeys.size > 0;
  const isBusy = disabled || uploading || isDeleting;
  const canReplaceSingle = maxCount === 1 && value.length >= 1;
  const canPick = !isBusy && (remaining > 0 || canReplaceSingle);

  const closeCropModal = useCallback(() => {
    setPendingCrop((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setCropSelection({ x: 0, y: 0, size: 0 });
    cropStartRef.current = null;
  }, []);

  const handleCropConfirm = useCallback(async () => {
    if (!pendingCrop) return;

    setUploading(true);
    setError(null);
    try {
      const croppedFile = await cropImageToSquare(pendingCrop.file, cropSelection);
      const { data } = await uploadImage(croppedFile, croppedFile.name);
      const uploaded: UploadedImage = {
        objectKey: data.objectKey,
        previewUrl: toImageDisplayUrl(data.objectKey) ?? data.presignedUrl,
      };
      onChange(canReplaceSingle ? [uploaded] : [...value, uploaded]);
      closeCropModal();
    } catch {
      setError("이미지 업로드에 실패했습니다. MinIO와 API 서버를 확인해주세요.");
    } finally {
      setUploading(false);
    }
  }, [canReplaceSingle, closeCropModal, cropSelection, onChange, pendingCrop, value]);

  const handlePick = useCallback(async () => {
    if (!canPick) return;

    setError(null);
    const files = await pickImageFiles(!canReplaceSingle && remaining > 1);
    if (files.length === 0) return;

    const toUpload = files.slice(0, canReplaceSingle ? 1 : remaining);
    const invalidType = toUpload.find((f) => !ACCEPT.split(",").includes(f.type));
    if (invalidType) {
      setError("jpeg, png, gif, webp 형식만 업로드할 수 있습니다.");
      return;
    }
    const tooLarge = toUpload.find((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (tooLarge) {
      setError("파일 크기는 10MB 이하여야 합니다.");
      return;
    }

    const selectedFile = toUpload[0];
    if (!selectedFile) return;

    setPendingCrop({
      file: selectedFile,
      previewUrl: URL.createObjectURL(selectedFile),
    });
    setCropSelection({ x: 0, y: 0, size: 0 });
    cropStartRef.current = null;
  }, [canPick, canReplaceSingle, remaining]);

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

  const cropPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        setCropSelection((prev) => ({
          x: clamp(prev.x + gestureState.dx * 0.35, 0, 140),
          y: clamp(prev.y + gestureState.dy * 0.35, 0, 140),
          size: prev.size,
        }));
      },
    }),
  ).current;

  const cropModalPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => {
        const x = clamp(event.nativeEvent.locationX ?? 0, 0, 260);
        const y = clamp(event.nativeEvent.locationY ?? 0, 0, 260);
        cropStartRef.current = { x, y };
        setCropSelection({ x, y, size: 0 });
      },
      onPanResponderMove: (event) => {
        const start = cropStartRef.current;
        if (!start) return;

        const x = clamp(event.nativeEvent.locationX ?? start.x, 0, 260);
        const y = clamp(event.nativeEvent.locationY ?? start.y, 0, 260);
        const minX = Math.min(start.x, x);
        const minY = Math.min(start.y, y);
        const maxSize = Math.min(260 - minX, 260 - minY);
        const size = clamp(Math.max(Math.abs(x - start.x), Math.abs(y - start.y)), 0, maxSize);

        setCropSelection({ x: minX, y: minY, size });
      },
      onPanResponderRelease: () => {
        cropStartRef.current = null;
      },
    }),
  ).current;

  return (
    <View style={classStyle("image-uploader__container")}>
      <TouchableOpacity
        style={classStyle("image-uploader__crop-area")}
        onPress={handlePick}
        disabled={!canPick || isBusy}
        activeOpacity={0.9}
        {...cropPanResponder.panHandlers}
      >
        {value.length > 0 ? (
          <Image
            source={{ uri: value[0].previewUrl }}
            style={classStyle("image-uploader__crop-image")}
            resizeMode="cover"
          />
        ) : (
          <View style={classStyle("image-uploader__preview-placeholder")}>
            <ImagePlus size={28} color={colors.textTertiary} />
          </View>
        )}

        {value.length > 0 && !deletingKeys.has(value[0].objectKey) ? (
          <TouchableOpacity
            style={classStyle("image-uploader__remove-icon-button")}
            onPress={(event) => {
              event.stopPropagation();
              void handleRemove(value[0].objectKey);
            }}
            disabled={isBusy}
          >
            <X size={14} color={colors.white} />
          </TouchableOpacity>
        ) : null}
      </TouchableOpacity>

      <View style={classStyle("image-uploader__meta")}>
        <Text style={classStyle("image-uploader__status-text")}>
          {value.length}/{maxCount}장
        </Text>
        {(uploading || isDeleting) && (
          <View style={classStyle("image-uploader__uploading-row")}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={classStyle("image-uploader__status-text")}>
              {uploading ? "업로드 중..." : "삭제 중..."}
            </Text>
          </View>
        )}
        {error && <Text style={classStyle("image-uploader__error-text")}>{error}</Text>}
      </View>

      <Modal visible={Boolean(pendingCrop)} transparent animationType="fade" onRequestClose={closeCropModal}>
        <View style={classStyle("image-uploader__crop-modal-overlay")}>
          <View style={classStyle("image-uploader__crop-modal-card")}>
            <Text style={classStyle("image-uploader__crop-modal-title")}>사진 자르기</Text>
            <Text style={classStyle("image-uploader__crop-modal-hint")}>영역을 드래그해서 원하는 위치를 맞춰주세요</Text>

            <View style={classStyle("image-uploader__crop-modal-frame")} {...cropModalPanResponder.panHandlers}>
              {pendingCrop ? (
                <Image
                  source={{ uri: pendingCrop.previewUrl }}
                  style={classStyle("image-uploader__crop-modal-image")}
                  resizeMode="cover"
                />
              ) : null}
              {cropSelection.size > 0 && (
                <View
                  style={[
                    classStyle("image-uploader__crop-selection"),
                    {
                      left: cropSelection.x,
                      top: cropSelection.y,
                      width: cropSelection.size,
                      height: cropSelection.size,
                    },
                  ]}
                  pointerEvents="none"
                />
              )}
            </View>

            <View style={classStyle("image-uploader__crop-modal-actions")}>
              <TouchableOpacity style={classStyle("image-uploader__crop-cancel-button")} onPress={closeCropModal}>
                <Text style={classStyle("image-uploader__crop-cancel-text")}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={classStyle("image-uploader__crop-confirm-button")}
                onPress={() => void handleCropConfirm()}
                disabled={uploading || cropSelection.size === 0}
              >
                <Text style={classStyle("image-uploader__crop-confirm-text")}>{uploading ? "업로드 중..." : "완료"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

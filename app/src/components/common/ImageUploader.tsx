import { useCallback, useEffect, useRef, useState } from "react";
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
import { CroppedImage } from "./CroppedImage";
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
  cropAspectRatio?: number;
}

type CropSelection = {
  x: number;
  y: number;
  width: number;
  height: number;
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
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}

async function cropImage(
  file: File,
  selection: CropSelection,
  aspectRatio: number,
  frameWidth: number,
  frameHeight: number,
): Promise<{ file: File; cropRect: NonNullable<UploadedImage["cropRect"]> }> {
  const previewUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromUrl(previewUrl);
    const scale = Math.max(frameWidth / img.width, frameHeight / img.height);
    const imageOffsetX = (frameWidth - img.width * scale) / 2;
    const imageOffsetY = (frameHeight - img.height * scale) / 2;
    const cropX = clamp((selection.x - imageOffsetX) / scale, 0, img.width);
    const cropY = clamp((selection.y - imageOffsetY) / scale, 0, img.height);
    const cropWidth = Math.min(selection.width / scale, img.width - cropX);
    const cropHeight = Math.min(selection.height / scale, img.height - cropY);
    const outputWidth = 1024;
    const outputHeight = Math.round(outputWidth / aspectRatio);
    const canvas = document.createElement("canvas");
    canvas.width = outputWidth;
    canvas.height = outputHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to create image crop canvas");

    ctx.drawImage(img, cropX, cropY, cropWidth, cropHeight, 0, 0, outputWidth, outputHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, file.type || "image/jpeg", 0.92);
    });
    if (!blob) throw new Error("Unable to encode cropped image");

    return {
      file: new File([blob], file.name || "image.jpg", {
        type: file.type || "image/jpeg",
      }),
      cropRect: {
        x: cropX / img.width,
        y: cropY / img.height,
        width: cropWidth / img.width,
        height: cropHeight / img.height,
        aspectRatio,
      },
    };
  } finally {
    URL.revokeObjectURL(previewUrl);
  }
}

export function ImageUploader({
  value = [],
  onChange,
  disabled = false,
  maxCount = MAX_IMAGE_COUNT,
  cropAspectRatio,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [deletingKeys, setDeletingKeys] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [pendingCrop, setPendingCrop] = useState<PendingCrop | null>(null);
  const [cropSelection, setCropSelection] = useState<CropSelection>({ x: 0, y: 0, width: 0, height: 0 });
  const [thumbnailPreviewUrls, setThumbnailPreviewUrls] = useState<Record<string, string>>({});
  const cropStartRef = useRef<{ x: number; y: number } | null>(null);
  const localThumbnailUrls = useRef(new Set<string>());

  const cropFrameWidth = 260;
  const cropFrameHeight = cropAspectRatio ? cropFrameWidth / cropAspectRatio : cropFrameWidth;
  const remaining = maxCount - value.length;
  const isDeleting = deletingKeys.size > 0;
  const isBusy = disabled || uploading || isDeleting;
  const canReplaceSingle = maxCount === 1 && value.length >= 1;
  const canPick = !isBusy && (remaining > 0 || canReplaceSingle);

  useEffect(
    () => () => {
      localThumbnailUrls.current.forEach((url) => URL.revokeObjectURL(url));
      localThumbnailUrls.current.clear();
    },
    [],
  );

  const closeCropModal = useCallback(() => {
    setPendingCrop((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setCropSelection({ x: 0, y: 0, width: 0, height: 0 });
    cropStartRef.current = null;
  }, []);

  const handleCropConfirm = useCallback(async () => {
    if (!pendingCrop || !cropAspectRatio) return;

    setUploading(true);
    setError(null);
    try {
      const { file: croppedFile, cropRect } = await cropImage(
        pendingCrop.file,
        cropSelection,
        cropAspectRatio,
        cropFrameWidth,
        cropFrameHeight,
      );
      const { data } = await uploadImage(pendingCrop.file, pendingCrop.file.name);
      const uploaded: UploadedImage = {
        objectKey: data.objectKey,
        previewUrl: toImageDisplayUrl(data.objectKey) ?? data.presignedUrl,
        cropRect,
      };
      const thumbnailUrl = URL.createObjectURL(croppedFile);
      localThumbnailUrls.current.add(thumbnailUrl);
      if (canReplaceSingle) {
        Object.values(thumbnailPreviewUrls).forEach((url) => {
          URL.revokeObjectURL(url);
          localThumbnailUrls.current.delete(url);
        });
        setThumbnailPreviewUrls({ [uploaded.objectKey]: thumbnailUrl });
      } else {
        setThumbnailPreviewUrls((prev) => ({ ...prev, [uploaded.objectKey]: thumbnailUrl }));
      }
      onChange(canReplaceSingle ? [uploaded] : [...value, uploaded]);
      closeCropModal();
    } catch {
      setError("이미지 업로드에 실패했습니다. MinIO와 API 서버를 확인해주세요.");
    } finally {
      setUploading(false);
    }
  }, [
    canReplaceSingle,
    closeCropModal,
    cropAspectRatio,
    cropFrameHeight,
    cropSelection,
    onChange,
    pendingCrop,
    thumbnailPreviewUrls,
    value,
  ]);

  const uploadOriginal = useCallback(async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const { data } = await uploadImage(file, file.name);
      const uploaded: UploadedImage = {
        objectKey: data.objectKey,
        previewUrl: toImageDisplayUrl(data.objectKey) ?? data.presignedUrl,
      };
      if (canReplaceSingle) {
        Object.values(thumbnailPreviewUrls).forEach((url) => {
          URL.revokeObjectURL(url);
          localThumbnailUrls.current.delete(url);
        });
        setThumbnailPreviewUrls({});
      }
      onChange(canReplaceSingle ? [uploaded] : [...value, uploaded]);
    } catch {
      setError("이미지 업로드에 실패했습니다. MinIO와 API 서버를 확인해주세요.");
    } finally {
      setUploading(false);
    }
  }, [canReplaceSingle, onChange, thumbnailPreviewUrls, value]);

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

    if (!cropAspectRatio) {
      void uploadOriginal(selectedFile);
      return;
    }

    setPendingCrop({
      file: selectedFile,
      previewUrl: URL.createObjectURL(selectedFile),
    });
    setCropSelection({ x: 0, y: 0, width: 0, height: 0 });
    cropStartRef.current = null;
  }, [canPick, canReplaceSingle, cropAspectRatio, remaining, uploadOriginal]);

  const handleRemove = useCallback(
    async (objectKey: string) => {
      if (isBusy) return;

      setError(null);
      setDeletingKeys((prev) => new Set(prev).add(objectKey));
      try {
        await deleteImage(objectKey);
        const thumbnailUrl = thumbnailPreviewUrls[objectKey];
        if (thumbnailUrl) {
          URL.revokeObjectURL(thumbnailUrl);
          localThumbnailUrls.current.delete(thumbnailUrl);
          setThumbnailPreviewUrls((prev) => {
            const next = { ...prev };
            delete next[objectKey];
            return next;
          });
        }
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
    [isBusy, onChange, thumbnailPreviewUrls, value],
  );

  const cropModalPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => {
        const x = clamp(event.nativeEvent.locationX ?? 0, 0, cropFrameWidth);
        const y = clamp(event.nativeEvent.locationY ?? 0, 0, cropFrameHeight);
        cropStartRef.current = { x, y };
        setCropSelection({ x, y, width: 0, height: 0 });
      },
      onPanResponderMove: (event) => {
        const start = cropStartRef.current;
        if (!start) return;

        const x = clamp(event.nativeEvent.locationX ?? start.x, 0, cropFrameWidth);
        const y = clamp(event.nativeEvent.locationY ?? start.y, 0, cropFrameHeight);
        const minX = Math.min(start.x, x);
        const minY = Math.min(start.y, y);
        const maxWidth = Math.min(cropFrameWidth - minX, (cropFrameHeight - minY) * (cropAspectRatio ?? 1));
        const width = Math.min(
          Math.max(Math.abs(x - start.x), Math.abs(y - start.y) * (cropAspectRatio ?? 1)),
          maxWidth,
        );
        const height = width / (cropAspectRatio ?? 1);

        setCropSelection({ x: minX, y: minY, width, height });
      },
      onPanResponderRelease: () => {
        cropStartRef.current = null;
      },
    }),
  ).current;

  return (
    <View style={classStyle("image-uploader__container")}>
      <TouchableOpacity
        style={[
          classStyle("image-uploader__crop-area"),
          cropAspectRatio ? { height: 140 / cropAspectRatio } : undefined,
        ]}
        onPress={handlePick}
        disabled={!canPick || isBusy}
        activeOpacity={0.9}
      >
        {value.length > 0 ? (
          thumbnailPreviewUrls[value[0].objectKey] ? (
            <Image
              source={{ uri: thumbnailPreviewUrls[value[0].objectKey] }}
              style={classStyle("image-uploader__crop-image")}
              resizeMode="cover"
            />
          ) : (
            <CroppedImage
              src={value[0].previewUrl}
              alt="업로드한 이미지"
              className="image-uploader__crop-image"
              crop={value[0].cropRect}
            />
          )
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

            <View
              style={[
                classStyle("image-uploader__crop-modal-frame"),
                { width: cropFrameWidth, height: cropFrameHeight },
              ]}
              {...cropModalPanResponder.panHandlers}
            >
              {pendingCrop ? (
                <Image
                  source={{ uri: pendingCrop.previewUrl }}
                  style={classStyle("image-uploader__crop-modal-image")}
                  resizeMode="cover"
                />
              ) : null}
              {cropSelection.width > 0 && (
                <View
                  style={[
                    classStyle("image-uploader__crop-selection"),
                    {
                      left: cropSelection.x,
                      top: cropSelection.y,
                      width: cropSelection.width,
                      height: cropSelection.height,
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
                disabled={uploading || cropSelection.width === 0}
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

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
import type { TouchEvent as ReactTouchEvent, WheelEvent as ReactWheelEvent } from "react";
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
  cropToFile?: boolean;
  allowRemove?: boolean;
}

type CropOffset = {
  x: number;
  y: number;
};

type CropImageSize = {
  width: number;
  height: number;
};

type PendingCrop = {
  file: File;
  previewUrl: string;
};

type PinchStart = {
  distance: number;
  zoom: number;
};

const MIN_CROP_ZOOM = 1;
const MAX_CROP_ZOOM = 3;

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

async function cropImage(
  file: File,
  zoom: number,
  offset: CropOffset,
  aspectRatio: number,
  frameWidth: number,
  frameHeight: number,
): Promise<{ file: File; cropRect: NonNullable<UploadedImage["cropRect"]> }> {
  const previewUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromUrl(previewUrl);
    const scale = Math.max(frameWidth / img.width, frameHeight / img.height) * zoom;
    const cropWidth = Math.min(frameWidth / scale, img.width);
    const cropHeight = Math.min(frameHeight / scale, img.height);
    const imageOffsetX = (frameWidth - img.width * scale) / 2 + offset.x;
    const imageOffsetY = (frameHeight - img.height * scale) / 2 + offset.y;
    const cropX = clamp(-imageOffsetX / scale, 0, img.width - cropWidth);
    const cropY = clamp(-imageOffsetY / scale, 0, img.height - cropHeight);
    const outputWidth = 1024;
    const outputHeight = Math.round(outputWidth / aspectRatio);
    const canvas = document.createElement("canvas");
    canvas.width = outputWidth;
    canvas.height = outputHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to create image crop canvas");

    ctx.drawImage(img, cropX, cropY, cropWidth, cropHeight, 0, 0, outputWidth, outputHeight);

    const outputType = ["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ? file.type
      : "image/png";
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, outputType, 0.92);
    });
    if (!blob) throw new Error("Unable to encode cropped image");

    const extension = blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1] || "png";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return {
      file: new File([blob], `${baseName}.${extension}`, { type: blob.type }),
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
  cropToFile = false,
  allowRemove = true,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [deletingKeys, setDeletingKeys] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [pendingCrop, setPendingCrop] = useState<PendingCrop | null>(null);
  const [cropZoom, setCropZoom] = useState(MIN_CROP_ZOOM);
  const [cropOffset, setCropOffset] = useState<CropOffset>({ x: 0, y: 0 });
  const [cropImageSize, setCropImageSize] = useState<CropImageSize | null>(null);
  const [thumbnailPreviewUrls, setThumbnailPreviewUrls] = useState<Record<string, string>>({});
  const cropStartRef = useRef<CropOffset | null>(null);
  const cropTransformRef = useRef({ zoom: MIN_CROP_ZOOM, offset: { x: 0, y: 0 }, imageSize: null as CropImageSize | null });
  const pinchStartRef = useRef<PinchStart | null>(null);
  const localThumbnailUrls = useRef(new Set<string>());

  const cropFrameWidth = 260;
  const cropFrameHeight = cropAspectRatio ? cropFrameWidth / cropAspectRatio : cropFrameWidth;
  cropTransformRef.current = { zoom: cropZoom, offset: cropOffset, imageSize: cropImageSize };
  const cropImageScale = cropImageSize
    ? Math.max(cropFrameWidth / cropImageSize.width, cropFrameHeight / cropImageSize.height) * cropZoom
    : 0;
  const cropImageWidth = cropImageSize ? cropImageSize.width * cropImageScale : 0;
  const cropImageHeight = cropImageSize ? cropImageSize.height * cropImageScale : 0;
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
    setCropZoom(MIN_CROP_ZOOM);
    setCropOffset({ x: 0, y: 0 });
    setCropImageSize(null);
    cropStartRef.current = null;
    pinchStartRef.current = null;
  }, []);

  const handleCropConfirm = useCallback(async () => {
    if (!pendingCrop || !cropAspectRatio) return;

    setUploading(true);
    setError(null);
    try {
      const { file: croppedFile, cropRect } = await cropImage(
        pendingCrop.file,
        cropZoom,
        cropOffset,
        cropAspectRatio,
        cropFrameWidth,
        cropFrameHeight,
      );
      const uploadFile = cropToFile ? croppedFile : pendingCrop.file;
      const { data } = await uploadImage(uploadFile, uploadFile.name);
      const uploaded: UploadedImage = {
        objectKey: data.objectKey,
        previewUrl: toImageDisplayUrl(data.objectKey) ?? data.presignedUrl,
        cropRect: cropToFile ? undefined : cropRect,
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
    cropOffset,
    cropToFile,
    cropZoom,
    onChange,
    pendingCrop,
    thumbnailPreviewUrls,
    value,
  ]);

  const uploadOriginals = useCallback(async (files: File[]) => {
    setUploading(true);
    setError(null);
    const uploadedList: UploadedImage[] = [];
    let failed = false;
    // 순서를 유지하고 서버 부하를 줄이기 위해 한 장씩 올린다. 실패한 장은 건너뛰고 성공한 장만 반영한다.
    for (const file of files) {
      try {
        const { data } = await uploadImage(file, file.name);
        uploadedList.push({
          objectKey: data.objectKey,
          previewUrl: toImageDisplayUrl(data.objectKey) ?? data.presignedUrl,
        });
      } catch {
        failed = true;
      }
    }
    if (uploadedList.length > 0) {
      if (canReplaceSingle) {
        Object.values(thumbnailPreviewUrls).forEach((url) => {
          URL.revokeObjectURL(url);
          localThumbnailUrls.current.delete(url);
        });
        setThumbnailPreviewUrls({});
      }
      onChange(canReplaceSingle ? uploadedList.slice(0, 1) : [...value, ...uploadedList]);
    }
    if (failed) {
      setError("일부 이미지 업로드에 실패했습니다. 잠시 후 다시 시도해주세요.");
    }
    setUploading(false);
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
      void uploadOriginals(toUpload);
      return;
    }

    const previewUrl = URL.createObjectURL(selectedFile);
    try {
      const image = await loadImageFromUrl(previewUrl);
      setCropZoom(MIN_CROP_ZOOM);
      setCropOffset({ x: 0, y: 0 });
      setCropImageSize({ width: image.naturalWidth, height: image.naturalHeight });
      cropStartRef.current = null;
      pinchStartRef.current = null;
      setPendingCrop({ file: selectedFile, previewUrl });
    } catch {
      URL.revokeObjectURL(previewUrl);
      setError("이미지를 불러오지 못했습니다.");
    }
  }, [canPick, canReplaceSingle, cropAspectRatio, remaining, uploadOriginals]);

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
      onPanResponderGrant: () => {
        const { offset } = cropTransformRef.current;
        cropStartRef.current = { ...offset };
      },
      onPanResponderMove: (_event, gestureState) => {
        const start = cropStartRef.current;
        const { zoom, imageSize } = cropTransformRef.current;
        if (!start || !imageSize) return;

        const scale = Math.max(cropFrameWidth / imageSize.width, cropFrameHeight / imageSize.height) * zoom;
        const maxOffsetX = Math.max(0, (imageSize.width * scale - cropFrameWidth) / 2);
        const maxOffsetY = Math.max(0, (imageSize.height * scale - cropFrameHeight) / 2);
        setCropOffset({
          x: clamp(start.x + gestureState.dx, -maxOffsetX, maxOffsetX),
          y: clamp(start.y + gestureState.dy, -maxOffsetY, maxOffsetY),
        });
      },
      onPanResponderRelease: () => {
        cropStartRef.current = null;
      },
    }),
  ).current;

  const updateCropZoom = useCallback((nextZoom: number) => {
    const zoom = clamp(nextZoom, MIN_CROP_ZOOM, MAX_CROP_ZOOM);
    setCropZoom(zoom);
    if (!cropImageSize) return;

    const scale = Math.max(cropFrameWidth / cropImageSize.width, cropFrameHeight / cropImageSize.height) * zoom;
    const maxOffsetX = Math.max(0, (cropImageSize.width * scale - cropFrameWidth) / 2);
    const maxOffsetY = Math.max(0, (cropImageSize.height * scale - cropFrameHeight) / 2);
    setCropOffset((current) => ({
      x: clamp(current.x, -maxOffsetX, maxOffsetX),
      y: clamp(current.y, -maxOffsetY, maxOffsetY),
    }));
  }, [cropFrameHeight, cropImageSize]);

  const handleCropWheel = useCallback((event: ReactWheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    updateCropZoom(cropZoom - event.deltaY * 0.002);
  }, [cropZoom, updateCropZoom]);

  const handleCropTouchStart = useCallback((event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 2) return;
    event.preventDefault();
    const [first, second] = [event.touches[0], event.touches[1]];
    if (!first || !second) return;
    pinchStartRef.current = {
      distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
      zoom: cropZoom,
    };
  }, [cropZoom]);

  const handleCropTouchMove = useCallback((event: ReactTouchEvent<HTMLDivElement>) => {
    const pinchStart = pinchStartRef.current;
    if (!pinchStart || event.touches.length !== 2) return;
    event.preventDefault();
    const [first, second] = [event.touches[0], event.touches[1]];
    if (!first || !second || pinchStart.distance === 0) return;
    const distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
    updateCropZoom(pinchStart.zoom * (distance / pinchStart.distance));
  }, [updateCropZoom]);

  const handleCropTouchEnd = useCallback((event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length < 2) pinchStartRef.current = null;
  }, []);

  const renderPreviewImage = (item: UploadedImage) =>
    thumbnailPreviewUrls[item.objectKey] ? (
      <Image
        source={{ uri: thumbnailPreviewUrls[item.objectKey] }}
        style={classStyle("image-uploader__crop-image")}
        resizeMode="cover"
      />
    ) : (
      <CroppedImage
        src={item.previewUrl}
        alt="업로드한 이미지"
        className="image-uploader__crop-image"
        crop={item.cropRect}
      />
    );

  const renderRemoveButton = (item: UploadedImage) =>
    allowRemove && !deletingKeys.has(item.objectKey) ? (
      <TouchableOpacity
        style={classStyle("image-uploader__remove-icon-button")}
        onPress={(event) => {
          event.stopPropagation();
          void handleRemove(item.objectKey);
        }}
        disabled={isBusy}
      >
        <X size={14} color={colors.white} />
      </TouchableOpacity>
    ) : null;

  const isMultiple = maxCount > 1;

  return (
    <View style={classStyle("image-uploader__container")}>
      {isMultiple ? (
        // 여러 장: 올린 사진을 모두 썸네일로 보여주고, 남은 자리가 있으면 추가 칸을 둔다
        <View style={classStyle("image-uploader__preview-list")}>
          {value.map((item) => (
            <View key={item.objectKey} style={classStyle("image-uploader__preview-item")}>
              {renderPreviewImage(item)}
              {renderRemoveButton(item)}
            </View>
          ))}
          {remaining > 0 && (
            <TouchableOpacity
              style={classStyle("image-uploader__preview-item", !canPick && "image-uploader__disabled")}
              onPress={handlePick}
              disabled={!canPick}
              activeOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel="사진 추가"
            >
              <View style={classStyle("image-uploader__preview-placeholder")}>
                <ImagePlus size={24} color={colors.textTertiary} />
              </View>
            </TouchableOpacity>
          )}
        </View>
      ) : (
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
            renderPreviewImage(value[0])
          ) : (
            <View style={classStyle("image-uploader__preview-placeholder")}>
              <ImagePlus size={28} color={colors.textTertiary} />
            </View>
          )}
          {value.length > 0 ? renderRemoveButton(value[0]) : null}
        </TouchableOpacity>
      )}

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
            <Text style={classStyle("image-uploader__crop-modal-hint")}>
              이미지를 드래그해 위치를 맞추고 두 손가락으로 확대·축소하세요
            </Text>

            <div
              className="image-uploader__crop-interaction"
              onWheel={handleCropWheel}
              onTouchStart={handleCropTouchStart}
              onTouchMove={handleCropTouchMove}
              onTouchEnd={handleCropTouchEnd}
              onTouchCancel={handleCropTouchEnd}
            >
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
                    style={[
                      classStyle("image-uploader__crop-modal-image"),
                      {
                        width: cropImageWidth,
                        height: cropImageHeight,
                        left: (cropFrameWidth - cropImageWidth) / 2 + cropOffset.x,
                        top: (cropFrameHeight - cropImageHeight) / 2 + cropOffset.y,
                      },
                    ]}
                  />
                ) : null}
              </View>
            </div>

            <View style={classStyle("image-uploader__crop-modal-actions")}>
              <TouchableOpacity style={classStyle("image-uploader__crop-cancel-button")} onPress={closeCropModal}>
                <Text style={classStyle("image-uploader__crop-cancel-text")}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={classStyle("image-uploader__crop-confirm-button")}
                onPress={() => void handleCropConfirm()}
                disabled={uploading || !cropImageSize}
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

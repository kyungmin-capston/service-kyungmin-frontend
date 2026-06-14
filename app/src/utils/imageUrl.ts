import constants from "@/constants";

/**
 * API image 필드(objectKey 또는 URL)를 화면에서 쓸 수 있는 주소로 변환합니다.
 * - http(s): 그대로 사용
 * - objectKey: GET /api/images/view 프록시 (Vite dev에서는 /api 프록시 경유)
 */
export function toImageDisplayUrl(
  stored: string | null | undefined,
): string | null {
  if (!stored?.trim()) return null;

  const trimmed = stored.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/api/images/view")) {
    const base = constants.URLS.AGW;
    return base ? `${base}${trimmed}` : trimmed;
  }

  const path = `/api/images/view?objectKey=${encodeURIComponent(trimmed)}`;
  const base = constants.URLS.AGW;
  return base ? `${base}${path}` : path;
}

/** 게시글 응답에서 표시용 이미지 URL 목록 추출 */
export function getPostImageUrls(post: {
  image?: string | null;
  images?: string[] | null;
}): string[] {
  if (post.images?.length) {
    return post.images
      .map((url) => toImageDisplayUrl(url))
      .filter((url): url is string => Boolean(url));
  }
  if (!post.image?.trim()) return [];

  const trimmed = post.image.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((key) => toImageDisplayUrl(key))
          .filter((url): url is string => Boolean(url));
      }
    } catch {
      /* 단일 키로 처리 */
    }
  }

  const single = toImageDisplayUrl(trimmed);
  return single ? [single] : [];
}

/** 조회 URL·objectKey·JSON 배열에서 MinIO objectKey 추출 (수정 화면용) */
export function objectKeyFromImageValue(
  value: string | null | undefined,
): string | null {
  if (!value?.trim()) return null;

  const trimmed = value.trim();
  if (
    !trimmed.startsWith("http://") &&
    !trimmed.startsWith("https://") &&
    !trimmed.startsWith("/api/") &&
    !trimmed.startsWith("[")
  ) {
    return trimmed;
  }

  const queryIndex = trimmed.indexOf("objectKey=");
  if (queryIndex !== -1) {
    const raw = trimmed.slice(queryIndex + "objectKey=".length).split("&")[0];
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }

  return null;
}

/** 게시글 응답 → 수정 폼에 넣을 objectKey 목록 */
export function getPostImageObjectKeys(post: {
  image?: string | null;
  images?: string[] | null;
}): string[] {
  if (post.images?.length) {
    return post.images
      .map((item) => objectKeyFromImageValue(item))
      .filter((key): key is string => Boolean(key));
  }

  if (!post.image?.trim()) return [];

  const trimmed = post.image.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => objectKeyFromImageValue(item) ?? item)
          .filter((key): key is string => Boolean(key));
      }
    } catch {
      /* 단일 값으로 처리 */
    }
  }

  const single = objectKeyFromImageValue(trimmed);
  return single ? [single] : [];
}

/** 커뮤니티 imageUrl / imgURL → 표시용 URL */
export function getCommunityImageUrl(community: {
  imageUrl?: string | null;
  imgURL?: string | null;
}): string | null {
  return toImageDisplayUrl(community.imageUrl ?? community.imgURL);
}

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

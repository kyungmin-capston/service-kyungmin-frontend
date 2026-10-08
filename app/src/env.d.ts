/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 백엔드 API 베이스 URL (필수, 예: http://localhost:8080) */
  readonly VITE_API_BASE_URL: string;
  readonly VITE_KAKAO_MAP_API_KEY?: string;
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
  /** 개발 환경에서 true 이면 실제 GPS 대신 더미 경로로 산책 시뮬레이션 */
  readonly VITE_WALK_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

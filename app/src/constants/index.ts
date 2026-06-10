/**
 * 전역 상수 (service-backoffice-web 의 constants / URLS.AGW 패턴과 동일)
 */
const DEFAULT_API_BASE = "http://localhost:8080";

/** 개발(vite dev)에서는 baseURL을 비우고 Vite 프록시로 /api → 백엔드 전달 (CORS·403 회피) */
const rawBase = import.meta.env.DEV
  ? ""
  : (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
    DEFAULT_API_BASE;

const constants = {
  URLS: {
    AGW: rawBase,
  },
  /** 로그인 전 로컬 개발용 기본 사용자 id */
  DEV: {
    USER_ID: 1,
  },
} as const;

export default constants;

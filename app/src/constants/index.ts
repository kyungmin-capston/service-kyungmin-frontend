/**
 * 전역 상수 (service-backoffice-web 의 constants / URLS.AGW 패턴과 동일)
 */

/** API 베이스 URL은 VITE_API_BASE_URL 하나로만 결정한다 (dev/prod 공통, 코드 내 기본값 없음) */
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, "");
if (!apiBaseUrl) {
  throw new Error("VITE_API_BASE_URL 이 설정되지 않았습니다. app/.env 를 확인하세요.");
}

const constants = {
  URLS: {
    AGW: apiBaseUrl,
  },
  /** 로그인 전 로컬 개발용 기본 사용자 id */
  DEV: {
    USER_ID: 1,
  },
} as const;

export default constants;

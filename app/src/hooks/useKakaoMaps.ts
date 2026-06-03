import { useEffect, useState, useRef } from "react";

const KAKAO_SDK_ID = "kakao-map-sdk";
const LOAD_TIMEOUT_MS = 15000;

export function useKakaoMaps(appKey: string) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    loadedRef.current = false;
    setIsLoaded(false);
    setLoadError(null);

    if (!appKey) {
      setLoadError("API 키가 없습니다. app/.env에 VITE_KAKAO_MAP_API_KEY를 설정하세요.");
      return;
    }

    let cancelled = false;

    const markLoaded = () => {
      if (cancelled || loadedRef.current) return;
      if (!window.kakao?.maps) return;
      loadedRef.current = true;
      setIsLoaded(true);
    };

    const handleScriptReady = () => {
      if (!window.kakao?.maps) {
        if (!cancelled) {
          setLoadError("카카오맵 SDK 초기화에 실패했습니다.");
        }
        return;
      }
      // autoload 기본값: script onload 후 바로 사용 가능
      markLoaded();
    };

    // 이미 로드된 경우 (HMR·재방문)
    if (window.kakao?.maps) {
      markLoaded();
      return;
    }

    const existing = document.getElementById(KAKAO_SDK_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", handleScriptReady);
      // load 이벤트는 이미 지났을 수 있음 → 짧게 재시도
      const poll = window.setInterval(() => {
        if (window.kakao?.maps) {
          window.clearInterval(poll);
          handleScriptReady();
        }
      }, 100);
      const timeout = window.setTimeout(() => {
        window.clearInterval(poll);
        if (!loadedRef.current && !cancelled) {
          setLoadError(
            "지도 로드 시간 초과. 카카오 개발자 콘솔 → 앱 설정 → Web에 http://localhost:5173 을 등록했는지 확인하세요."
          );
        }
      }, LOAD_TIMEOUT_MS);

      return () => {
        cancelled = true;
        existing.removeEventListener("load", handleScriptReady);
        window.clearInterval(poll);
        window.clearTimeout(timeout);
      };
    }

    const script = document.createElement("script");
    script.id = KAKAO_SDK_ID;
    script.async = true;
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(appKey)}`;
    script.onload = handleScriptReady;
    script.onerror = () => {
      if (!cancelled) {
        setLoadError(
          "카카오맵 스크립트를 불러오지 못했습니다. JavaScript 키와 Web 도메인(http://localhost:5173) 설정을 확인하세요."
        );
      }
    };
    document.head.appendChild(script);

    const timeout = window.setTimeout(() => {
      if (!loadedRef.current && !cancelled) {
        setLoadError(
          "지도 로드 시간 초과. 카카오 개발자 콘솔 → Web 플랫폼에 http://localhost:5173 추가 후 pnpm dev를 재시작하세요."
        );
      }
    }, LOAD_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [appKey]);

  return { isLoaded, loadError };
}

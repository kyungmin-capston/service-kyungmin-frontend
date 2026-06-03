import { useEffect, useState, useRef } from "react";

const KAKAO_SDK_ID = "kakao-map-sdk";
const LOAD_TIMEOUT_MS = 15000;

function isKakaoMapsReady(): boolean {
  return typeof window.kakao?.maps?.LatLng === "function";
}

function runKakaoMapsLoad(onReady: () => void, onFail: () => void) {
  const maps = window.kakao?.maps;
  if (!maps) {
    onFail();
    return;
  }

  if (isKakaoMapsReady()) {
    onReady();
    return;
  }

  if (typeof maps.load !== "function") {
    onFail();
    return;
  }

  maps.load(() => {
    if (isKakaoMapsReady()) {
      onReady();
    } else {
      onFail();
    }
  });
}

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
      if (!isKakaoMapsReady()) return;
      loadedRef.current = true;
      setIsLoaded(true);
    };

    const failLoad = (message: string) => {
      if (!cancelled) {
        setLoadError(message);
      }
    };

    const handleScriptReady = () => {
      runKakaoMapsLoad(
        markLoaded,
        () => failLoad("카카오맵 SDK 초기화에 실패했습니다.")
      );
    };

    if (isKakaoMapsReady()) {
      markLoaded();
      return;
    }

    if (window.kakao?.maps) {
      handleScriptReady();
      return;
    }

    const existing = document.getElementById(KAKAO_SDK_ID) as HTMLScriptElement | null;
    if (existing) {
      const onExistingReady = () => handleScriptReady();

      existing.addEventListener("load", onExistingReady);

      const poll = window.setInterval(() => {
        if (window.kakao?.maps) {
          window.clearInterval(poll);
          handleScriptReady();
        }
      }, 100);

      const timeout = window.setTimeout(() => {
        window.clearInterval(poll);
        if (!loadedRef.current && !cancelled) {
          failLoad(
            "지도 로드 시간 초과. 카카오 개발자 콘솔 → JavaScript 키에 http://localhost:5173 을 등록했는지 확인하세요."
          );
        }
      }, LOAD_TIMEOUT_MS);

      return () => {
        cancelled = true;
        existing.removeEventListener("load", onExistingReady);
        window.clearInterval(poll);
        window.clearTimeout(timeout);
      };
    }

    const script = document.createElement("script");
    script.id = KAKAO_SDK_ID;
    script.async = true;
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(appKey)}&autoload=false`;
    script.onload = handleScriptReady;
    script.onerror = () => {
      failLoad(
        "카카오맵 스크립트를 불러오지 못했습니다. JavaScript 키와 Web 도메인(http://localhost:5173) 설정을 확인하세요."
      );
    };
    document.head.appendChild(script);

    const timeout = window.setTimeout(() => {
      if (!loadedRef.current && !cancelled) {
        failLoad(
          "지도 로드 시간 초과. 카카오 개발자 콘솔 → JavaScript SDK 도메인에 http://localhost:5173 추가 후 pnpm dev를 재시작하세요."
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

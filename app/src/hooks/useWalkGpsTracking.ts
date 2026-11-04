import { useEffect, useRef } from "react";
import {
  isWalkMockEnabled,
  MOCK_WALK_INTERVAL_MS,
  MOCK_WALK_ROUTE,
  toMockGeolocationPosition,
} from "@/utils/mockWalk";
import { WALK_GEOLOCATION_OPTIONS } from "@/utils/geolocation";

/**
 * 실제 Geolocation 또는 Mock 경로로 위치 업데이트를 전달합니다.
 * 개발 환경에서 VITE_WALK_MOCK=true 일 때는 서울시청 주변 더미 경로를 따라 이동합니다.
 */
export function useWalkGpsTracking(
  isTracking: boolean,
  onPosition: (position: GeolocationPosition) => void,
  initialPosition?: GeolocationPosition,
  isWalkActive = false
) {
  const onPositionRef = useRef(onPosition);
  const emittedInitialPositionRef = useRef<GeolocationPosition | undefined>(undefined);
  const mockIndexRef = useRef(0);
  const wasWalkingRef = useRef(false);
  onPositionRef.current = onPosition;

  // Mock 경로도 일시정지 중에는 위치를 유지하고 새 산책에서만 처음으로 되돌린다.
  useEffect(() => {
    if (isWalkActive && !wasWalkingRef.current) mockIndexRef.current = 0;
    wasWalkingRef.current = isWalkActive;
  }, [isWalkActive]);

  useEffect(() => {
    if (!isTracking) return;

    let active = true;
    const emit = (position: GeolocationPosition) => {
      if (active) onPositionRef.current(position);
    };

    if (isWalkMockEnabled()) {
      const pushNext = () => {
        if (!active) return false;
        const coord = MOCK_WALK_ROUTE[mockIndexRef.current];
        if (!coord) return false;
        emit(toMockGeolocationPosition(coord));
        mockIndexRef.current++;
        return mockIndexRef.current < MOCK_WALK_ROUTE.length;
      };

      pushNext();

      const interval = setInterval(() => {
        if (!pushNext()) {
          clearInterval(interval);
        }
      }, MOCK_WALK_INTERVAL_MS);

      return () => {
        active = false;
        clearInterval(interval);
      };
    }

    let watchId: number | undefined;

    if (navigator.geolocation) {
      if (initialPosition && emittedInitialPositionRef.current !== initialPosition) {
        emit(initialPosition);
        emittedInitialPositionRef.current = initialPosition;
      } else if (!initialPosition) {
        navigator.geolocation.getCurrentPosition(
          emit,
          (error) => console.error("Error getting location:", error),
          WALK_GEOLOCATION_OPTIONS
        );
      }

      watchId = navigator.geolocation.watchPosition(
        emit,
        (error) => console.error("Error watching location:", error),
        WALK_GEOLOCATION_OPTIONS
      );
    }

    return () => {
      active = false;
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isTracking, initialPosition]);
}

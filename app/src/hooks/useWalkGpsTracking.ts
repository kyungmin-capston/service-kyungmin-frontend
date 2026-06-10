import { useEffect, useRef } from "react";
import {
  isWalkMockEnabled,
  MOCK_WALK_INTERVAL_MS,
  MOCK_WALK_ROUTE,
  toMockGeolocationPosition,
} from "@/utils/mockWalk";

/**
 * 실제 Geolocation 또는 Mock 경로로 위치 업데이트를 전달합니다.
 * VITE_WALK_MOCK=true 일 때는 서울시청 주변 더미 경로를 따라 이동합니다.
 */
export function useWalkGpsTracking(
  isTracking: boolean,
  onPosition: (position: GeolocationPosition) => void
) {
  const onPositionRef = useRef(onPosition);
  onPositionRef.current = onPosition;

  useEffect(() => {
    if (!isTracking) return;

    const emit = (position: GeolocationPosition) => {
      onPositionRef.current(position);
    };

    if (isWalkMockEnabled()) {
      let index = 0;

      const pushNext = () => {
        const coord = MOCK_WALK_ROUTE[index];
        if (!coord) return false;
        emit(toMockGeolocationPosition(coord));
        index++;
        return index < MOCK_WALK_ROUTE.length;
      };

      pushNext();

      const interval = setInterval(() => {
        if (!pushNext()) {
          clearInterval(interval);
        }
      }, MOCK_WALK_INTERVAL_MS);

      return () => clearInterval(interval);
    }

    let watchId: number | undefined;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        emit,
        (error) => console.error("Error getting location:", error)
      );

      watchId = navigator.geolocation.watchPosition(
        emit,
        (error) => console.error("Error watching location:", error),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
      );
    }

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isTracking]);
}

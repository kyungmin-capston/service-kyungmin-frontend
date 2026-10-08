/** Mock GPS 업데이트 간격 (ms) */
export const MOCK_WALK_INTERVAL_MS = 2000;

/** 서울시청 기준 — 약 1.4km 사각 경로 (스텝당 ~8m) */
function buildMockWalkRoute(): Array<{ lat: number; lng: number }> {
  const points: Array<{ lat: number; lng: number }> = [];
  let lat = 37.5665;
  let lng = 126.978;
  const step = 0.00007;

  const walk = (deltaLat: number, deltaLng: number, count: number) => {
    for (let i = 0; i < count; i++) {
      lat += deltaLat;
      lng += deltaLng;
      points.push({ lat, lng });
    }
  };

  walk(step, 0, 12);
  walk(0, step, 12);
  walk(-step, 0, 12);
  walk(0, -step, 12);

  return points;
}

export const MOCK_WALK_ROUTE = buildMockWalkRoute();

export const isWalkMockEnabled = (): boolean =>
  import.meta.env.DEV && import.meta.env.VITE_WALK_MOCK === "true";

export function toMockGeolocationPosition(
  coord: { lat: number; lng: number },
  timestamp = Date.now()
): GeolocationPosition {
  return {
    coords: {
      latitude: coord.lat,
      longitude: coord.lng,
      accuracy: 10,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
    },
    timestamp,
  } as GeolocationPosition;
}

/** GPS 필터: accuracy 허용 최대 오차 (m) */
export const GPS_MAX_ACCURACY_M = 30;

/** GPS 필터: 거리 누적 최소 이동 거리 (km, 5m) */
export const GPS_MIN_MOVE_DISTANCE_KM = 0.005;

/** GPS 필터: 비현실적 순간 속도 상한 (km/h) */
export const GPS_MAX_INSTANT_SPEED_KMH = 30;

/** Haversine 공식 — 두 좌표 간 직선 거리 (km) */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** 평균 속도 (km/h) */
export function calcAverageSpeedKmh(distanceKm: number, durationSec: number): number {
  return durationSec > 0 ? distanceKm / (durationSec / 3600) : 0;
}

export function isGpsAccuracyAcceptable(accuracy: number | null | undefined): boolean {
  if (accuracy == null) return true;
  return accuracy <= GPS_MAX_ACCURACY_M;
}

export function isSegmentDistanceAcceptable(distanceKm: number): boolean {
  return distanceKm >= GPS_MIN_MOVE_DISTANCE_KM;
}

export function isInstantSpeedAcceptable(distanceKm: number, elapsedMs: number): boolean {
  if (elapsedMs <= 0) return false;
  const speedKmh = distanceKm / (elapsedMs / 3_600_000);
  return speedKmh <= GPS_MAX_INSTANT_SPEED_KMH;
}

/** GPS 노이즈 필터 — 거리 누적 여부 판단 */
export function shouldAccumulateDistance(
  segmentKm: number,
  elapsedMs: number,
  accuracy: number | null | undefined
): boolean {
  if (!isGpsAccuracyAcceptable(accuracy)) return false;
  if (!isSegmentDistanceAcceptable(segmentKm)) return false;
  if (!isInstantSpeedAcceptable(segmentKm, elapsedMs)) return false;
  return true;
}

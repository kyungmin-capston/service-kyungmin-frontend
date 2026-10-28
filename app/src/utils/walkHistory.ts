import type { DailyWalkSummary, PetWalkDailySummaryDTO } from "@/types/walk";

/** 로컬 날짜를 YYYY-MM-DD 문자열로 변환 (toISOString은 UTC라 KST 등에서 하루 밀림) */
export function toLocalDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** 백엔드 일별 집계를 화면 단위(km, 초)로 변환 */
export function toDailyWalkSummary(summary: PetWalkDailySummaryDTO): DailyWalkSummary {
  const distanceMeters = Number.isFinite(summary.totalDistanceMeters)
    ? Math.max(0, summary.totalDistanceMeters)
    : 0;
  return {
    date: summary.walkDate,
    walkCount: summary.walkCount,
    totalDistance: distanceMeters / 1000,
    totalDuration: Math.max(0, summary.totalDurationSeconds),
    averageSpeedKmh: Math.max(0, summary.averageSpeedKmh),
    totalCalories: summary.estimatedCaloriesKcal,
  };
}

/** 보이는 날짜 중 최대 거리 대비 막대 높이(px). 기록이 있는 짧은 산책은 최소 6px로 표시 */
export function getWalkDistanceBarHeight(distanceKm: number, maxDistanceKm: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0 || !Number.isFinite(maxDistanceKm) || maxDistanceKm <= 0) {
    return 0;
  }
  return Math.max(6, Math.min(88, (distanceKm / maxDistanceKm) * 88));
}

/** 산책 거리(km) — 소수 둘째 자리 반올림 */
export function formatWalkDistanceKm(km: number): string {
  return `${Math.max(0, km).toFixed(2)}km`;
}

/** 산책 시간 — HH:MM:SS */
export function formatWalkDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

/** 예상 소모 칼로리 — null/구버전 응답은 계산 불가로 표시 */
export function formatEstimatedCalories(calories: number | null | undefined): string {
  return typeof calories === "number" && Number.isFinite(calories)
    ? `${Math.max(0, Math.round(calories))} kcal`
    : "계산 불가";
}

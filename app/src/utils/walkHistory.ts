import type { DailyWalkSummary, PetWalkDailySummaryDTO, UserPetWalkDTO } from "@/types/walk";
import { colors } from "@/styles";

const WALK_LEVELS = {
  VERY_LOW: { label: "매우 가벼움", color: colors.info },
  LOW: { label: "가벼움", color: colors.textSecondary },
  GOOD: { label: "보통", color: colors.success },
  HIGH: { label: "높음", color: colors.warning },
  VERY_HIGH: { label: "매우 높음", color: colors.error },
} as const;

/** 백엔드 평가값만 표시하며 누락되거나 알 수 없는 값은 평가하지 않는다. */
export function getWalkLevelDisplay(level: string | null | undefined) {
  if (!level || !Object.prototype.hasOwnProperty.call(WALK_LEVELS, level)) return null;
  return WALK_LEVELS[level as keyof typeof WALK_LEVELS];
}

/** 로컬 날짜를 YYYY-MM-DD 문자열로 변환 (toISOString은 UTC라 KST 등에서 하루 밀림) */
export function toLocalDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** 백엔드 일별 집계의 거리만 km로 변환하고 개별 산책과 다른 일별 강도는 그대로 전달한다. */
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
    intensityLevel: summary.intensityLevel,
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

/** 목록 응답의 날짜를 우선 사용한다. 시간대 없는 LocalDateTime은 문자열 그대로 해석한다. */
export function getWalkDateKey(walk: UserPetWalkDTO): string {
  return walk.walkDate ?? walk.startAt?.slice(0, 10) ?? "";
}

/** 백엔드 LocalDateTime의 시·분을 시간대 보정 없이 표시한다. */
export function formatWalkStartTime(startAt: string | null | undefined): string {
  const match = startAt?.match(/T(\d{2}):(\d{2})/);
  if (!match) return "시작 시간 미제공";
  const hour = Number(match[1]);
  if (hour > 23) return "시작 시간 미제공";
  return `${hour < 12 ? "오전" : "오후"} ${String(hour % 12 || 12).padStart(2, "0")}:${match[2]}`;
}

/** 저장된 시작·종료 LocalDateTime의 경과 시간. 시간대 보정 없이 차이만 계산한다. */
export function getWalkDurationSeconds(walk: UserPetWalkDTO): number {
  const start = Date.parse(walk.startAt);
  const end = Date.parse(walk.endAt);
  return Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, (end - start) / 1000) : 0;
}

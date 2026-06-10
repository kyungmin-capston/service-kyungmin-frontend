import type { DailyWalkSummary, UserPetWalkDTO } from "@/types/walk";

/** 로컬 날짜를 YYYY-MM-DD 문자열로 변환 (toISOString은 UTC라 KST 등에서 하루 밀림) */
export function toLocalDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function walkDateKey(walk: UserPetWalkDTO): string {
  return walk.walkDate ?? walk.startAt.split("T")[0];
}

export function aggregateWalksByDate(walks: UserPetWalkDTO[]): DailyWalkSummary[] {
  const byDate = new Map<string, DailyWalkSummary>();

  for (const walk of walks) {
    const date = walkDateKey(walk);
    const durationSec = Math.max(
      0,
      (new Date(walk.endAt).getTime() - new Date(walk.startAt).getTime()) / 1000
    );
    const existing = byDate.get(date) ?? {
      date,
      totalDistance: 0,
      totalDuration: 0,
    };
    existing.totalDistance += walk.distance / 1000;
    existing.totalDuration += durationSec;
    byDate.set(date, existing);
  }

  return Array.from(byDate.values());
}

export function filterWalksByMonth(
  walks: UserPetWalkDTO[],
  year: number,
  month: number
): UserPetWalkDTO[] {
  return walks.filter((walk) => {
    const dateStr = walkDateKey(walk);
    const [y, m] = dateStr.split("-").map(Number);
    return y === year && m === month;
  });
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

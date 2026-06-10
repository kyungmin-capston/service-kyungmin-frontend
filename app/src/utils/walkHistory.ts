import type { DailyWalkSummary, UserPetWalkDTO } from "@/types/walk";

export function aggregateWalksByDate(walks: UserPetWalkDTO[]): DailyWalkSummary[] {
  const byDate = new Map<string, DailyWalkSummary>();

  for (const walk of walks) {
    const date = walk.walkDate ?? walk.startAt.split("T")[0];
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
    const dateStr = walk.walkDate ?? walk.startAt.split("T")[0];
    const [y, m] = dateStr.split("-").map(Number);
    return y === year && m === month;
  });
}

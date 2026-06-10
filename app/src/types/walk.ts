/**
 * UserPetWalk DTO (service-kyungmin-backend)
 * REST 엔드포인트는 아직 없을 수 있음 — 백엔드 추가 시 경로만 맞추면 됨.
 */
export interface UserPetWalkDTO {
  id: number;
  petId: number;
  distance: number;
  averageSpeed: number;
  startAt: string;
  endAt: string;
}

export interface UserPetWalkCreateDTO {
  petId: number;
  distance: number;
  averageSpeed: number;
  startAt: string;
  endAt: string;
  path?: Location[];
}

/** 지도/산책 화면 로컬 상태용 (프론트 전용) */
export interface Location {
  lat: number;
  lng: number;
  timestamp: number;
}

/** 산책 히스토리 캘린더 UI (백엔드 월 집계 API 없을 때 빈 배열) */
export interface DailyWalkSummary {
  date: string;
  totalDistance: number;
  totalDuration: number;
  totalCalories?: number;
}

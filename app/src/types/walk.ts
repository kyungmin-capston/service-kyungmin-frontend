import type { PetDTO } from "@/services/petServices";

/** UserPetWalk DTO (service-kyungmin-backend) */
export interface UserPetWalkDTO {
  id: number;
  petId: number;
  distance: number;
  averageSpeed: number;
  startAt: string;
  endAt: string;
  walkDate?: string;
  level?: string | null;
  estimatedCaloriesKcal?: number | null;
}

/** 산책 생성 요청 — 백엔드 UserPetWalkCreateDTO 1:1 (path 없음) */
export interface UserPetWalkCreateDTO {
  petId: number;
  distance: number;
  averageSpeed: number;
  startAt: string;
  endAt: string;
}

/** 프론트 전용 — 지도 polyline, 화면 state, route navigate */
export interface WalkPathPoint {
  lat: number;
  lng: number;
  timestamp: number;
  accuracy?: number;
  /** 진행 중 구간 경계. 저장 시 segmentIndex로 변환한다. */
  startsNewSegment?: boolean;
  segmentIndex?: number | null;
}

/** 기록 화면에서 산책별 경로를 구분해 표시할 때 사용 */
export interface WalkMapPath {
  walkId: number;
  order: number;
  color: string;
  points: Pick<WalkPathPoint, "lat" | "lng" | "accuracy" | "segmentIndex" | "startsNewSegment">[];
}

/** 산책 펫 선택 모달 — 카드 index 기준 (동일 petId 중복 방지) */
export interface SelectedWalkPet {
  entryId: string;
  petIndex: number;
  pet: PetDTO;
}

/** 포인트 저장 요청 — PetWalkSavePointRequestDTO */
export interface PetWalkSavePointRequest {
  segmentIndex?: number;
  latitude: number;
  longitude: number;
  accuracy?: number;
}

/** 포인트 조회 응답 — PetWalkPointDTO */
export interface PetWalkPointDTO {
  segmentIndex?: number | null;
  id: number;
  latitude: number;
  longitude: number;
  accuracy?: number;
}

/** 산책 상세 조회 — PetWalkResponseDTO */
export interface PetWalkResponseDTO {
  walkId: number;
  petId: number;
  distance: number;
  averageSpeed: number;
  startAt: string;
  endAt: string;
  walkDate?: string;
  estimatedCaloriesKcal?: number | null;
  points: PetWalkPointDTO[];
}

/** 저장된 개별 산책 AI 리포트 — WalkReportResponseDTO */
export interface WalkReportResponseDTO {
  walkId: number;
  petId: number;
  petName: string;
  headline: string;
  summary: string;
  tips: string[];
  level: string;
  estimatedCaloriesKcal?: number | null;
  source: string;
  disclaimer: string;
}

/** 일별 산책 집계 — PetWalkDailySummaryDTO */
export interface PetWalkDailySummaryDTO {
  walkDate: string;
  walkCount: number;
  totalDistanceMeters: number;
  totalDurationSeconds: number;
  averageSpeedKmh: number;
  estimatedCaloriesKcal?: number | null;
  intensityLevel?: string | null;
}

/** 산책 히스토리 캘린더 UI */
export interface DailyWalkSummary {
  date: string;
  walkCount: number;
  totalDistance: number;
  totalDuration: number;
  averageSpeedKmh: number;
  totalCalories: number | null | undefined;
  intensityLevel?: string | null;
}

export function createSelectedWalkPet(petIndex: number, pet: PetDTO): SelectedWalkPet {
  return {
    entryId: `walk-pet-${petIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    petIndex,
    pet,
  };
}

export function isPetIndexSelected(selectedPets: SelectedWalkPet[], petIndex: number): boolean {
  return selectedPets.some((entry) => entry.petIndex === petIndex);
}

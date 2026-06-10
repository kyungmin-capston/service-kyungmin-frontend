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
}

/** 산책 펫 선택 모달 — 카드 index 기준 (동일 petId 중복 방지) */
export interface SelectedWalkPet {
  entryId: string;
  petIndex: number;
  pet: PetDTO;
}

/** 포인트 저장 요청 — PetWalkSavePointRequestDTO */
export interface PetWalkSavePointRequest {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

/** 포인트 조회 응답 — PetWalkPointDTO */
export interface PetWalkPointDTO {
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
  points: PetWalkPointDTO[];
}

/** 산책 히스토리 캘린더 UI */
export interface DailyWalkSummary {
  date: string;
  totalDistance: number;
  totalDuration: number;
  totalCalories?: number;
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

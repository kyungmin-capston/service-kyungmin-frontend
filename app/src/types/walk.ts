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

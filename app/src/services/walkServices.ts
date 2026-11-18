import client from "./api/client";
import type {
  UserPetWalkCreateDTO,
  UserPetWalkDTO,
  WalkPathPoint,
  PetWalkSavePointRequest,
  PetWalkPointDTO,
  PetWalkResponseDTO,
  PetWalkDailySummaryDTO,
  WalkReportResponseDTO,
} from "@/types/walk";

export const createUserPetWalk = (body: UserPetWalkCreateDTO) =>
  client.post<UserPetWalkDTO>("/api/pet-walks", body);

export const savePetWalkPoint = (walkId: number, body: PetWalkSavePointRequest) =>
  client.post<PetWalkPointDTO>(`/api/pet-walks/${walkId}/points`, body);

export const savePetWalkPoints = async (walkId: number, points: WalkPathPoint[]) => {
  let segmentIndex = 0;
  for (const [index, point] of points.entries()) {
    if (point.segmentIndex != null) segmentIndex = point.segmentIndex;
    else if (index > 0 && point.startsNewSegment) segmentIndex++;
    await savePetWalkPoint(walkId, {
      latitude: point.lat,
      longitude: point.lng,
      accuracy: point.accuracy,
      segmentIndex,
    });
  }
};

export const getUserPetWalk = (walkId: number) =>
  client.get<PetWalkResponseDTO>(`/api/pet-walks/${walkId}`);

export const getExistingWalkReport = (walkId: number) =>
  client.get<WalkReportResponseDTO>(`/api/ai/walk-report/${walkId}`);

export const createWalkReport = (walkId: number) =>
  client.post<WalkReportResponseDTO>("/api/ai/walk-report", { walkId }, { timeout: 30_000 });

export const getUserPetWalksByPetId = (petId: number) =>
  client.get<UserPetWalkDTO[]>(`/api/pet-walks/pet/${petId}`);

export const getUserPetWalkSummary = (petId: number, year: number, month: number) =>
  client.get<PetWalkDailySummaryDTO[]>(`/api/pet-walks/pet/${petId}/summary`, {
    params: { year, month },
  });

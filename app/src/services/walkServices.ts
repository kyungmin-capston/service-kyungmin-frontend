import client from "./api/client";
import type { UserPetWalkCreateDTO, UserPetWalkDTO } from "@/types/walk";

/**
 * 산책 기록 생성 (UserPetWalkCreateDTO)
 * 백엔드에서 /api/pet-walks 를 사용합니다.
 * 컨트롤러가 없으면 404 — 추가 시 이 경로에 맞추면 됨.
 */
export const createUserPetWalk = (body: UserPetWalkCreateDTO) =>
  client.post<UserPetWalkDTO>("/api/pet-walks", body);

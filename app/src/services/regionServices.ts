import client from "./api/client";
import type {
  RegionCreateDTO,
  RegionDTO,
  RegionDetailCreateDTO,
  RegionDetailDTO,
} from "@/types/region";

/** 지역 목록 (GET /api/regions) */
export const getRegions = () => client.get<RegionDTO[]>("/api/regions");

/** 지역 생성 (POST /api/regions) */
export const createRegion = (body: RegionCreateDTO) =>
  client.post<RegionDTO>("/api/regions", body);

/** 지역 수정 (PUT /api/regions/:regionId) */
export const updateRegion = (regionId: number, body: RegionCreateDTO) =>
  client.put<RegionDTO>(`/api/regions/${regionId}`, body);

/** 지역 삭제 (DELETE /api/regions/:regionId) */
export const deleteRegion = (regionId: number) =>
  client.delete(`/api/regions/${regionId}`);

/** 상세 지역 목록 (GET /api/regions/:regionId/details) */
export const getRegionDetails = (regionId: number) =>
  client.get<RegionDetailDTO[]>(`/api/regions/${regionId}/details`);

/** 상세 지역 생성 (POST /api/regions/:regionId/details) */
export const createRegionDetail = (
  regionId: number,
  body: RegionDetailCreateDTO,
) =>
  client.post<RegionDetailDTO>(`/api/regions/${regionId}/details`, body);

/** 상세 지역 수정 (PUT /api/regions/details/:regionDetailId) */
export const updateRegionDetail = (
  regionDetailId: number,
  body: RegionDetailCreateDTO,
) =>
  client.put<RegionDetailDTO>(
    `/api/regions/details/${regionDetailId}`,
    body,
  );

/** 상세 지역 삭제 (DELETE /api/regions/details/:regionDetailId) */
export const deleteRegionDetail = (regionDetailId: number) =>
  client.delete(`/api/regions/details/${regionDetailId}`);

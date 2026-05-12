import client from "./api/client";
import type { RegionDetailItem, RegionItem } from "@/types/region";

/** 지역 목록 (GET /api/regions) */
export const getRegions = () => client.get<RegionItem[]>("/api/regions");

/** 상세 지역 목록 (GET /api/regions/:id/details) */
export const getRegionDetails = (regionId: number) =>
  client.get<RegionDetailItem[]>(`/api/regions/${regionId}/details`);

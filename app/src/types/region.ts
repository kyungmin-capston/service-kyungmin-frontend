import type { ISODateTimeString } from "./post";

/** RegionController → RegionDTO */
export interface RegionDTO {
  id?: number;
  regionName?: string;
  regionDetails?: RegionDetailDTO[];
  createdAt?: ISODateTimeString;
  updatedAt?: ISODateTimeString | null;
  deletedAt?: ISODateTimeString | null;
}

/** RegionController → RegionDetailDTO */
export interface RegionDetailDTO {
  id?: number;
  regionDetailName?: string;
}

/** RegionController → RegionCreateDTO */
export interface RegionCreateDTO {
  regionName: string;
}

/** RegionController → RegionDetailCreateDTO */
export interface RegionDetailCreateDTO {
  regionDetailName: string;
}

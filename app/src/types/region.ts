/** GET /api/regions 응답 항목 */
export interface RegionItem {
  id?: number;
  regionId?: number;
  regionName?: string;
  name?: string;
}

/** GET /api/regions/:id/details 응답 항목 */
export interface RegionDetailItem {
  regionDetailName?: string;
  name?: string;
}

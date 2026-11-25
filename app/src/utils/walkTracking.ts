import type { WalkPathPoint, PetWalkPointDTO } from "@/types/walk";
import { haversineKm, isGpsAccuracyAcceptable, shouldAccumulateDistance, GPS_MAX_INSTANT_SPEED_KMH } from "./geo";

export const CURRENT_SPEED_STALE_MS = 10_000;

export function isValidWalkPoint(point: { lat: number; lng: number; accuracy?: number }) {
  return Number.isFinite(point.lat) && Math.abs(point.lat) <= 90 &&
    Number.isFinite(point.lng) && Math.abs(point.lng) <= 180 &&
    (point.accuracy == null || (Number.isFinite(point.accuracy) && point.accuracy >= 0)) &&
    isGpsAccuracyAcceptable(point.accuracy);
}

export function splitWalkPath<T extends { lat: number; lng: number; accuracy?: number; startsNewSegment?: boolean; segmentIndex?: number | null }>(points: T[]): T[][] {
  const segments: T[][] = [];
  let nextSegment = true;
  let previousSegmentIndex = 0;
  for (const point of points) {
    const segmentIndex = point.segmentIndex ?? 0;
    if (segmentIndex !== previousSegmentIndex) nextSegment = true;
    previousSegmentIndex = segmentIndex;
    if (point.startsNewSegment) nextSegment = true;
    if (!isValidWalkPoint(point)) { nextSegment = true; continue; }
    if (nextSegment) segments.push([]);
    segments[segments.length - 1].push(point);
    nextSegment = false;
  }
  return segments;
}

export interface WalkTrackingState {
  points: WalkPathPoint[];
  distanceKm: number;
  speedKmh: number | null;
  speedReceivedAt: number | null;
  previousMeasurement: WalkPathPoint | null;
  position: { lat: number; lng: number } | null;
  nextSegment: boolean;
}

export const createWalkTrackingState = (): WalkTrackingState => ({
  points: [], distanceKm: 0, speedKmh: null, speedReceivedAt: null,
  previousMeasurement: null, position: null, nextSegment: true,
});

export function pauseWalkTracking(state: WalkTrackingState): WalkTrackingState {
  return { ...state, speedKmh: null, speedReceivedAt: null, previousMeasurement: null, nextSegment: true };
}

// 현재 속도는 정확도를 통과한 수신 측정값이다. 산책 경로/거리의 과속 필터와 분리한다.
export function receiveWalkPosition(state: WalkTrackingState, position: GeolocationPosition, receivedAt: number): WalkTrackingState {
  const point: WalkPathPoint = {
    lat: position.coords.latitude, lng: position.coords.longitude,
    timestamp: position.timestamp, accuracy: position.coords.accuracy,
  };
  if (!isValidWalkPoint(point) || !Number.isFinite(point.timestamp) || receivedAt - point.timestamp > CURRENT_SPEED_STALE_MS) {
    return { ...state, speedKmh: null, speedReceivedAt: null, previousMeasurement: null };
  }
  const previous = state.previousMeasurement;
  const elapsedMs = previous ? point.timestamp - previous.timestamp : 0;
  if (previous && elapsedMs <= 0) return state;
  const pairedSpeed = previous && elapsedMs <= CURRENT_SPEED_STALE_MS
    ? haversineKm(previous.lat, previous.lng, point.lat, point.lng) * 3_600_000 / elapsedMs
    : null;
  const deviceSpeed = position.coords.speed;
  const speedKmh = typeof deviceSpeed === "number" && Number.isFinite(deviceSpeed) && deviceSpeed >= 0
    ? deviceSpeed * 3.6 : pairedSpeed;
  const next = { ...state, previousMeasurement: point, position: { lat: point.lat, lng: point.lng },
    speedKmh, speedReceivedAt: speedKmh === null ? null : receivedAt };
  // 좌표 간 속도 또는 기기 속도가 과속이면 현재 속도만 표시하고 선/거리는 누적하지 않는다.
  if ((pairedSpeed !== null && pairedSpeed > GPS_MAX_INSTANT_SPEED_KMH) ||
      (speedKmh !== null && speedKmh > GPS_MAX_INSTANT_SPEED_KMH)) {
    return { ...next, nextSegment: true };
  }
  const last = state.points[state.points.length - 1];
  if (!last || state.nextSegment) {
    return { ...next, nextSegment: false,
      points: [...state.points, { ...point, startsNewSegment: Boolean(last) }] };
  }
  const distanceKm = haversineKm(last.lat, last.lng, point.lat, point.lng);
  if (!shouldAccumulateDistance(distanceKm, point.timestamp - last.timestamp, point.accuracy)) return next;
  return { ...next, points: [...state.points, point], distanceKm: state.distanceKm + distanceKm };
}

/** 저장 순서(ID)를 유지한다. 구간 번호로 재정렬하지 않으며 기존 누락값은 0이다. */
export function toStoredWalkPath(points: PetWalkPointDTO[], startAt: string): WalkPathPoint[] {
  const startedAt = new Date(startAt).getTime();
  return [...points].sort((a, b) => a.id - b.id).map((point, index) => ({
    lat: point.latitude, lng: point.longitude, accuracy: point.accuracy,
    timestamp: startedAt + index, segmentIndex: point.segmentIndex ?? 0,
  }));
}

import { useCallback, useEffect, useRef, useState } from "react";
import { useWalkGpsTracking } from "./useWalkGpsTracking";
import { createWalkTrackingState, pauseWalkTracking, receiveWalkPosition, CURRENT_SPEED_STALE_MS } from "@/utils/walkTracking";
import type { WalkPathPoint } from "@/types/walk";

export function useWalkMapTracking(isTracking: boolean, isWalkActive: boolean, initialPosition?: GeolocationPosition,
  onDistanceUpdate?: (distance: number, path?: WalkPathPoint[]) => void,
  onCurrentSpeedUpdate?: (speed: number | null) => void) {
  const [state, setState] = useState(createWalkTrackingState);
  const wasActive = useRef(false);
  useEffect(() => {
    if (isWalkActive && !wasActive.current) setState(createWalkTrackingState());
    else if (!isTracking) setState(pauseWalkTracking);
    wasActive.current = isWalkActive;
  }, [isWalkActive, isTracking]);
  const receive = useCallback((position: GeolocationPosition) => {
    const receivedAt = Date.now();
    setState(previous => receiveWalkPosition(previous, position, receivedAt));
  }, []);
  useWalkGpsTracking(isTracking, receive, initialPosition, isWalkActive);
  useEffect(() => {
    if (state.speedReceivedAt === null || !isTracking) return;
    const timer = setTimeout(() => setState(previous => previous.speedReceivedAt === state.speedReceivedAt
      ? { ...previous, speedKmh: null, speedReceivedAt: null, previousMeasurement: null }
      : previous), Math.max(0, CURRENT_SPEED_STALE_MS - (Date.now() - state.speedReceivedAt)));
    return () => clearTimeout(timer);
  }, [state.speedReceivedAt, isTracking]);
  useEffect(() => { onDistanceUpdate?.(state.distanceKm, state.points); }, [state.distanceKm, state.points, onDistanceUpdate]);
  useEffect(() => { onCurrentSpeedUpdate?.(isTracking ? state.speedKmh : null); }, [state.speedKmh, isTracking, onCurrentSpeedUpdate]);
  return state;
}

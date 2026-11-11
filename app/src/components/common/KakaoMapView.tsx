import { useEffect, useState, useRef } from "react";
import { View, Text } from "react-native";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";
import { useKakaoMaps } from "@/hooks/useKakaoMaps";
import type { WalkPathPoint } from "@/types/walk";
import {
  haversineKm,
  isGpsAccuracyAcceptable,
  isSegmentDistanceAcceptable,
  shouldAccumulateDistance,
} from "@/utils/geo";
import { useWalkGpsTracking } from "@/hooks/useWalkGpsTracking";
import { isWalkMockEnabled } from "@/utils/mockWalk";

interface MapCoord {
  lat: number;
  lng: number;
}

interface KakaoMapViewProps {
  isTracking: boolean;
  isWalkActive?: boolean;
  onDistanceUpdate?: (distance: number, path?: WalkPathPoint[]) => void;
  initialPath?: WalkPathPoint[];
  initialPosition?: GeolocationPosition;
}

const defaultCenter = {
  lat: 37.5665,
  lng: 126.978,
};

function toWalkPathPoint(position: GeolocationPosition): WalkPathPoint {
  return {
    lat: position.coords.latitude,
    lng: position.coords.longitude,
    timestamp: position.timestamp || Date.now(),
    accuracy: position.coords.accuracy ?? undefined,
  };
}

export function KakaoMapView({
  isTracking,
  isWalkActive = false,
  onDistanceUpdate,
  initialPath,
  initialPosition,
}: KakaoMapViewProps) {
  const appKey = import.meta.env.VITE_KAKAO_MAP_API_KEY || "";
  const { isLoaded, loadError } = useKakaoMaps(appKey);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const markerRef = useRef<kakao.maps.Marker | null>(null);
  const startMarkerRef = useRef<kakao.maps.Marker | null>(null);
  const endMarkerRef = useRef<kakao.maps.Marker | null>(null);
  const polylineRef = useRef<kakao.maps.Polyline | null>(null);
  const wasWalkingRef = useRef(false);
  const resumePendingRef = useRef(false);

  const [currentLocation, setCurrentLocation] = useState<MapCoord>(defaultCenter);
  const [path, setPath] = useState<MapCoord[]>([]);
  const [pathPoints, setPathPoints] = useState<WalkPathPoint[]>([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [mapReady, setMapReady] = useState(false);

  const resetTrackingState = () => {
    setTotalDistance(0);
    setPath([]);
    setPathPoints([]);
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }
  };

  const handleGpsPosition = (position: GeolocationPosition) => {
    const newPoint = toWalkPathPoint(position);
    const isResuming = resumePendingRef.current;
    if (isResuming && !isGpsAccuracyAcceptable(newPoint.accuracy)) return;
    resumePendingRef.current = false;
    setCurrentLocation({ lat: newPoint.lat, lng: newPoint.lng });

    setPathPoints((prev) => {
      if (prev.length === 0) {
        setPath([{ lat: newPoint.lat, lng: newPoint.lng }]);
        return [newPoint];
      }

      if (isResuming) {
        // 재개 첫 좌표는 새 기준점으로 저장하되, 일시정지 중 이동 거리는 더하지 않는다.
        const updated = [...prev, newPoint];
        setPath(updated.map((p) => ({ lat: p.lat, lng: p.lng })));
        return updated;
      }

      const last = prev[prev.length - 1];
      const segmentKm = haversineKm(last.lat, last.lng, newPoint.lat, newPoint.lng);
      const elapsedMs = Math.max(newPoint.timestamp - last.timestamp, 1);

      if (!shouldAccumulateDistance(segmentKm, elapsedMs, newPoint.accuracy)) {
        return prev;
      }

      setTotalDistance((d) => d + segmentKm);
      const updated = [...prev, newPoint];
      setPath(updated.map((p) => ({ lat: p.lat, lng: p.lng })));
      return updated;
    });
  };

  // 일시정지는 산책을 끝내지 않으므로 새 산책을 시작할 때만 경로를 초기화한다.
  useEffect(() => {
    if (isWalkActive && !wasWalkingRef.current) {
      resetTrackingState();
      resumePendingRef.current = false;
    } else if (isWalkActive && !isTracking) {
      resumePendingRef.current = true;
    }
    wasWalkingRef.current = isWalkActive;
  }, [isWalkActive, isTracking]);

  // 지도 초기화
  useEffect(() => {
    if (!isLoaded || typeof window.kakao?.maps?.LatLng !== "function") return;

    const initMap = () => {
      const container = mapContainerRef.current;
      if (!container || mapRef.current) return;

      const center = new window.kakao.maps.LatLng(defaultCenter.lat, defaultCenter.lng);
      const map = new window.kakao.maps.Map(container, {
        center,
        level: 3,
      });

      const marker =
        initialPath === undefined ? new window.kakao.maps.Marker({ position: center }) : null;
      marker?.setMap(map);

      mapRef.current = map;
      markerRef.current = marker;
      map.relayout();
      setMapReady(true);
    };

    const frame = requestAnimationFrame(initMap);

    const container = mapContainerRef.current;
    let resizeObserver: ResizeObserver | undefined;
    if (container && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        mapRef.current?.relayout();
      });
      resizeObserver.observe(container);
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      markerRef.current?.setMap(null);
      startMarkerRef.current?.setMap(null);
      endMarkerRef.current?.setMap(null);
      polylineRef.current?.setMap(null);
      markerRef.current = null;
      startMarkerRef.current = null;
      endMarkerRef.current = null;
      polylineRef.current = null;
      mapRef.current = null;
      setMapReady(false);
    };
  }, [isLoaded]);

  // 마커·지도 중심·경로 갱신
  useEffect(() => {
    if (!mapRef.current || typeof window.kakao?.maps?.LatLng !== "function") return;

    const latLng = new window.kakao.maps.LatLng(currentLocation.lat, currentLocation.lng);
    markerRef.current?.setPosition(latLng);
    mapRef.current.panTo(latLng);

    if (path.length > 1) {
      const linePath = path.map((p) => new window.kakao.maps.LatLng(p.lat, p.lng));
      if (polylineRef.current) {
        polylineRef.current.setPath(linePath);
      } else {
        const polyline = new window.kakao.maps.Polyline({
          path: linePath,
          strokeWeight: 4,
          strokeColor: colors.primary,
          strokeOpacity: 0.8,
          strokeStyle: "solid",
        });
        polyline.setMap(mapRef.current);
        polylineRef.current = polyline;
      }
    }
  }, [currentLocation, path]);

  // initialPath로 저장된 경로 표시
  useEffect(() => {
    if (!mapRef.current || initialPath === undefined) return;

    if (markerRef.current) {
      markerRef.current.setMap(null);
      markerRef.current = null;
    }

    if (initialPath.length === 0) {
      startMarkerRef.current?.setMap(null);
      startMarkerRef.current = null;
      endMarkerRef.current?.setMap(null);
      endMarkerRef.current = null;
      polylineRef.current?.setMap(null);
      polylineRef.current = null;
      return;
    }

    const linePath = initialPath.map((p) => new window.kakao.maps.LatLng(p.lat, p.lng));

    if (linePath.length > 1) {
      if (polylineRef.current) {
        polylineRef.current.setPath(linePath);
      } else {
        const polyline = new window.kakao.maps.Polyline({
          path: linePath,
          strokeWeight: 4,
          strokeColor: colors.primary,
          strokeOpacity: 0.8,
          strokeStyle: "solid",
        });
        polyline.setMap(mapRef.current);
        polylineRef.current = polyline;
      }
    } else if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    const first = initialPath[0];
    const last = initialPath[initialPath.length - 1];

    const firstLatLng = new window.kakao.maps.LatLng(first.lat, first.lng);
    const lastLatLng = new window.kakao.maps.LatLng(last.lat, last.lng);

    if (startMarkerRef.current) {
      startMarkerRef.current.setPosition(firstLatLng);
    } else {
      startMarkerRef.current = new window.kakao.maps.Marker({ position: firstLatLng, title: "출발" });
      startMarkerRef.current.setMap(mapRef.current);
    }

    const hasDistinctEndPoint =
      initialPath.length > 1 &&
      isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, last.lat, last.lng));

    if (hasDistinctEndPoint) {
      if (endMarkerRef.current) {
        endMarkerRef.current.setPosition(lastLatLng);
      } else {
        endMarkerRef.current = new window.kakao.maps.Marker({
          position: lastLatLng,
          title: "도착",
        });
        endMarkerRef.current.setMap(mapRef.current);
      }
    } else if (endMarkerRef.current) {
      endMarkerRef.current.setMap(null);
      endMarkerRef.current = null;
    }

    const hasDistinctPathLocation = initialPath.some((point) =>
      isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, point.lat, point.lng))
    );

    if (!hasDistinctPathLocation) {
      mapRef.current.panTo(lastLatLng);
    } else {
      const bounds = new window.kakao.maps.LatLngBounds();
      linePath.forEach((point) => bounds.extend(point));
      mapRef.current.setBounds(bounds);
    }
  }, [initialPath, mapReady]);

  useEffect(() => {
    onDistanceUpdate?.(totalDistance, pathPoints);
  }, [totalDistance, pathPoints, onDistanceUpdate]);

  useWalkGpsTracking(isTracking, handleGpsPosition, initialPosition, isWalkActive);

  if (loadError) {
    return (
      <View style={classStyle("map-view__error-container")}>
        <Text style={classStyle("map-view__error-text")}>카카오맵을 불러올 수 없습니다</Text>
        <Text style={[
          classStyle(
            "map-view__error-text",
          ),
          { marginTop: 8, textAlign: "center", paddingHorizontal: 16 },
        ]}>
          {loadError}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, width: "100%", height: "100%", minHeight: 200 }}>
      {!isLoaded && (
        <View style={[classStyle("map-view__loading-container"), { position: "absolute", inset: 0, zIndex: 1 }]}>
          <Text style={classStyle("map-view__loading-text")}>지도 로딩 중...</Text>
        </View>
      )}
      {isWalkMockEnabled() && isTracking && (
        <View
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            zIndex: 2,
            backgroundColor: colors.warning,
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 8,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: colors.white }}>
            시뮬레이션 GPS
          </Text>
        </View>
      )}
      <div
        ref={mapContainerRef}
        style={{
          width: "100%",
          height: "100%",
          minHeight: 240,
          flex: 1,
          visibility: isLoaded ? "visible" : "hidden",
        }}
      />
    </View>
  );
}

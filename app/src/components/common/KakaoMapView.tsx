import { useEffect, useMemo, useState, useRef } from "react";
import { View, Text } from "react-native";
import { colors } from "@/styles";
import { classStyle, classNames } from "@/styles/classNames";
import { useKakaoMaps } from "@/hooks/useKakaoMaps";
import type { WalkMapPath, WalkPathPoint } from "@/types/walk";
import { haversineKm, isSegmentDistanceAcceptable } from "@/utils/geo";
import { splitWalkPath } from "@/utils/walkTracking";
import { useWalkMapTracking } from "@/hooks/useWalkMapTracking";
import { isWalkMockEnabled } from "@/utils/mockWalk";
import { MapLocateButton } from "./MapLocateButton";

interface KakaoMapViewProps {
  isTracking: boolean;
  isWalkActive?: boolean;
  onDistanceUpdate?: (distance: number, path?: WalkPathPoint[]) => void;
  onCurrentSpeedUpdate?: (speed: number | null) => void;
  initialPath?: WalkPathPoint[];
  walkPaths?: WalkMapPath[];
  initialPosition?: GeolocationPosition;
}

const defaultCenter = {
  lat: 37.5665,
  lng: 126.978,
};

export function KakaoMapView({
  isTracking,
  isWalkActive = false,
  onDistanceUpdate,
  onCurrentSpeedUpdate,
  initialPath,
  walkPaths,
  initialPosition,
}: KakaoMapViewProps) {
  const appKey = import.meta.env.VITE_KAKAO_MAP_API_KEY || "";
  const { isLoaded, loadError } = useKakaoMaps(appKey);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const markerRef = useRef<kakao.maps.Marker | null>(null);
  const startMarkerRef = useRef<kakao.maps.Marker | null>(null);
  const endMarkerRef = useRef<kakao.maps.Marker | null>(null);
  const polylinesRef = useRef<kakao.maps.Polyline[]>([]);
  const endpointLabelsRef = useRef<kakao.maps.CustomOverlay[]>([]);
  const multiPolylinesRef = useRef<kakao.maps.Polyline[]>([]);
  const multiLabelsRef = useRef<kakao.maps.CustomOverlay[]>([]);
  const tracking = useWalkMapTracking(isTracking, isWalkActive, initialPosition, onDistanceUpdate, onCurrentSpeedUpdate);
  const currentLocation = useMemo(
    () => tracking.position ?? (initialPosition
      ? { lat: initialPosition.coords.latitude, lng: initialPosition.coords.longitude }
      : null),
    [tracking.position, initialPosition],
  );
  const segments = useMemo(() => splitWalkPath(initialPath ?? tracking.points), [initialPath, tracking.points]);
  const points = useMemo(() => segments.flat(), [segments]);
  const [mapReady, setMapReady] = useState(false);
  const hasCenteredOnUserRef = useRef(false);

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

      mapRef.current = map;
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
      polylinesRef.current.forEach(line => line.setMap(null));
      endpointLabelsRef.current.forEach(label => label.setMap(null));
      multiPolylinesRef.current.forEach((line) => line.setMap(null));
      multiLabelsRef.current.forEach((label) => label.setMap(null));
      multiPolylinesRef.current = [];
      multiLabelsRef.current = [];
      markerRef.current = null;
      startMarkerRef.current = null;
      endMarkerRef.current = null;
      polylinesRef.current = [];
      endpointLabelsRef.current = [];
      mapRef.current = null;
      hasCenteredOnUserRef.current = false;
      setMapReady(false);
    };
  }, [isLoaded]);

  // 같은 구간 목록을 Google/Kakao가 사용한다. 재개 경계를 가로지르는 선은 만들지 않는다.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || walkPaths !== undefined) return;
    polylinesRef.current.forEach(line => line.setMap(null));
    endpointLabelsRef.current.forEach(label => label.setMap(null));
    startMarkerRef.current?.setMap(null);
    endMarkerRef.current?.setMap(null);
    startMarkerRef.current = null;
    endMarkerRef.current = null;
    polylinesRef.current = [];
    endpointLabelsRef.current = [];
    for (const segment of segments) {
      if (segment.length < 2) continue;
      const line = new window.kakao.maps.Polyline({
        path: segment.map(point => new window.kakao.maps.LatLng(point.lat, point.lng)),
        strokeWeight: 4, strokeColor: colors.primary, strokeOpacity: 0.8, strokeStyle: "solid",
      });
      line.setMap(map);
      polylinesRef.current.push(line);
    }
    const first = points[0];
    const last = points[points.length - 1];
    const completed = initialPath !== undefined;
    const separateEnd = Boolean(first && last && points.length > 1 &&
      isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, last.lat, last.lng)));
    const addEndpoint = (point: WalkPathPoint, text: string, kind: string) => {
      const position = new window.kakao.maps.LatLng(point.lat, point.lng);
      const marker = new window.kakao.maps.Marker({ position, title: text });
      marker.setMap(map);
      const content = document.createElement("div");
      content.className = classNames("map-view__endpoint-label", `map-view__endpoint-label--${kind}`);
      content.textContent = text;
      const label = new window.kakao.maps.CustomOverlay({ position, content, yAnchor: 2 });
      label.setMap(map);
      endpointLabelsRef.current.push(label);
      return marker;
    };
    if (first) startMarkerRef.current = addEndpoint(first, completed && !separateEnd ? "출발·도착" : "출발", "start");
    if (completed && separateEnd && last) endMarkerRef.current = addEndpoint(last, "도착", "end");
    if (completed && points.length) {
      const start = points[0];
      if (points.some(point => isSegmentDistanceAcceptable(haversineKm(start.lat, start.lng, point.lat, point.lng)))) {
        const bounds = new window.kakao.maps.LatLngBounds();
        points.forEach(point => bounds.extend(new window.kakao.maps.LatLng(point.lat, point.lng)));
        map.setBounds(bounds);
      } else map.panTo(new window.kakao.maps.LatLng(start.lat, start.lng));
    }
  }, [segments, points, initialPath, walkPaths, mapReady]);

  const isLiveMap = initialPath === undefined && walkPaths === undefined;

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isLiveMap || !currentLocation) return;
    const position = new window.kakao.maps.LatLng(currentLocation.lat, currentLocation.lng);
    const first = points[0];
    if (!first || isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, currentLocation.lat, currentLocation.lng))) {
      if (!markerRef.current) markerRef.current = new window.kakao.maps.Marker({ position });
      markerRef.current.setPosition(position);
      markerRef.current.setMap(map);
    } else markerRef.current?.setMap(null);
    // 처음 위치를 받았을 때만 지도를 옮긴다. 이후에는 사용자가 지도를 자유롭게 움직이고 현위치 버튼으로 돌아온다.
    if (!hasCenteredOnUserRef.current) {
      map.setCenter(position);
      hasCenteredOnUserRef.current = true;
    }
  }, [currentLocation, points, mapReady, isLiveMap]);

  const handleMoveToCurrentLocation = () => {
    if (!mapRef.current || !currentLocation) return;
    mapRef.current.panTo(new window.kakao.maps.LatLng(currentLocation.lat, currentLocation.lng));
  };

  useEffect(() => {
    const clearWalkPaths = () => {
      multiPolylinesRef.current.forEach((line) => line.setMap(null));
      multiLabelsRef.current.forEach((label) => label.setMap(null));
      multiPolylinesRef.current = [];
      multiLabelsRef.current = [];
    };
    if (!mapRef.current || walkPaths === undefined) return clearWalkPaths;

    const allPoints: kakao.maps.LatLng[] = [];
    walkPaths.forEach((walk) => {
      if (walk.points.length === 0) return;
      const walkSegments = splitWalkPath(walk.points);
      const points = walkSegments.flat().map(point => new window.kakao.maps.LatLng(point.lat, point.lng));
      if (!points.length) return;
      allPoints.push(...points);
      for (const segment of walkSegments) {
        if (segment.length < 2) continue;
        const line = new window.kakao.maps.Polyline({
          path: segment.map(point => new window.kakao.maps.LatLng(point.lat, point.lng)),
          strokeWeight: 4,
          strokeColor: walk.color,
          strokeOpacity: 0.9,
          strokeStyle: "solid",
        });
        line.setMap(mapRef.current);
        multiPolylinesRef.current.push(line);
      }

      const number = document.createElement("div");
      number.textContent = String(walk.order);
      number.className = classNames(
        "map-view__route-number",
        `map-view__route-number--color-${(walk.order - 1) % 6}`,
      );
      const label = new window.kakao.maps.CustomOverlay({ position: points[0], content: number, yAnchor: 0.5 });
      label.setMap(mapRef.current);
      multiLabelsRef.current.push(label);
    });

    if (allPoints.length > 0) {
      const bounds = new window.kakao.maps.LatLngBounds();
      allPoints.forEach((point) => bounds.extend(point));
      const first = walkPaths.find((walk) => walk.points.length > 0)?.points[0];
      const hasDistinctLocation = first && walkPaths.some((walk) => walk.points.some((point) =>
        isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, point.lat, point.lng))
      ));
      if (hasDistinctLocation) mapRef.current.setBounds(bounds);
      else mapRef.current.panTo(allPoints[0]);
    }
    return clearWalkPaths;
  }, [walkPaths, mapReady]);

  if (loadError) {
    return (
      <View style={classStyle("map-view__error-container")}>
        <Text style={classStyle("map-view__error-text")}>카카오맵을 불러올 수 없습니다</Text>
        <Text style={classStyle("map-view__error-text", "map-view__error-detail")}>
          {loadError}
        </Text>
      </View>
    );
  }

  return (
    <View style={classStyle("map-view__container", "map-view__container-kakao")}>
      {!isLoaded && (
        <View style={classStyle("map-view__loading-container", "map-view__loading-overlay")}>
          <Text style={classStyle("map-view__loading-text")}>지도 로딩 중...</Text>
        </View>
      )}
      {isWalkMockEnabled() && isTracking && (
        <View style={classStyle("map-view__mock-badge")}>
          <Text style={classStyle("map-view__mock-badge-text")}>
            시뮬레이션 GPS
          </Text>
        </View>
      )}
      <div
        ref={mapContainerRef}
        className={classNames("map-view__kakao-map", !isLoaded && "map-view__kakao-map-hidden")}
      />
      {isLoaded && isLiveMap && (
        <MapLocateButton onPress={handleMoveToCurrentLocation} disabled={!currentLocation} />
      )}
    </View>
  );
}

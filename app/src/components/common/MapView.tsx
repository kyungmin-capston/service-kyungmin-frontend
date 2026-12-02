import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View, Text } from "react-native";
import { GoogleMap, useJsApiLoader, Polyline, Marker } from "@react-google-maps/api";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";
import type { WalkMapPath, WalkPathPoint } from "@/types/walk";
import { haversineKm, isSegmentDistanceAcceptable } from "@/utils/geo";
import { splitWalkPath } from "@/utils/walkTracking";
import { useWalkMapTracking } from "@/hooks/useWalkMapTracking";
import { isWalkMockEnabled } from "@/utils/mockWalk";
import { MapLocateButton } from "./MapLocateButton";

interface MapViewProps {
  isTracking: boolean;
  isWalkActive?: boolean;
  onDistanceUpdate?: (distance: number, path?: WalkPathPoint[]) => void;
  onCurrentSpeedUpdate?: (speed: number | null) => void;
  initialPath?: WalkPathPoint[];
  walkPaths?: WalkMapPath[];
  initialPosition?: GeolocationPosition;
}
const defaultCenter = { lat: 37.5665, lng: 126.9780 };

export function MapView({ isTracking, isWalkActive = false, onDistanceUpdate, onCurrentSpeedUpdate,
  initialPath, walkPaths, initialPosition }: MapViewProps) {
  const tracking = useWalkMapTracking(isTracking, isWalkActive, initialPosition, onDistanceUpdate, onCurrentSpeedUpdate);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const segments = useMemo(() => splitWalkPath(initialPath ?? tracking.points), [initialPath, tracking.points]);
  const points = useMemo(() => segments.flat(), [segments]);
  const currentPosition = useMemo(
    () => tracking.position ?? (initialPosition
      ? { lat: initialPosition.coords.latitude, lng: initialPosition.coords.longitude }
      : null),
    [tracking.position, initialPosition],
  );
  const first = points[0];
  const last = points[points.length - 1];
  const completed = initialPath !== undefined;
  const separateEnd = Boolean(first && last && points.length > 1 &&
    isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, last.lat, last.lng)));
  const startLabel = completed && !separateEnd ? "출발·도착" : "출발";
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script", googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });
  const hasCenteredOnUserRef = useRef(false);
  const isLiveMap = initialPath === undefined && walkPaths === undefined;
  const onLoad = useCallback((loaded: google.maps.Map) => setMap(loaded), []);
  const onUnmount = useCallback(() => {
    hasCenteredOnUserRef.current = false;
    setMap(null);
  }, []);

  useEffect(() => {
    if (!map || (initialPath === undefined && walkPaths === undefined)) return;
    const savedPoints = walkPaths ? walkPaths.flatMap(walk => splitWalkPath(walk.points).flat()) : points;
    if (savedPoints.length === 0) return;
    const start = savedPoints[0];
    if (savedPoints.some(point => isSegmentDistanceAcceptable(haversineKm(start.lat, start.lng, point.lat, point.lng)))) {
      const bounds = new google.maps.LatLngBounds();
      savedPoints.forEach(point => bounds.extend(point));
      map.fitBounds(bounds, 40);
    } else {
      map.setZoom(16);
      map.panTo(start);
    }
  }, [map, initialPath, walkPaths, points]);

  // 처음 위치를 받았을 때만 지도를 옮긴다. 이후에는 사용자가 지도를 자유롭게 움직이고 현위치 버튼으로 돌아온다.
  useEffect(() => {
    if (!map || !isLiveMap || !currentPosition || hasCenteredOnUserRef.current) return;
    map.setCenter(currentPosition);
    hasCenteredOnUserRef.current = true;
  }, [map, isLiveMap, currentPosition]);

  const handleMoveToCurrentLocation = () => {
    if (map && currentPosition) map.panTo(currentPosition);
  };

  if (loadError) return <View style={classStyle("map-view__error-container")}><Text style={classStyle("map-view__error-text")}>지도를 불러올 수 없습니다</Text></View>;
  if (!isLoaded) return <View style={classStyle("map-view__loading-container")}><Text style={classStyle("map-view__loading-text")}>지도 로딩 중...</Text></View>;
  return (
    <View style={classStyle("map-view__container")}>
      {isWalkMockEnabled() && isTracking ? <View style={classStyle("map-view__mock-badge")}><Text style={classStyle("map-view__mock-badge-text")}>시뮬레이션 GPS</Text></View> : null}
      <GoogleMap mapContainerClassName="map-view__google-map" center={points.length || walkPaths?.some(walk => walk.points.length) ? undefined : defaultCenter}
        zoom={16} onLoad={onLoad} onUnmount={onUnmount}
        options={{ zoomControl: true, streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}>
        {walkPaths === undefined ? <>
          {first ? <Marker position={first} title={startLabel} label={{ text: startLabel, color: colors.white, fontSize: "12px" }} options={{ zIndex: 2 }} /> : null}
          {completed && separateEnd && last ? <Marker position={last} title="도착" label={{ text: "도착", color: colors.white, fontSize: "12px" }} options={{ zIndex: 2 }} /> : null}
          {!completed && currentPosition && (!first || isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, currentPosition.lat, currentPosition.lng))) ? <Marker position={currentPosition} /> : null}
          {segments.map((segment, index) => segment.length > 1 ? <Polyline key={index} path={segment} options={{ strokeColor: colors.primary, strokeOpacity: 0.8, strokeWeight: 4 }} /> : null)}
        </> : walkPaths.map(walk => {
          const walkSegments = splitWalkPath(walk.points);
          const start = walkSegments[0]?.[0];
          return <Fragment key={walk.walkId}>
            {start ? <Marker position={start} title={`${walk.order}번째 산책 출발`}
              label={{ text: String(walk.order), color: colors.white }}
              icon={{ path: google.maps.SymbolPath.CIRCLE, fillColor: walk.color, fillOpacity: 1, strokeColor: colors.white, strokeWeight: 2, scale: 14 }} /> : null}
            {walkSegments.map((segment, index) => segment.length > 1 ? <Polyline key={index} path={segment} options={{ strokeColor: walk.color, strokeOpacity: 0.9, strokeWeight: 4 }} /> : null)}
          </Fragment>;
        })}
      </GoogleMap>
      {isLiveMap ? <MapLocateButton onPress={handleMoveToCurrentLocation} disabled={!currentPosition} /> : null}
    </View>
  );
}

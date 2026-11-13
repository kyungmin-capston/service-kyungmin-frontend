import { Fragment, useEffect, useState, useCallback, useRef } from "react";
import { View, Text } from "react-native";
import { GoogleMap, useJsApiLoader, Polyline, Marker } from "@react-google-maps/api";
import { colors } from "@/styles";
import { styles } from "@/styles/components/MapView.styles";
import type { WalkMapPath, WalkPathPoint } from "@/types/walk";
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

interface MapViewProps {
  isTracking: boolean;
  isWalkActive?: boolean;
  onDistanceUpdate?: (distance: number, path?: WalkPathPoint[]) => void;
  initialPath?: WalkPathPoint[];
  walkPaths?: WalkMapPath[];
  initialPosition?: GeolocationPosition;
}

const containerStyle = {
  width: "100%",
  height: "100%",
};

const defaultCenter = {
  lat: 37.5665,
  lng: 126.9780,
};

function toWalkPathPoint(position: GeolocationPosition): WalkPathPoint {
  return {
    lat: position.coords.latitude,
    lng: position.coords.longitude,
    timestamp: position.timestamp || Date.now(),
    accuracy: position.coords.accuracy ?? undefined,
  };
}

export function MapView({
  isTracking,
  isWalkActive = false,
  onDistanceUpdate,
  initialPath,
  walkPaths,
  initialPosition,
}: MapViewProps) {
  const [currentLocation, setCurrentLocation] = useState<MapCoord>(defaultCenter);
  const [path, setPath] = useState<MapCoord[]>([]);
  const [pathPoints, setPathPoints] = useState<WalkPathPoint[]>([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const wasWalkingRef = useRef(false);
  const resumePendingRef = useRef(false);
  const firstPathPoint = initialPath?.[0];
  const lastPathPoint = initialPath?.[initialPath.length - 1];
  const showEndMarker = Boolean(
    firstPathPoint &&
      lastPathPoint &&
      initialPath &&
      initialPath.length > 1 &&
      isSegmentDistanceAcceptable(
        haversineKm(
          firstPathPoint.lat,
          firstPathPoint.lng,
          lastPathPoint.lat,
          lastPathPoint.lng
        )
      )
  );

  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  const resetTrackingState = () => {
    setTotalDistance(0);
    setPath([]);
    setPathPoints([]);
  };

  const handleGpsPosition = useCallback(
    (position: GeolocationPosition) => {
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

      if (map) {
        map.panTo({ lat: newPoint.lat, lng: newPoint.lng });
      }
    },
    [map]
  );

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

  useWalkGpsTracking(isTracking, handleGpsPosition, initialPosition, isWalkActive);

  // initialPath로 저장된 경로 표시
  useEffect(() => {
    if (!initialPath || initialPath.length === 0) return;

    const mapped = initialPath.map((p) => ({ lat: p.lat, lng: p.lng }));
    setPath(mapped);
    setPathPoints(initialPath);
    const first = initialPath[0];
    const last = initialPath[initialPath.length - 1];
    const hasDistinctPathLocation = initialPath.some((point) =>
      isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, point.lat, point.lng))
    );
    if (isTracking) {
      setCurrentLocation({ lat: last.lat, lng: last.lng });
    }
    if (map) {
      if (!hasDistinctPathLocation) {
        map.setZoom(16);
        map.panTo({ lat: last.lat, lng: last.lng });
      } else {
        const bounds = new google.maps.LatLngBounds();
        mapped.forEach((point) => bounds.extend(point));
        map.fitBounds(bounds, 40);
      }
    }
  }, [initialPath, isTracking, map]);

  useEffect(() => {
    if (!map || walkPaths === undefined) return;
    const points = walkPaths.flatMap((walk) => walk.points);
    if (points.length === 0) return;
    const first = points[0];
    const hasDistinctLocation = points.some((point) =>
      isSegmentDistanceAcceptable(haversineKm(first.lat, first.lng, point.lat, point.lng))
    );
    if (hasDistinctLocation) {
      const bounds = new google.maps.LatLngBounds();
      points.forEach((point) => bounds.extend(point));
      map.fitBounds(bounds, 40);
    } else {
      map.setZoom(16);
      map.panTo(first);
    }
  }, [map, walkPaths]);

  useEffect(() => {
    onDistanceUpdate?.(totalDistance, pathPoints);
  }, [totalDistance, pathPoints, onDistanceUpdate]);

  const onLoad = useCallback((loadedMap: google.maps.Map) => {
    setMap(loadedMap);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  if (loadError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>지도를 불러올 수 없습니다</Text>
      </View>
    );
  }

  if (!isLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>지도 로딩 중...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, width: "100%", height: "100%" }}>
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
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={(initialPath && initialPath.length > 0) || walkPaths?.some((walk) => walk.points.length > 0) ? undefined : currentLocation}
      zoom={16}
      onLoad={onLoad}
      onUnmount={onUnmount}
      options={{
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      }}
    >
      {initialPath === undefined && walkPaths === undefined && <Marker position={currentLocation} />}

      {initialPath && initialPath.length > 0 && (
        <>
          <Marker
            position={{ lat: initialPath[0].lat, lng: initialPath[0].lng }}
            title="출발"
            label={{ text: "S", color: colors.white }}
            options={{ zIndex: 2 }}
          />
          {showEndMarker && lastPathPoint ? (
            <Marker
              position={{ lat: lastPathPoint.lat, lng: lastPathPoint.lng }}
              title="도착"
              label={{ text: "E", color: colors.white }}
              options={{ zIndex: 2 }}
            />
          ) : null}
        </>
      )}

      {walkPaths?.map((walk) => (
        <Fragment key={walk.walkId}>
          {walk.points.length > 0 ? (
            <Marker
              position={walk.points[0]}
              title={`${walk.order}번째 산책 출발`}
              label={{ text: String(walk.order), color: colors.white }}
              icon={{ path: google.maps.SymbolPath.CIRCLE, fillColor: walk.color, fillOpacity: 1, strokeColor: colors.white, strokeWeight: 2, scale: 14 }}
            />
          ) : null}
          {walk.points.length > 1 ? (
            <Polyline path={walk.points} options={{ strokeColor: walk.color, strokeOpacity: 0.9, strokeWeight: 4 }} />
          ) : null}
        </Fragment>
      ))}

      {walkPaths === undefined && path.length > 1 && (
        <Polyline
          path={path}
          options={{
            strokeColor: colors.primary,
            strokeOpacity: 0.8,
            strokeWeight: 4,
          }}
        />
      )}
    </GoogleMap>
    </View>
  );
}

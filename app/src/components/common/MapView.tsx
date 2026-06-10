import { useEffect, useState, useCallback } from "react";
import { View, Text } from "react-native";
import { GoogleMap, useJsApiLoader, Polyline, Marker } from "@react-google-maps/api";
import { colors } from "@/styles";
import { styles } from "@/styles/components/MapView.styles";

interface Location {
  lat: number;
  lng: number;
}

export interface WalkPathPoint {
  lat: number;
  lng: number;
  timestamp: number;
}

interface MapViewProps {
  isTracking: boolean;
  onDistanceUpdate?: (distance: number, path?: WalkPathPoint[]) => void;
  initialPath?: WalkPathPoint[];
}

const containerStyle = {
  width: "100%",
  height: "100%",
};

const defaultCenter = {
  lat: 37.5665,
  lng: 126.9780, // 서울시청 기본 위치
};

export function MapView({ isTracking, onDistanceUpdate, initialPath }: MapViewProps) {
  const [currentLocation, setCurrentLocation] = useState<Location>(defaultCenter);
  const [path, setPath] = useState<Location[]>([]);
  const [pathPoints, setPathPoints] = useState<WalkPathPoint[]>([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  // 두 지점 간 거리 계산 (Haversine formula)
  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // 지구 반지름 (km)
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }, []);

  // 현재 위치 추적
  useEffect(() => {
    if (!isTracking) return;

    let watchId: number;

    if (navigator.geolocation) {
      // 현재 위치 가져오기
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setCurrentLocation(newLocation);
          setPath([newLocation]);
          setPathPoints([{ ...newLocation, timestamp: Date.now() }]);

          // 지도 중심 이동
          if (map) {
            map.panTo(newLocation);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );

      // 위치 변경 감지
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          setPath((prevPath) => {
            const updatedPath = [...prevPath, newLocation];

            // 거리 계산
            if (prevPath.length > 0) {
              const lastLocation = prevPath[prevPath.length - 1];
              const distance = calculateDistance(
                lastLocation.lat,
                lastLocation.lng,
                newLocation.lat,
                newLocation.lng
              );

              const pathWithTimestamp = updatedPath.map((loc, idx) => ({
                ...loc,
                timestamp: Date.now() - (updatedPath.length - idx - 1) * 1000,
              }));
              setPathPoints(pathWithTimestamp);
              setTotalDistance((prevTotal) => prevTotal + distance);
            }

            return updatedPath;
          });

          setCurrentLocation(newLocation);

          // 지도 중심 이동
          if (map) {
            map.panTo(newLocation);
          }
        },
        (error) => {
          console.error("Error watching location:", error);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000,
        }
      );
    }

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isTracking, map, calculateDistance, onDistanceUpdate]);

  // If an initialPath is provided (e.g., when viewing a saved walk), populate the map
  useEffect(() => {
    if (!initialPath || initialPath.length === 0) return;

    const mapped = initialPath.map((p) => ({ lat: p.lat, lng: p.lng }));
    setPath(mapped);
    setPathPoints(initialPath);
    const last = initialPath[initialPath.length - 1];
    setCurrentLocation({ lat: last.lat, lng: last.lng });
    if (map) {
      map.panTo({ lat: last.lat, lng: last.lng });
    }
  }, [initialPath, map]);

  useEffect(() => {
    onDistanceUpdate?.(totalDistance, pathPoints);
  }, [totalDistance, pathPoints, onDistanceUpdate]);

  const onLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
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
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={currentLocation}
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
      {/* 현재 위치 마커 */}
      <Marker position={currentLocation} />

      {/* 시작/종료 마커 (initialPath가 있을 때) */}
      {initialPath && initialPath.length > 0 && (
        <>
          <Marker
            position={{ lat: initialPath[0].lat, lng: initialPath[0].lng }}
            title="출발"
            label={{ text: "S", color: colors.white }}
            options={{ zIndex: 2 }}
          />
          <Marker
            position={{ lat: initialPath[initialPath.length - 1].lat, lng: initialPath[initialPath.length - 1].lng }}
            title="도착"
            label={{ text: "E", color: colors.white }}
            options={{ zIndex: 2 }}
          />
        </>
      )}

      {/* 이동 경로 */}
      {path.length > 1 && (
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
  );
}

import { useEffect, useState, useCallback, useRef } from "react";
import { View, Text } from "react-native";
import { colors } from "@/styles";
import { styles } from "@/styles/components/MapView.styles";
import { useKakaoMaps } from "@/hooks/useKakaoMaps";

import type { WalkPathPoint } from "./MapView";

interface Location {
  lat: number;
  lng: number;
}

interface KakaoMapViewProps {
  isTracking: boolean;
  onDistanceUpdate?: (distance: number, path?: WalkPathPoint[]) => void;
  initialPath?: WalkPathPoint[];
}

const defaultCenter = {
  lat: 37.5665,
  lng: 126.978,
};

export function KakaoMapView({ isTracking, onDistanceUpdate, initialPath }: KakaoMapViewProps) {
  const appKey = import.meta.env.VITE_KAKAO_MAP_API_KEY || "";
  const { isLoaded, loadError } = useKakaoMaps(appKey);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const markerRef = useRef<kakao.maps.Marker | null>(null);
  const startMarkerRef = useRef<kakao.maps.Marker | null>(null);
  const endMarkerRef = useRef<kakao.maps.Marker | null>(null);
  const polylineRef = useRef<kakao.maps.Polyline | null>(null);

  const [currentLocation, setCurrentLocation] = useState<Location>(defaultCenter);
  const [path, setPath] = useState<Location[]>([]);
  const [, setTotalDistance] = useState(0);

  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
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

  // 지도 초기화 (컨테이너 DOM이 있어야 함)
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

      const marker = new window.kakao.maps.Marker({ position: center });
      marker.setMap(map);

      mapRef.current = map;
      markerRef.current = marker;

      // 숨겨진 상태에서 생성됐을 때 크기 보정
      map.relayout();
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
      markerRef.current = null;
      polylineRef.current = null;
      mapRef.current = null;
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

  // If an initialPath is provided, populate the map with it and add start/end markers
  useEffect(() => {
    if (!mapRef.current || !initialPath || initialPath.length === 0) return;

    const linePath = initialPath.map((p) => new window.kakao.maps.LatLng(p.lat, p.lng));

    // polyline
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

    if (endMarkerRef.current) {
      endMarkerRef.current.setPosition(lastLatLng);
    } else {
      endMarkerRef.current = new window.kakao.maps.Marker({ position: lastLatLng, title: "도착" });
      endMarkerRef.current.setMap(mapRef.current);
    }

    mapRef.current.panTo(lastLatLng);
  }, [initialPath]);

  // If an initialPath is provided, populate the map with it
  useEffect(() => {
    if (!initialPath || initialPath.length === 0) return;
    const mapped = initialPath.map((p) => ({ lat: p.lat, lng: p.lng }));
    setPath(mapped);
    const last = initialPath[initialPath.length - 1];
    setCurrentLocation({ lat: last.lat, lng: last.lng });
  }, [initialPath]);

  // GPS 추적
  useEffect(() => {
    if (!isTracking) return;

    let watchId: number;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setCurrentLocation(newLocation);
          setPath([newLocation]);
        },
        (error) => console.error("Error getting location:", error)
      );

      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          setPath((prevPath) => {
            const updatedPath = [...prevPath, newLocation];

            if (prevPath.length > 0) {
              const lastLocation = prevPath[prevPath.length - 1];
              const distance = calculateDistance(
                lastLocation.lat,
                lastLocation.lng,
                newLocation.lat,
                newLocation.lng
              );

              setTotalDistance((prev) => {
                const newTotal = prev + distance;
                const pathWithTimestamp = updatedPath.map((loc, idx) => ({
                  ...loc,
                  timestamp: Date.now() - (updatedPath.length - idx - 1) * 1000,
                }));
                onDistanceUpdate?.(newTotal, pathWithTimestamp);
                return newTotal;
              });
            }

            return updatedPath;
          });

          setCurrentLocation(newLocation);
        },
        (error) => console.error("Error watching location:", error),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
      );
    }

    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isTracking, calculateDistance, onDistanceUpdate]);

  if (loadError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>카카오맵을 불러올 수 없습니다</Text>
        <Text style={[styles.errorText, { marginTop: 8, textAlign: "center", paddingHorizontal: 16 }]}>
          {loadError}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, width: "100%", height: "100%", minHeight: 200 }}>
      {!isLoaded && (
        <View style={[styles.loadingContainer, { position: "absolute", inset: 0, zIndex: 1 }]}>
          <Text style={styles.loadingText}>지도 로딩 중...</Text>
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

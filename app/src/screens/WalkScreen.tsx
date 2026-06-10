import { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useLocation, useNavigate } from "react-router";
import { Play, Pause } from "lucide-react";
import type { PetDTO } from "@/services/petServices";
import { createUserPetWalk } from "@/services";
import { styles } from "@/styles/screens/WalkScreen.styles";
import { colors } from "@/styles";
import { KakaoMapView, MapView, StatCard } from "@/components/common";
import { getUserPets } from "@/services/petServices";
import { getCurrentUserId } from "@/utils/authStorage";

export function WalkScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pet } = (location.state ?? {}) as { pet?: PetDTO };
  const [isWalking, setIsWalking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [distance, setDistance] = useState(0);
  const [startTime, setStartTime] = useState<string>("");
  const [path, setPath] = useState<Array<{ lat: number; lng: number; timestamp: number }>>([]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isWalking && !isPaused) {
      interval = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWalking, isPaused]);

  const handleDistanceUpdate = useCallback((newDistance: number, newPath?: Array<{ lat: number; lng: number; timestamp: number }>) => {
    setDistance(newDistance);
    if (newPath) {
      setPath(newPath);
    }
  }, []);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStop = async () => {
    setIsWalking(false);
    setIsPaused(false);

    const start = startTime || new Date(Date.now() - duration * 1000).toISOString();
    const end = new Date().toISOString();
    const distanceMeters = Math.max(0, Math.round(distance * 1000));
    const averageSpeed =
      duration > 0 ? Math.max(0, Math.round(distance / (duration / 3600))) : 0;

    let saved = false;
    try {
      let petToUse = pet;
      if (!petToUse?.id) {
        // Try to fallback to user's first pet
        try {
          const userId = getCurrentUserId();
          const res = await getUserPets(userId);
          const petList = res.data ?? [];
          if (petList.length > 0) {
            petToUse = petList[0];
          }
        } catch (err) {
          // ignore fallback errors
        }
      }

      if (petToUse?.id) {
        await createUserPetWalk({
          petId: petToUse.id,
          distance: distanceMeters,
          averageSpeed,
          startAt: start,
          endAt: end,
          path,
        });
        saved = true;
      } else {
        console.warn("handleStop: no pet available, skipping save.");
      }
    } catch (err) {
      console.error("Failed to save walk on stop:", err);
    }

    navigate("/walk-result", {
      state: {
        duration,
        distance: distance.toFixed(2),
        path,
        startTime,
        pet,
        saved,
      },
    });
  };

  const handleTogglePause = () => {
    setIsPaused((prev) => !prev);
  };

  const handleStartWalk = () => {
    setIsWalking(true);
    setStartTime(new Date().toISOString());
    setDuration(0);
    setDistance(0);
    setPath([]);
  };

  const handleNavigateToHistory = () => {
    navigate("/walk-history");
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>산책</Text>
      </View>

      {/* Stats - Moved to top */}
      <View style={styles.statsContainer}>
        <StatCard label="시간" value={formatTime(duration)} />
        <StatCard label="거리" value={`${distance.toFixed(2)} km`} />
        <StatCard
          label="속도"
          value={duration > 0 ? `${(distance / (duration / 3600)).toFixed(1)} km/h` : "0.0 km/h"}
        />
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        {import.meta.env.VITE_KAKAO_MAP_API_KEY ? (
          <KakaoMapView
            isTracking={isWalking && !isPaused}
            onDistanceUpdate={handleDistanceUpdate}
          />
        ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
          <MapView isTracking={isWalking && !isPaused} onDistanceUpdate={handleDistanceUpdate} />
        ) : (
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapText}>🗺️ 지도 기능</Text>
            <Text style={styles.mapSubTextCentered}>
              app/.env에 카카오맵 API 키를 설정하세요
            </Text>
            <Text style={styles.mapSubTextSmall}>
              VITE_KAKAO_MAP_API_KEY=00b81a1311c71cc58fab5970162c516f
            </Text>
            <Text style={styles.mapSubTextSmall}>
              📖 KAKAO_MAP_SETUP.md 참고
            </Text>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        {!isWalking ? (
          <TouchableOpacity
            style={styles.startButton}
            onPress={handleStartWalk}
          >
            <Play size={32} color={colors.white} fill={colors.white} />
            <Text style={styles.startButtonText}>산책 시작</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.activeControls}>
            <TouchableOpacity
              style={styles.pauseButton}
              onPress={handleTogglePause}
            >
              {isPaused ? (
                <Play size={24} color={colors.primary} fill={colors.primary} />
              ) : (
                <Pause size={24} color={colors.primary} />
              )}
              <Text style={styles.pauseButtonText}>
                {isPaused ? "다시 시작" : "일시정지"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stopButton} onPress={handleStop}>
              <Text style={styles.stopButtonText}>종료</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Walk History Button */}
        {!isWalking && duration === 0 && (
          <TouchableOpacity
            style={styles.historyButton}
            onPress={handleNavigateToHistory}
          >
            <Text style={styles.historyButtonText}>산책 기록 보기</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
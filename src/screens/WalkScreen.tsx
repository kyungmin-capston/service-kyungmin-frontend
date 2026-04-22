import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useNavigate } from "react-router";
import { Play, Pause, MapPin } from "lucide-react";
import { styles } from "../styles/screens/WalkScreen.styles";
import { colors } from "../styles/colors";

export function WalkScreen() {
  const navigate = useNavigate();
  const [isWalking, setIsWalking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWalking && !isPaused) {
      interval = setInterval(() => {
        setDuration((prev) => prev + 1);
        setDistance((prev) => prev + Math.random() * 0.005); // Simulate distance
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWalking, isPaused]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStop = () => {
    setIsWalking(false);
    setIsPaused(false);
    navigate("/walk-result", {
      state: { duration, distance: distance.toFixed(2) },
    });
  };

  const handleTogglePause = () => {
    setIsPaused((prev) => !prev);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>산책</Text>
      </View>

      {/* Stats - Moved to top */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{formatTime(duration)}</Text>
          <Text style={styles.statLabel}>시간</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{`${distance.toFixed(2)} km`}</Text>
          <Text style={styles.statLabel}>거리</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {duration > 0 ? `${(distance / (duration / 3600)).toFixed(1)} km/h` : "0.0 km/h"}
          </Text>
          <Text style={styles.statLabel}>속도</Text>
        </View>
      </View>

      {/* Map Placeholder */}
      <View style={styles.mapContainer}>
        <MapPin size={48} color={colors.primary} />
        <Text style={styles.mapText}>지도 영역</Text>
        <Text style={styles.mapSubText}>실제로는 지도 API를 연동합니다</Text>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        {!isWalking ? (
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => setIsWalking(true)}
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
                <Play size={24} color={colors.primary} fill="#FF6B6B" />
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
            onPress={() => navigate("/walk-history")}
          >
            <Text style={styles.historyButtonText}>산책 기록 보기</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
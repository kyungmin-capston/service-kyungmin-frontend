import { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigate } from "react-router";
import { Play, Pause, MapPin } from "lucide-react";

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
        <MapPin size={48} color="#FF6B6B" />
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
            <Play size={32} color="#ffffff" fill="#ffffff" />
            <Text style={styles.startButtonText}>산책 시작</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.activeControls}>
            <TouchableOpacity
              style={styles.pauseButton}
              onPress={handleTogglePause}
            >
              {isPaused ? (
                <Play size={24} color="#FF6B6B" fill="#FF6B6B" />
              ) : (
                <Pause size={24} color="#FF6B6B" />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    padding: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  mapContainer: {
    flex: 1,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    margin: 16,
    borderRadius: 16,
  },
  mapText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#666",
    marginTop: 16,
  },
  mapSubText: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  controlsContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  startButton: {
    backgroundColor: "#FF6B6B",
    borderRadius: 24,
    paddingVertical: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  startButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
  },
  activeControls: {
    flexDirection: "row",
    gap: 12,
  },
  pauseButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 24,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderWidth: 2,
    borderColor: "#FF6B6B",
  },
  pauseButtonText: {
    color: "#FF6B6B",
    fontSize: 16,
    fontWeight: "600",
  },
  stopButton: {
    flex: 1,
    backgroundColor: "#FF6B6B",
    borderRadius: 24,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  stopButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  historyButton: {
    backgroundColor: "#FF6B6B",
    borderRadius: 24,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  historyButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
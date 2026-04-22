import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, Clock, MapPin, TrendingUp, Award } from "lucide-react";

export function WalkResultScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const { duration, distance } = location.state || { duration: 0, distance: "0.00" };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const avgSpeed = duration > 0 ? (parseFloat(distance) / (duration / 3600)).toFixed(1) : "0.0";
  const calories = Math.floor(parseFloat(distance) * 50); // Simple calculation

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate("/walk")}
        >
          <ArrowLeft size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>산책 결과</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Completion Badge */}
        <View style={styles.completionSection}>
          <View style={styles.badge}>
            <Award size={64} color="#FF6B6B" strokeWidth={1.5} />
          </View>
          <Text style={styles.completionTitle}>산책 완료!</Text>
          <Text style={styles.completionSubtitle}>
            오늘도 즐거운 산책이었습니다
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Clock size={24} color="#FF6B6B" />
            </View>
            <Text style={styles.statLabel}>시간</Text>
            <Text style={styles.statValue}>{formatTime(duration)}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <MapPin size={24} color="#4CAF50" />
            </View>
            <Text style={styles.statLabel}>거리</Text>
            <Text style={styles.statValue}>{`${distance} km`}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <TrendingUp size={24} color="#2196F3" />
            </View>
            <Text style={styles.statLabel}>평균 속도</Text>
            <Text style={styles.statValue}>{`${avgSpeed} km/h`}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Award size={24} color="#FF9800" />
            </View>
            <Text style={styles.statLabel}>소모 칼로리</Text>
            <Text style={styles.statValue}>{`${calories} kcal`}</Text>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>산책 요약</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>산책 날짜</Text>
            <Text style={styles.summaryValue}>2026년 4월 17일</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>산책 시간</Text>
            <Text style={styles.summaryValue}>{formatTime(duration)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>이동 거리</Text>
            <Text style={styles.summaryValue}>{`${distance} km`}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigate("/walk-history")}
        >
          <Text style={styles.historyButtonText}>산책 기록 보기</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => navigate("/walk")}
        >
          <Text style={styles.doneButtonText}>완료</Text>
        </TouchableOpacity>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  content: {
    flex: 1,
  },
  completionSection: {
    backgroundColor: "#ffffff",
    alignItems: "center",
    paddingVertical: 40,
    marginBottom: 16,
  },
  badge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FFF4F4",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  completionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  completionSubtitle: {
    fontSize: 14,
    color: "#999",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    padding: 16,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F8F9FA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
  },
  summaryCard: {
    backgroundColor: "#ffffff",
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  summaryLabel: {
    fontSize: 14,
    color: "#666",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
  },
  historyButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#FF6B6B",
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: "center",
  },
  historyButtonText: {
    color: "#FF6B6B",
    fontSize: 16,
    fontWeight: "700",
  },
  doneButton: {
    flex: 1,
    backgroundColor: "#FF6B6B",
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: "center",
  },
  doneButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
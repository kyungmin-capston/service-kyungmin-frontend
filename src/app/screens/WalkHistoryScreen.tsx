import { useState, useMemo } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useNavigate } from "react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";

export function WalkHistoryScreen() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(6);

  // Generate 30 days of walk data (only once)
  const walkDays = useMemo(() => {
    const data = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const walkDistance = Math.random() > 0.3 ? Math.random() * 3 : 0;
      data.push({
        day: i === 0 ? `${month}/${day}` : "",
        date: day,
        month: month,
        walkDistance: walkDistance,
        isToday: i === 0,
      });
    }
    return data;
  }, []);

  const maxDistance = Math.max(...walkDays.map(d => d.walkDistance));

  const selectedDayData = walkDays.find(d => d.date === selectedDate);
  const selectedDistance = selectedDayData?.walkDistance || 0;
  const selectedTime = selectedDistance > 0 ? Math.round(selectedDistance * 15) : 0;

  const getAIAnalysis = () => {
    if (selectedDistance === 0) {
      return "이날은 산책 기록이 없어요. 반려견과 함께 밖에 나가서 신선한 공기를 마시며 산책해보세요!";
    }
    if (selectedDistance > 2) {
      return "오늘은 정말 활발하게 산책했어요! 이런 활동량을 유지하면 건강에 아주 좋답니다. 반려견도 분명 즐거운 시간을 보냈을 거예요!";
    }
    if (selectedDistance > 1) {
      return "적당한 산책량이에요! 규칙적으로 이 정도 산책을 계속하면 반려견의 건강과 행복에 큰 도움이 됩니다.";
    }
    return "짧은 산책이었지만 좋은 시작이에요! 날씨가 좋은 날엔 조금 더 길게 산책해보는 건 어떨까요?";
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate("/walk")}
        >
          <ArrowLeft size={24} color="#ffffff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" }}
            style={styles.headerAvatar}
          />
          <Text style={styles.headerTitle}>멍멍이 산책</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {/* Week Calendar */}
        <View style={styles.calendarSection}>
          <Text style={styles.sectionTitle}>산책 기록</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.weekScrollContainer}
          >
            {walkDays.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayBox,
                  selectedDate === item.date && styles.dayBoxActive,
                ]}
                onPress={() => setSelectedDate(item.date)}
              >
                {/* Walk distance bar */}
                <View style={styles.barContainer}>
                  {item.walkDistance > 0 ? (
                    <View
                      style={[
                        styles.walkBar,
                        {
                          height: Math.max((item.walkDistance / maxDistance) * 40, 8),
                        },
                        selectedDate === item.date ? styles.walkBarActive : null,
                      ]}
                    />
                  ) : null}
                </View>
                {/* Date info */}
                <View style={styles.dateInfo}>
                  {item.day ? (
                    <Text style={[styles.dayText, selectedDate === item.date ? styles.dayTextActive : null]}>
                      {item.day}
                    </Text>
                  ) : null}
                  <Text style={[styles.dateText, selectedDate === item.date ? styles.dateTextActive : null]}>
                    {item.date}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Stats Summary */}
        <View style={styles.summarySection}>
          <Text style={styles.sectionTitle}>산책 요약</Text>
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {selectedDistance > 0 ? `${selectedDistance.toFixed(1)}km` : "0.0km"}
              </Text>
              <Text style={styles.statLabel}>이동 거리</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {selectedTime > 0 ? `${selectedTime}분` : "0분"}
              </Text>
              <Text style={styles.statLabel}>산책 시간</Text>
            </View>
          </View>
        </View>

        {/* AI Analysis */}
        <View style={styles.aiSection}>
          <View style={styles.aiHeader}>
            <MessageCircle size={24} color="#333" />
            <Text style={styles.aiTitle}>AI 분석 결과</Text>
          </View>
          <View style={styles.aiContent}>
            <Text style={styles.aiText}>{getAIAnalysis()}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFEF0",
  },
  header: {
    backgroundColor: "#2B2B2B",
    paddingTop: 44,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5E5E5",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
  },
  scrollContainer: {
    flex: 1,
  },
  calendarSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  weekScrollContainer: {
    backgroundColor: "#F0F0F0",
    borderRadius: 12,
    padding: 8,
    gap: 8,
    paddingHorizontal: 12,
  },
  dayBox: {
    backgroundColor: "#E5E5E5",
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "flex-end",
    minWidth: 50,
    minHeight: 90,
  },
  dayBoxActive: {
    backgroundColor: "#8B7355",
  },
  barContainer: {
    height: 50,
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: 8,
  },
  walkBar: {
    width: 4,
    backgroundColor: "#333",
    borderRadius: 2,
  },
  walkBarActive: {
    backgroundColor: "#ffffff",
  },
  dateInfo: {
    alignItems: "center",
    gap: 2,
  },
  dayText: {
    fontSize: 10,
    color: "#666",
  },
  dayTextActive: {
    color: "#ffffff",
  },
  dateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  dateTextActive: {
    color: "#ffffff",
  },
  summarySection: {
    padding: 16,
    paddingTop: 0,
  },
  statsCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#333",
  },
  statLabel: {
    fontSize: 14,
    color: "#999",
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: "#E5E5E5",
  },
  aiSection: {
    padding: 16,
    paddingTop: 8,
  },
  aiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  aiContent: {
    backgroundColor: "#FFF9E6",
    borderRadius: 12,
    padding: 16,
  },
  aiText: {
    fontSize: 14,
    lineHeight: 22,
    color: "#333",
  },
});

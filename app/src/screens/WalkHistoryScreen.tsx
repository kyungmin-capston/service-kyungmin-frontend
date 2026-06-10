import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";
import type { DailyWalkSummary } from "@/types/walk";
import type { PetDTO } from "@/services/petServices";
import { getUserPetWalksByPetId } from "@/services/walkServices";
import { getUserPets } from "@/services/petServices";
import { getCurrentUserId } from "@/utils/authStorage";
import { aggregateWalksByDate, filterWalksByMonth } from "@/utils/walkHistory";
import { styles } from "@/styles/screens/WalkHistoryScreen.styles";
import { colors } from "@/styles";

export function WalkHistoryScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pet: routePet } = (location.state ?? {}) as { pet?: PetDTO };
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today.getDate());
  const [currentYear] = useState(today.getFullYear());
  const [currentMonth] = useState(today.getMonth() + 1);
  const [walkDays, setWalkDays] = useState<DailyWalkSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMonthlyData();
  }, [currentYear, currentMonth, routePet?.id]);

  const resolvePetId = async (): Promise<number | undefined> => {
    if (routePet?.id) return routePet.id;
    try {
      const userId = getCurrentUserId();
      const res = await getUserPets(userId);
      const petList = res.data ?? [];
      return petList.length > 0 ? petList[0].id : undefined;
    } catch {
      return undefined;
    }
  };

  const loadMonthlyData = async () => {
    setLoading(true);
    try {
      const petId = await resolvePetId();
      if (!petId) {
        setWalkDays([]);
        return;
      }

      const res = await getUserPetWalksByPetId(petId);
      const monthWalks = filterWalksByMonth(res.data ?? [], currentYear, currentMonth);
      setWalkDays(aggregateWalksByDate(monthWalks));
    } catch (err) {
      console.error("Failed to load walk history:", err);
      setWalkDays([]);
    } finally {
      setLoading(false);
    }
  };

  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const date = new Date(currentYear, currentMonth - 1, i + 1);
    const dateStr = date.toISOString().split("T")[0];
    const walkData = walkDays.find((d) => d.date === dateStr);

    return {
      day: i === today.getDate() - 1 && currentMonth === today.getMonth() + 1 ? `${currentMonth}/${i + 1}` : "",
      date: i + 1,
      month: currentMonth,
      walkDistance: walkData?.totalDistance || 0,
      isToday: i === today.getDate() - 1 && currentMonth === today.getMonth() + 1,
      walkData,
    };
  });

  const maxDistance = Math.max(...calendarDays.map((d) => d.walkDistance), 1);

  const selectedDayData = calendarDays.find((d) => d.date === selectedDate);
  const selectedDistance = selectedDayData?.walkDistance || 0;
  const selectedTime = selectedDayData?.walkData?.totalDuration || 0;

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
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate("/walk", { state: { pet: routePet } })}
        >
          <ArrowLeft size={24} color={colors.white} />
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
        <View style={styles.calendarSection}>
          <Text style={styles.sectionTitle}>산책 기록</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.weekScrollContainer}
          >
            {loading ? (
              <Text style={styles.loadingText}>로딩 중...</Text>
            ) : (
              calendarDays.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayBox,
                    selectedDate === item.date && styles.dayBoxActive,
                  ]}
                  onPress={() => setSelectedDate(item.date)}
                >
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
              ))
            )}
          </ScrollView>
        </View>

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
                {selectedTime > 0 ? `${Math.floor(selectedTime / 60)}분` : "0분"}
              </Text>
              <Text style={styles.statLabel}>산책 시간</Text>
            </View>
          </View>
        </View>

        <View style={styles.aiSection}>
          <View style={styles.aiHeader}>
            <MessageCircle size={24} color={colors.textPrimary} />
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

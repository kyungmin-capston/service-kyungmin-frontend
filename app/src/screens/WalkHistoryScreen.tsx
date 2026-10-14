import { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import type { PetWalkSummaryResponseDTO } from "@/types/walk";
import type { PetDTO } from "@/services/petServices";
import { getUserPetWalkSummary } from "@/services/walkServices";
import { getUserPets } from "@/services/petServices";
import { getCurrentUserId } from "@/utils/authStorage";
import {
  formatEstimatedCalories,
  formatWalkDistanceKm,
  formatWalkDuration,
  toDailyWalkSummary,
  toLocalDateKey,
} from "@/utils/walkHistory";
import { styles } from "@/styles/screens/WalkHistoryScreen.styles";
import { colors } from "@/styles";

export function WalkHistoryScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pet: routePet } = (location.state ?? {}) as { pet?: PetDTO };
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today.getDate());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth() + 1);
  const [summary, setSummary] = useState<PetWalkSummaryResponseDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    const loadMonthlyData = async () => {
      setLoading(true);
      setErrorMessage(null);
      setSummary(null);

      try {
        let petId = routePet?.id;
        if (!petId) {
          const userId = getCurrentUserId();
          const petsResponse = await getUserPets(userId);
          petId = (petsResponse.data ?? [])[0]?.id;
        }

        if (!petId) {
          if (active) {
            setErrorMessage("산책 기록을 확인할 반려동물 정보가 없습니다.");
          }
          return;
        }

        const response = await getUserPetWalkSummary(petId, currentYear, currentMonth);
        if (active) {
          setSummary(response.data);
        }
      } catch (error) {
        console.error("Failed to load walk summary:", error);
        if (active) {
          setErrorMessage("산책 기록을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadMonthlyData();

    return () => {
      active = false;
    };
  }, [currentYear, currentMonth, routePet?.id, reloadToken]);

  const changeMonth = (offset: number) => {
    const nextMonth = new Date(currentYear, currentMonth - 1 + offset, 1);
    const nextYear = nextMonth.getFullYear();
    const nextMonthNumber = nextMonth.getMonth() + 1;
    const isCurrentMonth =
      nextYear === today.getFullYear() && nextMonthNumber === today.getMonth() + 1;

    setCurrentYear(nextYear);
    setCurrentMonth(nextMonthNumber);
    setSelectedDate(isCurrentMonth ? today.getDate() : 1);
  };

  const walkDays = (summary?.dailySummaries ?? []).map(toDailyWalkSummary);
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = toLocalDateKey(currentYear, currentMonth, dayNum);
    const walkData = walkDays.find((day) => day.date === dateStr);
    const isToday =
      dayNum === today.getDate() &&
      currentMonth === today.getMonth() + 1 &&
      currentYear === today.getFullYear();

    return {
      day: isToday ? `${currentMonth}/${dayNum}` : "",
      date: dayNum,
      walkDistance: walkData?.totalDistance ?? 0,
      walkData,
    };
  });

  const maxDistance = Math.max(...calendarDays.map((day) => day.walkDistance), 1);
  const selectedDayData = calendarDays.find((day) => day.date === selectedDate)?.walkData;
  const selectedDistance = selectedDayData?.totalDistance ?? 0;
  const selectedTime = selectedDayData?.totalDuration ?? 0;
  const monthlyDistance = Math.max(0, summary?.totalDistanceMeters ?? 0) / 1000;
  const monthlyDuration = Math.max(0, summary?.totalDurationSeconds ?? 0);
  const monthlyAverageSpeed = Math.max(0, summary?.averageSpeedKmh ?? 0);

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
          <View style={styles.monthHeader}>
            <Text style={styles.monthSectionTitle}>산책 기록</Text>
            <View style={styles.monthControls}>
              <TouchableOpacity
                style={styles.monthButton}
                onPress={() => changeMonth(-1)}
                accessibilityLabel="이전 달"
              >
                <ChevronLeft size={20} color={colors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.monthLabel}>{`${currentYear}년 ${currentMonth}월`}</Text>
              <TouchableOpacity
                style={styles.monthButton}
                onPress={() => changeMonth(1)}
                accessibilityLabel="다음 달"
              >
                <ChevronRight size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          {loading ? (
            <Text style={styles.loadingText}>로딩 중...</Text>
          ) : errorMessage ? (
            <View style={styles.statusCard}>
              <Text style={styles.errorText}>{errorMessage}</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => setReloadToken((value) => value + 1)}
              >
                <Text style={styles.retryButtonText}>다시 시도</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.weekScrollContainer}
              >
                {calendarDays.map((item) => (
                  <TouchableOpacity
                    key={item.date}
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
                            { height: Math.max((item.walkDistance / maxDistance) * 40, 8) },
                            selectedDate === item.date ? styles.walkBarActive : null,
                          ]}
                        />
                      ) : null}
                    </View>
                    <View style={styles.dateInfo}>
                      {item.day ? (
                        <Text
                          style={[
                            styles.dayText,
                            selectedDate === item.date ? styles.dayTextActive : null,
                          ]}
                        >
                          {item.day}
                        </Text>
                      ) : null}
                      <Text
                        style={[
                          styles.dateText,
                          selectedDate === item.date ? styles.dateTextActive : null,
                        ]}
                      >
                        {item.date}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {summary?.walkCount === 0 ? (
                <Text style={styles.emptyText}>이 달에는 산책 기록이 없어요.</Text>
              ) : null}
            </>
          )}
        </View>

        {!loading && !errorMessage ? (
          <>
            <View style={styles.summarySection}>
              <Text style={styles.sectionTitle}>
                {`월간 산책 요약 (총 ${summary?.walkCount ?? 0}회)`}
              </Text>
              <View style={styles.statsCard}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{formatWalkDistanceKm(monthlyDistance)}</Text>
                  <Text style={styles.statLabel}>총 이동 거리</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{formatWalkDuration(monthlyDuration)}</Text>
                  <Text style={styles.statLabel}>총 산책 시간</Text>
                </View>
              </View>
              <View style={[styles.statsCard, styles.secondaryStatsCard]}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{`${monthlyAverageSpeed.toFixed(1)} km/h`}</Text>
                  <Text style={styles.statLabel}>평균 속도</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {formatEstimatedCalories(summary?.estimatedCaloriesKcal)}
                  </Text>
                  <Text style={styles.statLabel}>예상 소모 칼로리</Text>
                </View>
              </View>
            </View>

            <View style={styles.summarySection}>
              <Text style={styles.sectionTitle}>{`${currentMonth}월 ${selectedDate}일 요약`}</Text>
              <View style={styles.statsCard}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{formatWalkDistanceKm(selectedDistance)}</Text>
                  <Text style={styles.statLabel}>이동 거리</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{formatWalkDuration(selectedTime)}</Text>
                  <Text style={styles.statLabel}>산책 시간</Text>
                </View>
              </View>
              <View style={[styles.statsCard, styles.secondaryStatsCard]}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{selectedDayData?.walkCount ?? 0}</Text>
                  <Text style={styles.statLabel}>산책 횟수</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {formatEstimatedCalories(selectedDayData?.totalCalories)}
                  </Text>
                  <Text style={styles.statLabel}>예상 소모 칼로리</Text>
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
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

import { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, MessageCircle, PawPrint } from "lucide-react";
import type { PetWalkDailySummaryDTO, UserPetWalkDTO } from "@/types/walk";
import type { PetDTO } from "@/services/petServices";
import { getUserPetWalksByPetId, getUserPetWalkSummary } from "@/services/walkServices";
import { getUserPets } from "@/services/petServices";
import { getCurrentUserId } from "@/utils/authStorage";
import { toImageDisplayUrl } from "@/utils/imageUrl";
import {
  formatEstimatedCalories,
  formatWalkDistanceKm,
  formatWalkDuration,
  formatWalkStartTime,
  getWalkDateKey,
  getWalkDistanceBarHeight,
  getWalkDurationSeconds,
  getWalkLevelDisplay,
  toDailyWalkSummary,
  toLocalDateKey,
} from "@/utils/walkHistory";
import { styles } from "@/styles/screens/WalkHistoryScreen.styles";
import { colors } from "@/styles";

export function WalkHistoryScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pet: routePet, historyDate } = (location.state ?? {}) as {
    pet?: PetDTO;
    historyDate?: string;
  };
  const today = new Date();
  const restoredDate = historyDate && /^\d{4}-\d{2}-\d{2}$/.test(historyDate)
    ? new Date(`${historyDate}T00:00:00`)
    : today;
  const initialDate = !Number.isNaN(restoredDate.getTime()) &&
    toLocalDateKey(restoredDate.getFullYear(), restoredDate.getMonth() + 1, restoredDate.getDate()) === historyDate &&
    restoredDate <= today ? restoredDate : today;
  const [selectedDate, setSelectedDate] = useState(initialDate.getDate());
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth() + 1);
  const [dailySummaries, setDailySummaries] = useState<PetWalkDailySummaryDTO[]>([]);
  const [resolvedPet, setResolvedPet] = useState<PetDTO | null>(null);
  const selectedPet = routePet ?? resolvedPet;
  const [walks, setWalks] = useState<UserPetWalkDTO[]>([]);
  const [walksPetId, setWalksPetId] = useState<number | null>(null);
  const [walksLoading, setWalksLoading] = useState(true);
  const [walksError, setWalksError] = useState(false);
  const [walksReloadToken, setWalksReloadToken] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const calendarScrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    // 월이나 반려동물이 바뀐 뒤 도착한 응답은 현재 화면에 반영하지 않는다.
    let active = true;

    const loadMonthlyData = async () => {
      setLoading(true);
      setErrorMessage(null);
      setDailySummaries([]);

      try {
        let petId = routePet?.id;
        if (!petId) {
          const userId = getCurrentUserId();
          const petsResponse = await getUserPets(userId);
          const pet = (petsResponse.data ?? [])[0];
          petId = pet?.id;
          if (active) setResolvedPet(pet ?? null);
        }

        if (!petId) {
          if (active) {
            setErrorMessage("산책 기록을 확인할 반려동물 정보가 없습니다.");
          }
          return;
        }

        const response = await getUserPetWalkSummary(petId, currentYear, currentMonth);
        if (!Array.isArray(response.data)) {
          throw new Error("Unexpected walk summary response");
        }
        if (active) {
          setDailySummaries(response.data);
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
    if (
      nextYear > today.getFullYear() ||
      (nextYear === today.getFullYear() && nextMonthNumber > today.getMonth() + 1)
    ) return;
    const isCurrentMonth =
      nextYear === today.getFullYear() && nextMonthNumber === today.getMonth() + 1;

    setLoading(true);
    setDailySummaries([]);
    setCurrentYear(nextYear);
    setCurrentMonth(nextMonthNumber);
    setSelectedDate(isCurrentMonth ? today.getDate() : 1);
  };

  const walkDays = dailySummaries.map(toDailyWalkSummary);
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const isCurrentMonth =
    currentYear === today.getFullYear() && currentMonth === today.getMonth() + 1;
  const visibleDayCount = isCurrentMonth ? today.getDate() : daysInMonth;

  useEffect(() => {
    setSelectedDate((day) => Math.min(Math.max(day, 1), visibleDayCount));
  }, [visibleDayCount]);

  // 월별 데이터가 표시될 때만 선택 날짜를 화면 안으로 가져온다. 날짜 탭에는 스크롤하지 않는다.
  useEffect(() => {
    if (!loading && !errorMessage) {
      calendarScrollRef.current?.scrollTo({ x: Math.max(0, (selectedDate - 2) * 52), animated: false });
    }
  }, [loading, errorMessage, currentYear, currentMonth]);

  const calendarDays = Array.from({ length: visibleDayCount }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = toLocalDateKey(currentYear, currentMonth, dayNum);
    const walkData = walkDays.find((day) => day.date === dateStr);
    const isToday = isCurrentMonth && dayNum === today.getDate();

    return {
      isToday,
      date: dayNum,
      walkDistance: Number.isFinite(walkData?.totalDistance)
        ? Math.max(0, walkData?.totalDistance ?? 0)
        : 0,
      walkData,
    };
  });

  const maxDistance = Math.max(0, ...calendarDays.map((day) => day.walkDistance));
  const hasVisibleWalks = calendarDays.some((day) => day.walkData != null);
  const selectedDayData = calendarDays.find((day) => day.date === selectedDate)?.walkData;
  const selectedDayLevel = getWalkLevelDisplay(selectedDayData?.intensityLevel);
  const selectedDistance = selectedDayData?.totalDistance ?? 0;
  const selectedTime = selectedDayData?.totalDuration ?? 0;
  const selectedDateKey = toLocalDateKey(currentYear, currentMonth, selectedDate);
  const selectedWalks = walksPetId === selectedPet?.id
    ? walks.filter((walk) => walk.petId === selectedPet.id && getWalkDateKey(walk) === selectedDateKey)
        .sort((a, b) => (a.startAt ?? "").localeCompare(b.startAt ?? "") || a.id - b.id)
    : [];
  const petImageUrl = toImageDisplayUrl(selectedPet?.petImage);

  // 날짜를 선택할 때마다 다시 요청하지 않고 반려동물별 목록을 화면에서 거른다.
  useEffect(() => {
    const petId = selectedPet?.id;
    if (!petId) return;
    let active = true;
    setWalks([]);
    setWalksPetId(null);
    setWalksLoading(true);
    setWalksError(false);

    void getUserPetWalksByPetId(petId).then((response) => {
      if (!Array.isArray(response.data)) throw new Error("Unexpected walk list response");
      if (active) {
        setWalks(response.data.filter((walk) => walk.petId === petId));
        setWalksPetId(petId);
      }
    }).catch((error) => {
      console.error("Failed to load pet walks:", error);
      if (active) setWalksError(true);
    }).finally(() => {
      if (active) setWalksLoading(false);
    });

    return () => { active = false; };
  }, [selectedPet?.id, walksReloadToken]);

  const getWalkFeedback = () => {
    if ((selectedDayData?.walkCount ?? 0) === 0) {
      return "반려견의 컨디션에 맞춰 실내 놀이 또는 노즈워크를 가볍게 즐겨보세요.";
    }
    if (selectedDistance === 0) {
      return "산책 기록은 있지만 이동 거리가 0m로 저장되었어요.";
    }
    if (selectedDistance > 2) {
      return "오늘은 산책으로 2km 넘게 이동했어요. 반려견의 컨디션을 살펴보며 충분히 쉬어주세요.";
    }
    if (selectedDistance > 1) {
      return "오늘은 산책으로 1km 넘게 이동했어요. 반려견의 컨디션에 맞춰 활동을 이어가 주세요.";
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
                disabled={isCurrentMonth}
                accessibilityLabel="다음 달"
                accessibilityState={{ disabled: isCurrentMonth }}
              >
                <ChevronRight size={20} color={isCurrentMonth ? colors.textTertiary : colors.textPrimary} />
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
                ref={calendarScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.weekScrollContainer}
              >
                {calendarDays.map((item) => (
                  <TouchableOpacity
                    key={item.date}
                    style={styles.dayColumn}
                    onPress={() => setSelectedDate(item.date)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedDate === item.date }}
                    accessibilityLabel={`${currentMonth}월 ${item.date}일`}
                  >
                    <View style={styles.barContainer}>
                      {item.walkDistance > 0 ? (
                        <View
                          style={[
                            styles.walkBar,
                            { height: getWalkDistanceBarHeight(item.walkDistance, maxDistance) },
                            { backgroundColor: getWalkLevelDisplay(item.walkData?.intensityLevel)?.color ?? colors.backgroundBeige },
                          ]}
                        />
                      ) : null}
                    </View>
                    <View style={[styles.dateBadge, selectedDate === item.date && styles.dateBadgeActive]}>
                      <Text
                        style={[
                          styles.dateText,
                          selectedDate === item.date ? styles.dateTextActive : null,
                        ]}
                      >
                        {item.date}
                      </Text>
                    </View>
                    <Text style={styles.todayLabel}>{item.isToday ? "오늘" : " "}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {!hasVisibleWalks ? (
                <Text style={styles.emptyText}>이 달에는 산책 기록이 없어요.</Text>
              ) : null}
            </>
          )}
        </View>

        {!loading && !errorMessage ? (
          <>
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
              {(selectedDayData?.walkCount ?? 0) > 0 ? (
                <Text style={styles.dailyIntensityText}>
                  일별 산책 강도: {selectedDayLevel?.label ?? "평가 없음"}
                </Text>
              ) : null}
            </View>

            <View style={styles.walkListSection}>
              <Text style={styles.sectionTitle}>상세 산책 기록</Text>
              {walksLoading ? (
                <Text style={styles.listStatusText}>산책 목록을 불러오는 중...</Text>
              ) : walksError ? (
                <View style={styles.statusCard}>
                  <Text style={styles.errorText}>산책 목록을 불러오지 못했습니다.</Text>
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={() => setWalksReloadToken((value) => value + 1)}
                  >
                    <Text style={styles.retryButtonText}>다시 시도</Text>
                  </TouchableOpacity>
                </View>
              ) : walksPetId !== selectedPet?.id ? (
                <Text style={styles.listStatusText}>산책 목록을 불러오는 중...</Text>
              ) : selectedWalks.length === 0 ? (
                <Text style={styles.listStatusText}>산책 기록이 없어요.</Text>
              ) : (
                <View style={styles.walkCards}>
                  {selectedWalks.map((walk) => {
                    const walkLevel = getWalkLevelDisplay(walk.level);
                    return (
                      <TouchableOpacity
                        key={walk.id}
                        style={styles.walkCard}
                        onPress={() => navigate(`/walk-result/${walk.id}`, {
                          state: { pet: selectedPet, historyDate: selectedDateKey },
                        })}
                        accessibilityRole="button"
                        accessibilityLabel={`${selectedPet?.petName ?? "반려동물"} 산책 ${formatWalkStartTime(walk.startAt)} 상세 보기`}
                      >
                        <View style={styles.walkCardHeader}>
                          {petImageUrl ? (
                            <Image source={{ uri: petImageUrl }} style={styles.walkPetImage} />
                          ) : (
                            <View style={styles.walkPetPlaceholder}>
                              <PawPrint size={20} color={colors.textSecondary} />
                            </View>
                          )}
                          <View style={styles.walkCardHeading}>
                            <Text style={styles.walkPetName} numberOfLines={1}>{selectedPet?.petName ?? "반려동물"}</Text>
                            <Text style={styles.walkStartTime}>{formatWalkStartTime(walk.startAt)}</Text>
                          </View>
                          {walkLevel ? (
                            <Text
                              style={[styles.walkLevelBadge, { color: walkLevel.color, borderColor: walkLevel.color }]}
                              accessibilityLabel={`산책 강도 ${walkLevel.label}`}
                            >
                              {walkLevel.label}
                            </Text>
                          ) : null}
                          <ChevronRight size={20} color={colors.textSecondary} />
                        </View>
                        <Text style={styles.walkCardStats}>
                          {`${formatWalkDistanceKm(Number.isFinite(walk.distance) ? walk.distance / 1000 : 0)} · ${formatWalkDuration(getWalkDurationSeconds(walk))} · ${walk.estimatedCaloriesKcal == null ? "칼로리 계산 불가" : formatEstimatedCalories(walk.estimatedCaloriesKcal)}`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            <View style={styles.aiSection}>
              <View style={styles.aiHeader}>
                <MessageCircle size={24} color={colors.textPrimary} />
                <Text style={styles.aiTitle}>산책 피드백</Text>
              </View>
              <View style={styles.aiContent}>
                <Text style={styles.aiText}>{getWalkFeedback()}</Text>
              </View>
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

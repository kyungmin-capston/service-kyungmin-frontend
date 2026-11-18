import { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, MessageCircle, PawPrint } from "lucide-react";
<<<<<<< HEAD
import { CroppedImage } from "@/components/common/CroppedImage";
import type { PetWalkDailySummaryDTO, UserPetWalkDTO } from "@/types/walk";
=======
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import type { PetWalkDailySummaryDTO, UserPetWalkDTO, WalkMapPath } from "@/types/walk";
>>>>>>> dev
import type { PetDTO } from "@/services/petServices";
import { getUserPetWalk, getUserPetWalksByPetId, getUserPetWalkSummary } from "@/services/walkServices";
import { getUserPets } from "@/services/petServices";
import { KakaoMapView } from "@/components/common/KakaoMapView";
import { MapView } from "@/components/common/MapView";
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
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

const WALK_ROUTE_COLORS = ["#1E88E5", "#43A047", "#E67E22", "#8E44AD", "#C0392B", "#00897B"];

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
  const [monthlySummary, setMonthlySummary] = useState<{
    petId: number;
    year: number;
    month: number;
    days: PetWalkDailySummaryDTO[];
  } | null>(null);
  const [pets, setPets] = useState<PetDTO[]>([]);
  const [petsLoading, setPetsLoading] = useState(true);
  const [petsError, setPetsError] = useState(false);
  const [petsReloadToken, setPetsReloadToken] = useState(0);
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null);
  const selectedPet = pets.find((pet) => pet.id === selectedPetId) ?? null;
  const [walks, setWalks] = useState<UserPetWalkDTO[]>([]);
  const [walksPetId, setWalksPetId] = useState<number | null>(null);
  const [walksLoading, setWalksLoading] = useState(true);
  const [walksError, setWalksError] = useState(false);
  const [walksReloadToken, setWalksReloadToken] = useState(0);
  const routeCacheRef = useRef(new Map<number, Promise<WalkMapPath["points"]>>());
  const [routeData, setRouteData] = useState<{
    petId: number;
    date: string;
    walkIds: string;
    paths: WalkMapPath[];
    failed: boolean;
  } | null>(null);
  const [routesLoading, setRoutesLoading] = useState(false);
  const [routesRetryToken, setRoutesRetryToken] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const calendarScrollRef = useRef<ScrollView>(null);
  // 이전 반려동물이나 월의 응답이 남아 있어도 현재 선택과 일치할 때만 표시한다.
  const summaryReady = monthlySummary?.petId === selectedPetId &&
    monthlySummary?.year === currentYear && monthlySummary?.month === currentMonth;
  const dailySummaries = summaryReady ? monthlySummary.days : [];
  const summaryLoading = loading || (!errorMessage && selectedPetId !== null && !summaryReady);

  useEffect(() => {
    let active = true;
    setPetsLoading(true);
    setPetsError(false);

    void getUserPets(getCurrentUserId()).then((response) => {
      if (!Array.isArray(response.data)) throw new Error("Unexpected pet list response");
      if (!active) return;
      const petList = response.data
        .map((pet) => ({ ...pet, id: Number(pet.id) }))
        .filter((pet) => Number.isInteger(pet.id) && pet.id > 0);
      const routePetId = Number(routePet?.id);
      setPets(petList);
      // 재조회 시 현재 선택을 유지하고, 최초 진입 시에는 등록 목록에 있는 전달값만 사용한다.
      setSelectedPetId((current) =>
        petList.some((pet) => pet.id === current)
          ? current
          : petList.find((pet) => pet.id === routePetId)?.id ?? petList[0]?.id ?? null
      );
    }).catch((error) => {
      console.error("Failed to load pets for walk history:", error);
      if (active) setPetsError(true);
    }).finally(() => {
      if (active) setPetsLoading(false);
    });

    return () => { active = false; };
  }, [petsReloadToken]);

  useEffect(() => {
    if (!selectedPetId) return;
    // 월이나 반려동물이 바뀐 뒤 도착한 응답은 현재 화면에 반영하지 않는다.
    let active = true;

    const loadMonthlyData = async () => {
      setLoading(true);
      setErrorMessage(null);
      setMonthlySummary(null);

      try {
        const response = await getUserPetWalkSummary(selectedPetId, currentYear, currentMonth);
        if (!Array.isArray(response.data)) {
          throw new Error("Unexpected walk summary response");
        }
        if (active) {
          setMonthlySummary({ petId: selectedPetId, year: currentYear, month: currentMonth, days: response.data });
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
  }, [currentYear, currentMonth, selectedPetId, reloadToken]);

  const selectPet = (petId: number) => {
    if (petId === selectedPetId) return;
    // Effect가 새 요청을 시작하기 전에도 이전 반려동물의 목록과 오류가 보이지 않게 한다.
    setLoading(true);
    setErrorMessage(null);
    setMonthlySummary(null);
    setWalksLoading(true);
    setWalksError(false);
    setWalksPetId(null);
    setWalks([]);
    setSelectedPetId(petId);
  };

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
    setMonthlySummary(null);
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
    if (!summaryLoading && !errorMessage) {
      calendarScrollRef.current?.scrollTo({ x: Math.max(0, (selectedDate - 2) * 52), animated: false });
    }
  }, [summaryLoading, errorMessage, currentYear, currentMonth]);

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
  const selectedWalks = walksPetId === selectedPetId
    ? walks.filter((walk) => Number(walk.petId) === selectedPetId && getWalkDateKey(walk) === selectedDateKey)
        .sort((a, b) => (a.startAt ?? "").localeCompare(b.startAt ?? "") || a.id - b.id)
    : [];
  const selectedWalkIds = selectedWalks.map((walk) => walk.id).join(",");
  const visibleRouteData = routeData?.petId === selectedPetId &&
    routeData.date === selectedDateKey && routeData.walkIds === selectedWalkIds ? routeData : null;
  const petImageUrl = toImageDisplayUrl(selectedPet?.petImage);

  // 날짜를 선택할 때마다 다시 요청하지 않고 반려동물별 목록을 화면에서 거른다.
  useEffect(() => {
    const petId = selectedPetId;
    if (!petId) return;
    let active = true;
    setWalks([]);
    setWalksPetId(null);
    setWalksLoading(true);
    setWalksError(false);

    void getUserPetWalksByPetId(petId).then((response) => {
      if (!Array.isArray(response.data)) throw new Error("Unexpected walk list response");
      if (active) {
        setWalks(response.data.filter((walk) => Number(walk.petId) === petId));
        setWalksPetId(petId);
      }
    }).catch((error) => {
      console.error("Failed to load pet walks:", error);
      if (active) setWalksError(true);
    }).finally(() => {
      if (active) setWalksLoading(false);
    });

    return () => { active = false; };
  }, [selectedPetId, walksReloadToken]);

  useEffect(() => {
    if (!selectedPetId || walksPetId !== selectedPetId || walksLoading || walksError) {
      setRouteData(null);
      return;
    }
    let active = true;
    const petId = selectedPetId;
    const date = selectedDateKey;
    setRoutesLoading(true);
    setRouteData(null);

    // 목록에는 GPS 포인트가 없으므로 선택한 날짜의 상세만 조회하고 재선택 시 재사용한다.
    const getCachedPath = (walkId: number) => {
      const cached = routeCacheRef.current.get(walkId);
      if (cached) return cached;
      const request = getUserPetWalk(walkId).then(({ data }) => {
        if (data.walkId !== walkId || Number(data.petId) !== petId ||
            (data.walkDate ?? data.startAt?.slice(0, 10)) !== date) {
          throw new Error("Unexpected walk detail response");
        }
        return (data.points ?? [])
          .filter((point) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude) &&
            Math.abs(point.latitude) <= 90 && Math.abs(point.longitude) <= 180)
          .sort((a, b) => a.id - b.id)
          .map((point) => ({ lat: point.latitude, lng: point.longitude }));
      }).catch((error) => {
        routeCacheRef.current.delete(walkId);
        throw error;
      });
      routeCacheRef.current.set(walkId, request);
      return request;
    };

    void Promise.allSettled(selectedWalks.map((walk) => getCachedPath(walk.id))).then((results) => {
      if (!active) return;
      const paths = results.flatMap((result, index) => result.status === "fulfilled"
        ? [{ walkId: selectedWalks[index].id, order: index + 1, color: WALK_ROUTE_COLORS[index % WALK_ROUTE_COLORS.length], points: result.value }]
        : []);
      setRouteData({ petId, date, walkIds: selectedWalkIds, paths, failed: results.some((result) => result.status === "rejected") });
      setRoutesLoading(false);
    });
    return () => { active = false; };
  }, [selectedPetId, selectedDateKey, selectedWalkIds, walksPetId, walksLoading, walksError, routesRetryToken]);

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
    <View style={classStyle("walk-history-screen__container")}>
      <View style={classStyle("walk-history-header")}>
        <TouchableOpacity
          style={classStyle("walk-history-back-button")}
          onPress={() => navigate("/walk", { state: { pet: selectedPet ?? undefined } })}
        >
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <View style={classStyle("walk-history-header-content")}>
          {petImageUrl && selectedPet ? (
            <CroppedImage
              key={selectedPet.id}
              src={petImageUrl}
              alt={selectedPet.petName}
              className="walk-history-header-avatar"
              crop={selectedPet.petImageCrop}
            />
          ) : (
            <View style={classStyle("walk-history-header-avatar-placeholder")}>
              <PawPrint size={18} color={colors.white} />
            </View>
          )}
          <Text style={classStyle("walk-history-header-title")} numberOfLines={1}>
            {selectedPet ? `${selectedPet.petName} 산책 기록` : "산책 기록"}
          </Text>
        </View>
      </View>

      <ScrollView style={classStyle("walk-history-screen__scroll-container")}>
        {petsLoading ? (
          <Text style={classStyle("walk-history-screen__loading-text")}>반려동물 목록을 불러오는 중...</Text>
        ) : petsError ? (
          <View style={classStyle("walk-history-screen__pet-status-card")}>
            <Text style={classStyle("walk-history-screen__error-text")}>반려동물 목록을 불러오지 못했습니다.</Text>
            <TouchableOpacity style={classStyle("walk-history-screen__retry-button")} onPress={() => setPetsReloadToken((value) => value + 1)}>
              <Text style={classStyle("walk-history-screen__retry-button-text")}>다시 시도</Text>
            </TouchableOpacity>
          </View>
        ) : pets.length === 0 ? (
          <View style={classStyle("walk-history-screen__pet-status-card")}>
            <Text style={classStyle("walk-history-screen__error-text")}>등록된 반려동물이 없어요. 홈에서 먼저 등록해 주세요.</Text>
            <TouchableOpacity style={classStyle("walk-history-screen__retry-button")} onPress={() => navigate("/home")}>
              <Text style={classStyle("walk-history-screen__retry-button-text")}>홈으로 이동</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {pets.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={classStyle("walk-history-screen__pet-selector-content")}>
                {pets.map((pet) => {
                  const imageUrl = toImageDisplayUrl(pet.petImage);
                  const selected = pet.id === selectedPetId;
                  return (
                    <TouchableOpacity
                      key={pet.id}
                      style={classStyle(
                        "walk-history-screen__pet-option",
                        selected && "walk-history-screen__pet-option-selected",
                      )}
                      onPress={() => selectPet(pet.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={`${pet.petName} 산책 기록 선택`}
                    >
                      {imageUrl ? (
                        <CroppedImage src={imageUrl} alt={pet.petName} className="walk-history-screen__pet-option-image" crop={pet.petImageCrop} />
                      ) : (
                        <View style={classStyle("walk-history-screen__pet-option-placeholder")}>
                          <PawPrint size={16} color={colors.textSecondary} />
                        </View>
                      )}
                      <Text style={classStyle("walk-history-screen__pet-option-name")} numberOfLines={1}>{pet.petName}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : null}
        <View style={classStyle("walk-history-screen__calendar-section")}>
          <View style={classStyle("walk-history-screen__month-header")}>
            <Text style={classStyle("walk-history-screen__month-section-title")}>산책 기록</Text>
            <View style={classStyle("walk-history-screen__month-controls")}>
              <TouchableOpacity
                style={classStyle("walk-history-screen__month-button")}
                onPress={() => changeMonth(-1)}
                accessibilityLabel="이전 달"
              >
                <ChevronLeft size={20} color={colors.textPrimary} />
              </TouchableOpacity>
              <Text style={classStyle("walk-history-screen__month-label")}>{`${currentYear}년 ${currentMonth}월`}</Text>
              <TouchableOpacity
                style={classStyle("walk-history-screen__month-button")}
                onPress={() => changeMonth(1)}
                disabled={isCurrentMonth}
                accessibilityLabel="다음 달"
                accessibilityState={{ disabled: isCurrentMonth }}
              >
                <ChevronRight size={20} color={isCurrentMonth ? colors.textTertiary : colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          {summaryLoading ? (
            <Text style={classStyle("walk-history-screen__loading-text")}>로딩 중...</Text>
          ) : errorMessage ? (
            <View style={classStyle("walk-history-screen__status-card")}>
              <Text style={classStyle("walk-history-screen__error-text")}>{errorMessage}</Text>
              <TouchableOpacity
                style={classStyle("walk-history-screen__retry-button")}
                onPress={() => setReloadToken((value) => value + 1)}
              >
                <Text style={classStyle("walk-history-screen__retry-button-text")}>다시 시도</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <ScrollView
                ref={calendarScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={classStyle("walk-history-screen__week-scroll-container")}
              >
                {calendarDays.map((item) => (
                  <TouchableOpacity
                    key={item.date}
                    style={classStyle("walk-history-screen__day-column")}
                    onPress={() => setSelectedDate(item.date)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedDate === item.date }}
                    accessibilityLabel={`${currentMonth}월 ${item.date}일`}
                  >
                    <View style={classStyle("walk-history-screen__bar-container")}>
                      {item.walkDistance > 0 ? (
                        <View
                          style={classStyle(
                            "walk-history-screen__walk-bar",
                            `walk-history-screen__walk-bar--height-${Math.round(getWalkDistanceBarHeight(item.walkDistance, maxDistance))}`,
                            getWalkLevelDisplay(item.walkData?.intensityLevel) && `walk-history-screen__walk-bar--${item.walkData?.intensityLevel}`,
                          )}
                        />
                      ) : null}
                    </View>
                    <View style={classStyle(
                      "walk-history-screen__date-badge",
                      selectedDate === item.date && "walk-history-screen__date-badge-active",
                    )}>
                      <Text
                        style={classStyle(
                          "walk-history-screen__date-text",
                          selectedDate === item.date && "walk-history-screen__date-text-active",
                        )}
                      >
                        {item.date}
                      </Text>
                    </View>
                    <Text style={classStyle("walk-history-screen__today-label")}>{item.isToday ? "오늘" : " "}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {!hasVisibleWalks ? (
                <Text style={classStyle("walk-history-screen__empty-text")}>이 달에는 산책 기록이 없어요.</Text>
              ) : null}
            </>
          )}
        </View>

        {!summaryLoading && !errorMessage ? (
          <>
            <View style={classStyle("walk-history-screen__summary-section")}>
              <Text style={classStyle("walk-history-screen__section-title")}>{`${currentMonth}월 ${selectedDate}일 요약`}</Text>
              <View style={classStyle("walk-history-screen__stats-card")}>
                <View style={classStyle("walk-history-screen__stat-item")}>
                  <Text style={classStyle("walk-history-screen__stat-value")}>{formatWalkDistanceKm(selectedDistance)}</Text>
                  <Text style={classStyle("walk-history-screen__stat-label")}>이동 거리</Text>
                </View>
                <View style={classStyle("walk-history-screen__divider")} />
                <View style={classStyle("walk-history-screen__stat-item")}>
                  <Text style={classStyle("walk-history-screen__stat-value")}>{formatWalkDuration(selectedTime)}</Text>
                  <Text style={classStyle("walk-history-screen__stat-label")}>산책 시간</Text>
                </View>
              </View>
              <View style={classStyle("walk-history-screen__stats-card", "walk-history-screen__secondary-stats-card")}>
                <View style={classStyle("walk-history-screen__stat-item")}>
                  <Text style={classStyle("walk-history-screen__stat-value")}>{selectedDayData?.walkCount ?? 0}</Text>
                  <Text style={classStyle("walk-history-screen__stat-label")}>산책 횟수</Text>
                </View>
                <View style={classStyle("walk-history-screen__divider")} />
                <View style={classStyle("walk-history-screen__stat-item")}>
                  <Text style={classStyle("walk-history-screen__stat-value")}>
                    {formatEstimatedCalories(selectedDayData?.totalCalories)}
                  </Text>
                  <Text style={classStyle("walk-history-screen__stat-label")}>예상 소모 칼로리</Text>
                </View>
              </View>
              {(selectedDayData?.walkCount ?? 0) > 0 ? (
                <Text style={classStyle("walk-history-screen__daily-intensity-text")}>
                  일별 산책 강도: {selectedDayLevel?.label ?? "평가 없음"}
                </Text>
              ) : null}
            </View>

            {selectedWalks.length > 0 && !walksLoading && !walksError ? (
              <View style={classStyle("walk-history-screen__route-section")}>
                <Text style={classStyle("walk-history-screen__section-title")}>선택한 날짜의 산책 경로</Text>
                {routesLoading || !visibleRouteData ? (
                  <Text style={classStyle("walk-history-screen__list-status-text")}>산책 경로를 불러오는 중...</Text>
                ) : (
                  <>
                    {visibleRouteData.failed ? (
                      <View style={classStyle("walk-history-screen__status-card")}>
                        <Text style={classStyle("walk-history-screen__error-text")}>{visibleRouteData.paths.length > 0 ? "일부 산책 경로를 불러오지 못했습니다." : "산책 경로를 불러오지 못했습니다."}</Text>
                        <TouchableOpacity style={classStyle("walk-history-screen__retry-button")} onPress={() => setRoutesRetryToken((value) => value + 1)}>
                          <Text style={classStyle("walk-history-screen__retry-button-text")}>다시 시도</Text>
                        </TouchableOpacity>
                      </View>
                    ) : null}
                    {visibleRouteData.paths.some((walk) => walk.points.length > 0) ? (
                      <View style={classStyle("walk-history-screen__route-map")}>
                        {import.meta.env.VITE_KAKAO_MAP_API_KEY ? (
                          <KakaoMapView isTracking={false} walkPaths={visibleRouteData.paths} />
                        ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
                          <MapView isTracking={false} walkPaths={visibleRouteData.paths} />
                        ) : (
                          <Text style={classStyle("walk-history-screen__list-status-text")}>지도 API 키가 설정되지 않았습니다.</Text>
                        )}
                      </View>
                    ) : !visibleRouteData.failed ? (
                      <Text style={classStyle("walk-history-screen__list-status-text")}>저장된 GPS 경로가 없어요.</Text>
                    ) : null}
                    <View style={classStyle("walk-history-screen__route-legend")}>
                      {selectedWalks.map((walk, index) => {
                        const route = visibleRouteData.paths.find((path) => path.walkId === walk.id);
                        return (
                          <View key={walk.id} style={classStyle("walk-history-screen__route-legend-item")}>
                            <View style={classStyle("walk-history-screen__route-swatch", `walk-history-screen__route-swatch--color-${index % WALK_ROUTE_COLORS.length}`)} />
                            <Text style={classStyle("walk-history-screen__route-legend-text")}>
                              {`${index + 1}번째 산책 · ${formatWalkStartTime(walk.startAt)}${!route ? " · 불러오기 실패" : route.points.length === 0 ? " · GPS 경로 없음" : ""}`}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </>
                )}
              </View>
            ) : null}

            <View style={classStyle("walk-history-screen__walk-list-section")}>
              <Text style={classStyle("walk-history-screen__section-title")}>상세 산책 기록</Text>
              {walksLoading ? (
                <Text style={classStyle("walk-history-screen__list-status-text")}>산책 목록을 불러오는 중...</Text>
              ) : walksError ? (
                <View style={classStyle("walk-history-screen__status-card")}>
                  <Text style={classStyle("walk-history-screen__error-text")}>산책 목록을 불러오지 못했습니다.</Text>
                  <TouchableOpacity
                    style={classStyle("walk-history-screen__retry-button")}
                    onPress={() => setWalksReloadToken((value) => value + 1)}
                  >
                    <Text style={classStyle("walk-history-screen__retry-button-text")}>다시 시도</Text>
                  </TouchableOpacity>
                </View>
              ) : walksPetId !== selectedPetId ? (
                <Text style={classStyle("walk-history-screen__list-status-text")}>산책 목록을 불러오는 중...</Text>
              ) : selectedWalks.length === 0 ? (
                <Text style={classStyle("walk-history-screen__list-status-text")}>산책 기록이 없어요.</Text>
              ) : (
                <View style={classStyle("walk-history-screen__walk-cards")}>
                  {selectedWalks.map((walk) => {
                    const walkLevel = getWalkLevelDisplay(walk.level);
                    return (
                      <TouchableOpacity
                        key={walk.id}
                        style={classStyle("walk-history-screen__walk-card")}
                        onPress={() => navigate(`/walk-result/${walk.id}`, {
                          state: { pet: selectedPet, historyDate: selectedDateKey },
                        })}
                        accessibilityRole="button"
                        accessibilityLabel={`${selectedPet?.petName ?? "반려동물"} 산책 ${formatWalkStartTime(walk.startAt)} 상세 보기`}
                      >
                        <View style={classStyle("walk-history-screen__walk-card-header")}>
                          {petImageUrl ? (
                            <CroppedImage
                              src={petImageUrl}
                              alt={selectedPet?.petName ?? "반려동물"}
                              className="walk-history-screen__walk-pet-image"
                              crop={selectedPet?.petImageCrop}
                            />
                          ) : (
                            <View style={classStyle("walk-history-screen__walk-pet-placeholder")}>
                              <PawPrint size={20} color={colors.textSecondary} />
                            </View>
                          )}
                          <View style={classStyle("walk-history-screen__walk-card-heading")}>
                            <Text style={classStyle("walk-history-screen__walk-pet-name")} numberOfLines={1}>{selectedPet?.petName ?? "반려동물"}</Text>
                            <Text style={classStyle("walk-history-screen__walk-start-time")}>{formatWalkStartTime(walk.startAt)}</Text>
                          </View>
                          {walkLevel ? (
                            <Text
                              style={classStyle(
                                "walk-history-screen__walk-level-badge",
                                `walk-history-screen__walk-level-badge--${walk.level}`,
                              )}
                              accessibilityLabel={`산책 강도 ${walkLevel.label}`}
                            >
                              {walkLevel.label}
                            </Text>
                          ) : null}
                          <ChevronRight size={20} color={colors.textSecondary} />
                        </View>
                        <Text style={classStyle("walk-history-screen__walk-card-stats")}>
                          {`${formatWalkDistanceKm(Number.isFinite(walk.distance) ? walk.distance / 1000 : 0)} · ${formatWalkDuration(getWalkDurationSeconds(walk))} · ${walk.estimatedCaloriesKcal == null ? "칼로리 계산 불가" : formatEstimatedCalories(walk.estimatedCaloriesKcal)}`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            <View style={classStyle("walk-history-screen__ai-section")}>
              <View style={classStyle("walk-history-screen__ai-header")}>
                <MessageCircle size={24} color={colors.textPrimary} />
                <Text style={classStyle("walk-history-screen__ai-title")}>산책 피드백</Text>
              </View>
              <View style={classStyle("walk-history-screen__ai-content")}>
                <Text style={classStyle("walk-history-screen__ai-text")}>{getWalkFeedback()}</Text>
              </View>
            </View>
          </>
        ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

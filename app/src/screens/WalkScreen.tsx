import { useState, useEffect, useCallback, useRef } from "react";
import { format } from "date-fns";

import { View, Text, TouchableOpacity, Alert, ScrollView } from "react-native";

import { useLocation, useNavigate } from "react-router";

import { Dog, Pause, Play, X } from "lucide-react";

import type { PetDTO } from "@/services/petServices";

import { createUserPetWalk, savePetWalkPoints, getUserPets, createWalkReport } from "@/services";
import { toImageDisplayUrl } from "@/utils/imageUrl";

import { classStyle } from "@/styles/classNames";

import { colors } from "@/styles";

import { CroppedImage, KakaoMapView, MapView, StatCard } from "@/components/common";

import { getCurrentUserId } from "@/utils/authStorage";

import type { WalkPathPoint, SelectedWalkPet } from "@/types/walk";
import { createSelectedWalkPet } from "@/types/walk";

import { calcAverageSpeedKmh } from "@/utils/geo";

import { isWalkMockEnabled } from "@/utils/mockWalk";
import { getWalkGeolocationAlert, requestCurrentWalkPosition } from "@/utils/geolocation";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

async function saveWalkForPet(
  pet: PetDTO,
  payload: {
    distanceMeters: number;
    averageSpeed: number;
    start: string;
    end: string;
    path: WalkPathPoint[];
  }
) {
  if (pet.id == null) {
    throw new Error(`펫 "${pet.petName}"의 id가 없습니다. 펫 목록을 다시 불러와 주세요.`);
  }

  const response = await createUserPetWalk({
    petId: pet.id,
    distance: payload.distanceMeters,
    averageSpeed: payload.averageSpeed,
    startAt: payload.start,
    endAt: payload.end,
  });
  const walkId = response.data?.id;
  if (typeof walkId !== "number" || !Number.isInteger(walkId) || walkId <= 0) {
    throw new Error("생성된 산책 기록의 id를 확인할 수 없습니다.");
  }

  try {
    // 경로가 비어 있으면 포인트 요청을 생략하고 기록 생성 성공으로 처리한다.
    if (payload.path.length > 0) {
      await savePetWalkPoints(walkId, payload.path);
    }
    return { walkId, pointsSaved: true };
  } catch (error) {
    // 기록 생성은 성공했으므로 walkId를 남겨 부분 저장 상태를 안내한다.
    console.error(`Failed to save GPS points for walk ${walkId}:`, error);
    return { walkId, pointsSaved: false };
  }
}

export function WalkScreen() {

  const navigate = useNavigate();

  const location = useLocation();

  const { pet: routePet } = (location.state ?? {}) as { pet?: PetDTO };

  const [pets, setPets] = useState<PetDTO[]>([]);

  const [petImageUrls, setPetImageUrls] = useState<Record<number, string>>({});

  const [petsLoading, setPetsLoading] = useState(true);
  const [petsError, setPetsError] = useState(false);

  const [selectedPets, setSelectedPets] = useState<SelectedWalkPet[]>([]);
  const [showPetSelectionNotice, setShowPetSelectionNotice] = useState(false);

  const [isWalking, setIsWalking] = useState(false);

  const [isPaused, setIsPaused] = useState(false);

  const [duration, setDuration] = useState(0);

  const [distance, setDistance] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState<number | null>(null);

  const [startTime, setStartTime] = useState<string>("");

  const [path, setPath] = useState<WalkPathPoint[]>([]);

  const [isCheckingLocation, setIsCheckingLocation] = useState(false);
  const [isSavingWalk, setIsSavingWalk] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [initialGpsPosition, setInitialGpsPosition] = useState<GeolocationPosition>();
  const [mapGpsPosition, setMapGpsPosition] = useState<GeolocationPosition>();

  const startRequestInFlightRef = useRef(false);
  const stopRequestInFlightRef = useRef(false);

  const loadPets = useCallback(async () => {

    setPetsLoading(true);
    setPetsError(false);

    try {

      const userId = getCurrentUserId();

      const res = await getUserPets(userId);

      const petList = res.data ?? [];

      setPets(petList);

      const urlMap: Record<number, string> = {};

      for (const pet of petList) {

        const url = toImageDisplayUrl(pet.petImage);

        if (url) urlMap[pet.id] = url;

      }

      setPetImageUrls(urlMap);

    } catch (err) {

      console.error("Failed to load pets:", err);
      setPetsError(true);

    } finally {

      setPetsLoading(false);

    }

  }, []);

  useEffect(() => {

    loadPets();

  }, [loadPets]);

  useEffect(() => {
    let active = true;

    requestCurrentWalkPosition()
      .then((position) => {
        if (active) setMapGpsPosition(position);
      })
      .catch((error) => {
        if (!active) return;
        console.error("Failed to get initial walk location:", error);
        const alert = getWalkGeolocationAlert(error);
        Alert.alert(alert.title, alert.message);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {

    if (!routePet?.id || pets.length === 0) return;

    const idx = pets.findIndex((p) => p.id === routePet.id);

    if (idx < 0) return;

    setSelectedPets([createSelectedWalkPet(idx, pets[idx])]);

  }, [routePet?.id, pets]);

  useEffect(() => {

    let interval: ReturnType<typeof setInterval>;

    if (isWalking && !isPaused) {

      interval = setInterval(() => {

        setDuration((prev) => prev + 1);

      }, 1000);

    }

    return () => clearInterval(interval);

  }, [isWalking, isPaused]);

  const handleDistanceUpdate = useCallback((newDistance: number, newPath?: WalkPathPoint[]) => {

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

  const handleTogglePet = (pet: PetDTO, petIndex: number) => {
    if (isWalking || isCheckingLocation || isSavingWalk) return;

    setSelectedPets((prev) => {

      if (prev.some((entry) => entry.petIndex === petIndex)) {

        return prev.filter((entry) => entry.petIndex !== petIndex);

      }

      return [...prev, createSelectedWalkPet(petIndex, pet)];

    });

  };

  const handleRemoveSelected = (entryId: string) => {
    if (isWalking || isCheckingLocation || isSavingWalk) return;

    setSelectedPets((prev) => prev.filter((entry) => entry.entryId !== entryId));

  };

  const handleStop = async () => {
    if (!isWalking || stopRequestInFlightRef.current) return;
    stopRequestInFlightRef.current = true;
    setIsSavingWalk(true);

    setIsWalking(false);

    setIsPaused(false);
    setCurrentSpeed(null);

    setInitialGpsPosition(undefined);

    startRequestInFlightRef.current = false;



    const start = startTime || format(new Date(Date.now() - duration * 1000), "yyyy-MM-dd'T'HH:mm:ss.SSS");

    const end = format(new Date(), "yyyy-MM-dd'T'HH:mm:ss.SSS");

    const distanceMeters = Math.max(0, Math.round(distance * 1000));

    // 저장 시간은 시작·종료 시각 차이이므로 저장 속도도 같은 시간을 기준으로 계산한다.
    const elapsedSeconds = (new Date(end).getTime() - new Date(start).getTime()) / 1000;
    const averageSpeed = Math.max(0, Math.round(calcAverageSpeedKmh(distanceMeters / 1000, elapsedSeconds)));

    const savePayload = { distanceMeters, averageSpeed, start, end, path };
    const savedWalks: { id: number; pet: PetDTO }[] = [];
    const failures: string[] = [];
    setSaveError(null);

    try {
      if (selectedPets.length === 0) {
        setSaveError("선택된 반려견이 없어 저장하지 못했습니다.");
        return;
      }

      for (const { pet } of selectedPets) {
        try {
          const result = await saveWalkForPet(pet, savePayload);
          if (!result.pointsSaved) {
            failures.push(`${pet.petName}: 기록 #${result.walkId}은 생성됐지만 GPS 저장 완료를 확인하지 못했습니다.`);
            continue;
          }
          savedWalks.push({ id: result.walkId, pet });
        } catch (error) {
          console.error(`Failed to create walk for pet ${pet.id}:`, error);
          failures.push(`${pet.petName}: 산책 기록 생성을 확인하지 못했습니다. 산책 기록에서 확인해 주세요.`);
        }
      }

      if (savedWalks.length === 0) {
        setSaveError(`저장을 완료한 반려동물이 없습니다. ${failures.join(" ")}`);
        return;
      }

      // GPS 저장까지 완료된 산책만 분석한다. 대표 산책은 결과 화면에서 처리한다.
      const [primaryWalk, ...otherWalks] = savedWalks;
      for (const walk of otherWalks) {
        try {
          await createWalkReport(walk.id);
        } catch (error) {
          // AI 실패가 이미 저장된 산책의 성공 상태를 바꾸지 않는다.
          console.error(`Failed to create walk report for walk ${walk.id}:`, error);
        }
      }

      navigate(`/walk-result/${primaryWalk.id}`, {
        state: {
          duration,
          distance: distance.toFixed(2),
          path,
          startTime,
          pets: savedWalks.map((walk) => walk.pet),
          saved: true,
          walkId: primaryWalk.id,
          averageSpeed,
          saveWarning: failures.length > 0 ? failures.join(" ") : undefined,
        },
      });
    } finally {
      stopRequestInFlightRef.current = false;
      setIsSavingWalk(false);
    }
  };

  const handleTogglePause = () => {

    setCurrentSpeed(null);
    setIsPaused((prev) => !prev);

  };

  const handleStartWalk = async () => {
    if (stopRequestInFlightRef.current) return;

    if (selectedPets.length === 0) {

      setShowPetSelectionNotice(true);

      return;

    }

    if (startRequestInFlightRef.current || isWalking) return;

    startRequestInFlightRef.current = true;

    let firstPosition: GeolocationPosition | undefined;

    if (!isWalkMockEnabled()) {

      setIsCheckingLocation(true);

      try {

        firstPosition = await requestCurrentWalkPosition();

      } catch (error) {

        const alert = getWalkGeolocationAlert(error);

        Alert.alert(alert.title, alert.message);

        startRequestInFlightRef.current = false;

        return;

      } finally {

        setIsCheckingLocation(false);

      }

    }

    setSaveError(null);
    setInitialGpsPosition(firstPosition);
    if (firstPosition) setMapGpsPosition(firstPosition);

    setIsWalking(true);

    // 백엔드 LocalDateTime에는 시간대가 없으므로 기기의 로컬 시각을 전달한다.
    setStartTime(format(new Date(), "yyyy-MM-dd'T'HH:mm:ss.SSS"));

    setDuration(0);

    setDistance(0);
    setCurrentSpeed(null);

    setPath([]);

  };

  const handleNavigateToHistory = () => {

    navigate("/walk-history", { state: { pet: selectedPets[0]?.pet } });

  };

  const currentSpeedDisplay = isWalking && !isPaused && currentSpeed !== null
    ? `${currentSpeed.toFixed(1)} km/h` : "—";

  return (

    <View style={classStyle("walk-screen__container")}>
      <View style={classStyle("walk-screen-header")}>
        <Text style={classStyle("walk-screen-header-title")}>산책</Text>
        {isWalkMockEnabled() && (
          <Text style={classStyle("walk-screen-header-badge")}>시뮬레이션 모드 (VITE_WALK_MOCK)</Text>
        )}
      </View>
      {isWalking || isSavingWalk ? (
        <View style={classStyle("walk-screen__stats-container")}>
          <StatCard label="시간" value={formatTime(duration)} />
          <StatCard label="거리" value={`${distance.toFixed(2)} km`} />
          <StatCard label="현재 속도" value={currentSpeedDisplay} />
        </View>
      ) : (
        <View style={classStyle("walk-screen__pet-picker")}>
          <View style={classStyle("walk-screen__pet-picker-heading")}>
            <Text style={classStyle("walk-screen__pet-picker-title")}>산책할 반려동물</Text>
            <Text style={classStyle("walk-screen__pet-picker-count")}>{selectedPets.length}마리 선택</Text>
          </View>
          {petsLoading ? (
            <Text style={classStyle("walk-screen__pet-picker-message")}>반려동물 목록을 불러오는 중...</Text>
          ) : petsError ? (
            <View style={classStyle("walk-screen__pet-picker-error")}>
              <Text style={classStyle("walk-screen__pet-picker-message")}>반려동물 목록을 불러오지 못했어요.</Text>
              <TouchableOpacity onPress={() => void loadPets()}>
                <Text style={classStyle("walk-screen__pet-picker-retry")}>다시 시도</Text>
              </TouchableOpacity>
            </View>
          ) : pets.length === 0 ? (
            <Text style={classStyle("walk-screen__pet-picker-message")}>등록된 반려동물이 없어요.</Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={classStyle("walk-screen__pet-card-list")}
            >
              {pets.map((pet, index) => {
                const selectedEntry = selectedPets.find((entry) => entry.petIndex === index);
                const isSelected = Boolean(selectedEntry);
                const imageUrl = petImageUrls[pet.id];
                const selectionDisabled = isCheckingLocation || isSavingWalk;

                return (
                  <View key={pet.id} style={classStyle("walk-screen__pet-card")}>
                    <TouchableOpacity
                      style={classStyle("walk-screen__pet-card-button")}
                      onPress={() => handleTogglePet(pet, index)}
                      disabled={selectionDisabled}
                      accessibilityRole="button"
                      accessibilityLabel={`${pet.petName} ${isSelected ? "선택됨" : "선택"}`}
                      accessibilityState={{ selected: isSelected, disabled: selectionDisabled }}
                      activeOpacity={0.8}
                    >
                      <View
                        style={classStyle(
                          "walk-screen__pet-card-image-wrap",
                          isSelected && "walk-screen__pet-card-image-wrap-selected",
                        )}
                      >
                        {imageUrl ? (
                          <CroppedImage
                            src={imageUrl}
                            alt={pet.petName}
                            className="walk-screen__pet-card-image"
                            crop={pet.petImageCrop}
                          />
                        ) : (
                          <View style={classStyle("walk-screen__pet-card-image-placeholder")}>
                            <Text style={classStyle("walk-screen__pet-card-placeholder-text")}>🐾</Text>
                          </View>
                        )}
                      </View>
                      <Text style={classStyle("walk-screen__pet-card-name")} numberOfLines={1}>
                        {pet.petName}
                      </Text>
                    </TouchableOpacity>
                    {selectedEntry && (
                      <TouchableOpacity
                        style={classStyle("walk-screen__pet-card-remove")}
                        onPress={() => handleRemoveSelected(selectedEntry.entryId)}
                        disabled={selectionDisabled}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`${pet.petName} 산책 선택 해제`}
                      >
                        <X size={14} color={colors.textSecondary} />
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>
      )}

      <View style={classStyle("walk-screen__map-container")}>

        {import.meta.env.VITE_KAKAO_MAP_API_KEY ? (

          <KakaoMapView

            isTracking={isWalking && !isPaused}
            isWalkActive={isWalking}

            onDistanceUpdate={handleDistanceUpdate}
            onCurrentSpeedUpdate={setCurrentSpeed}

            initialPosition={initialGpsPosition ?? mapGpsPosition}

          />

        ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (

          <MapView

            isTracking={isWalking && !isPaused}
            isWalkActive={isWalking}

            onDistanceUpdate={handleDistanceUpdate}
            onCurrentSpeedUpdate={setCurrentSpeed}

            initialPosition={initialGpsPosition ?? mapGpsPosition}

          />

        ) : (

          <View style={classStyle("walk-screen__map-placeholder")}>

            <Text style={classStyle("walk-screen__map-text")}>🗺️ 지도 기능</Text>

            <Text style={classStyle("walk-screen__map-sub-text-centered")}>

              app/.env에 카카오맵 API 키를 설정하세요

            </Text>

          </View>

        )}

      </View>

      <View style={classStyle("walk-screen__controls-container")}>
        {saveError ? (
          <Text accessibilityRole="alert" style={classStyle("walk-screen__selected-pet-text")}>
            {saveError}
          </Text>
        ) : null}

        {!isWalking ? (

          <TouchableOpacity

            style={classStyle(
              "walk-screen__start-button",
              (isCheckingLocation || isSavingWalk) && "walk-screen__start-button-disabled",
            )}

            onPress={handleStartWalk}

            disabled={isCheckingLocation || isSavingWalk}

          >

            <Dog size={32} color={colors.white} strokeWidth={2.25} />

            <Text style={classStyle("walk-screen__start-button-text")}>

              {isSavingWalk ? "저장 중..." : isCheckingLocation ? "위치 확인 중..." : "산책 시작"}

            </Text>

          </TouchableOpacity>

        ) : (

          <View style={classStyle("walk-screen__active-controls")}>

            <TouchableOpacity

              style={classStyle("walk-screen__pause-button")}

              onPress={handleTogglePause}

            >

              {isPaused ? (

                <Play size={24} color={colors.primary} fill={colors.primary} />

              ) : (

                <Pause size={24} color={colors.primary} />

              )}

              <Text style={classStyle("walk-screen__pause-button-text")}>

                {isPaused ? "다시 시작" : "일시정지"}

              </Text>

            </TouchableOpacity>

            <TouchableOpacity style={classStyle("walk-screen__stop-button")} onPress={handleStop}>

              <Text style={classStyle("walk-screen__stop-button-text")}>종료</Text>

            </TouchableOpacity>

          </View>

        )}

        {!isWalking && (duration === 0 || saveError) && (

          <TouchableOpacity

            style={classStyle("walk-screen__history-button")}

            onPress={handleNavigateToHistory}

          >

            <Text style={classStyle("walk-screen__history-button-text")}>산책 기록</Text>

          </TouchableOpacity>

        )}

      </View>

      <AlertDialog open={showPetSelectionNotice} onOpenChange={setShowPetSelectionNotice}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>펫 선택</AlertDialogTitle>
            <AlertDialogDescription>산책할 반려동물을 선택해주세요.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>확인</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>

  );

}

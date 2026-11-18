import { useState, useEffect, useCallback, useRef } from "react";
import { format } from "date-fns";

import { View, Text, TouchableOpacity, Alert } from "react-native";

import { useLocation, useNavigate } from "react-router";

import { Play, Pause } from "lucide-react";

import type { PetDTO } from "@/services/petServices";

import { createUserPetWalk, savePetWalkPoints, getUserPets, createWalkReport } from "@/services";
import { toImageDisplayUrl } from "@/utils/imageUrl";

import { classStyle } from "@/styles/classNames";

import { colors } from "@/styles";

import { KakaoMapView, MapView, StatCard, WalkPetSelectModal } from "@/components/common";

import { getCurrentUserId } from "@/utils/authStorage";

import type { WalkPathPoint, SelectedWalkPet } from "@/types/walk";
import { createSelectedWalkPet } from "@/types/walk";

import { calcAverageSpeedKmh } from "@/utils/geo";

import { isWalkMockEnabled } from "@/utils/mockWalk";
import { getWalkGeolocationAlert, requestCurrentWalkPosition } from "@/utils/geolocation";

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

  const [selectedPets, setSelectedPets] = useState<SelectedWalkPet[]>([]);

  const [showPetModal, setShowPetModal] = useState(true);

  const [petsConfirmed, setPetsConfirmed] = useState(false);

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

  const startRequestInFlightRef = useRef(false);
  const stopRequestInFlightRef = useRef(false);

  const loadPets = useCallback(async () => {

    setPetsLoading(true);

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

    } finally {

      setPetsLoading(false);

    }

  }, []);

  useEffect(() => {

    loadPets();

  }, [loadPets]);

  useEffect(() => {

    if (!routePet?.id || pets.length === 0) return;

    const idx = pets.findIndex((p) => p.id === routePet.id);

    if (idx < 0) return;

    setSelectedPets([createSelectedWalkPet(idx, pets[idx])]);

    setPetsConfirmed(true);

    setShowPetModal(false);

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

    setSelectedPets((prev) => {

      if (prev.some((entry) => entry.petIndex === petIndex)) {

        return prev.filter((entry) => entry.petIndex !== petIndex);

      }

      return [...prev, createSelectedWalkPet(petIndex, pet)];

    });

  };

  const handleRemoveSelected = (entryId: string) => {

    setSelectedPets((prev) => prev.filter((entry) => entry.entryId !== entryId));

  };

  const handleConfirmPets = () => {

    if (selectedPets.length === 0) return;

    setPetsConfirmed(true);

    setShowPetModal(false);

  };

  const handleOpenPetModal = () => {

    if (isWalking) return;

    setShowPetModal(true);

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

    if (!petsConfirmed || selectedPets.length === 0) {

      setShowPetModal(true);

      Alert.alert("펫 선택", "산책할 반려견을 먼저 선택해 주세요.");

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

  const selectedPetLabel = selectedPets.map((entry) => entry.pet.petName).join(", ");

  return (

    <View style={classStyle("walk-screen__container")}>

      <WalkPetSelectModal

        visible={showPetModal && !isWalking}

        pets={pets}

        petImageUrls={petImageUrls}

        selectedPets={selectedPets}

        loading={petsLoading}

        onTogglePet={handleTogglePet}

        onRemoveSelected={handleRemoveSelected}

        onConfirm={handleConfirmPets}

        onClose={() => setShowPetModal(false)}

      />

      <View style={classStyle("walk-screen-header")}>
        <Text style={classStyle("walk-screen-header-title")}>산책</Text>

        {isWalkMockEnabled() && (

          <Text style={classStyle("walk-screen-header-badge")}>시뮬레이션 모드 (VITE_WALK_MOCK)</Text>

        )}

        {petsConfirmed && selectedPets.length > 0 && (

          <>

            <View style={classStyle("walk-screen__selected-pets-row")}>

              {selectedPets.map((entry) => (

                <View key={entry.entryId} style={classStyle("walk-screen__selected-pet-chip")}>

                  <Text style={classStyle("walk-screen__selected-pet-chip-text")}>{entry.pet.petName}</Text>

                </View>

              ))}

            </View>

            {!isWalking && (

              <TouchableOpacity style={classStyle("walk-screen__change-pet-button")} onPress={handleOpenPetModal}>

                <Text style={classStyle("walk-screen__change-pet-button-text")}>펫 변경</Text>

              </TouchableOpacity>

            )}

          </>

        )}

        {!petsConfirmed && !petsLoading && (

          <Text style={classStyle("walk-screen__selected-pet-text")}>

            산책할 펫: {selectedPetLabel || "미선택"}

          </Text>

        )}

      </View>

      <View style={classStyle("walk-screen__stats-container")}>

        <StatCard label="시간" value={formatTime(duration)} />

        <StatCard label="거리" value={`${distance.toFixed(2)} km`} />

        <StatCard

          label="현재 속도"

          value={currentSpeedDisplay}

        />

      </View>

      <View style={classStyle("walk-screen__map-container")}>

        {import.meta.env.VITE_KAKAO_MAP_API_KEY ? (

          <KakaoMapView

            isTracking={isWalking && !isPaused}
            isWalkActive={isWalking}

            onDistanceUpdate={handleDistanceUpdate}
            onCurrentSpeedUpdate={setCurrentSpeed}

            initialPosition={initialGpsPosition}

          />

        ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (

          <MapView

            isTracking={isWalking && !isPaused}
            isWalkActive={isWalking}

            onDistanceUpdate={handleDistanceUpdate}
            onCurrentSpeedUpdate={setCurrentSpeed}

            initialPosition={initialGpsPosition}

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

            <Play size={32} color={colors.white} fill={colors.white} />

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

            <Text style={classStyle("walk-screen__history-button-text")}>산책 기록 보기</Text>

          </TouchableOpacity>

        )}

      </View>

    </View>

  );

}

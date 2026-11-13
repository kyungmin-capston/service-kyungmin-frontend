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

  const res = await createUserPetWalk({

    petId: pet.id,

    distance: payload.distanceMeters,

    averageSpeed: payload.averageSpeed,

    startAt: payload.start,

    endAt: payload.end,

  });

  if (payload.path.length > 0 && res.data?.id) {

    await savePetWalkPoints(res.data.id, payload.path);

  }

  return res.data;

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

  const [startTime, setStartTime] = useState<string>("");

  const [path, setPath] = useState<WalkPathPoint[]>([]);

  const [isCheckingLocation, setIsCheckingLocation] = useState(false);
  const [isSavingWalk, setIsSavingWalk] = useState(false);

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

    setInitialGpsPosition(undefined);

    startRequestInFlightRef.current = false;



    const start = startTime || format(new Date(Date.now() - duration * 1000), "yyyy-MM-dd'T'HH:mm:ss.SSS");

    const end = format(new Date(), "yyyy-MM-dd'T'HH:mm:ss.SSS");

    const distanceMeters = Math.max(0, Math.round(distance * 1000));

    // 저장 시간은 시작·종료 시각 차이이므로 저장 속도도 같은 시간을 기준으로 계산한다.
    const elapsedSeconds = (new Date(end).getTime() - new Date(start).getTime()) / 1000;
    const averageSpeed = Math.max(0, Math.round(calcAverageSpeedKmh(distance, elapsedSeconds)));

    let saved = false;

    let walkId: number | undefined;

    let savedPets: PetDTO[] = [];

    let otherWalkIds: number[] = [];

    const savePayload = { distanceMeters, averageSpeed, start, end, path };

    try {

      if (selectedPets.length === 0) {

        Alert.alert("저장 실패", "선택된 반려견이 없습니다. 펫을 선택해 주세요.");

      } else {

        const results = await Promise.allSettled(

          selectedPets.map((entry) => saveWalkForPet(entry.pet, savePayload))

        );

        // 포인트 저장까지 완료된 산책만 AI 분석 대상으로 삼습니다.
        const savedWalks = results.flatMap((result, index) => {
          const id = result.status === "fulfilled" ? result.value?.id : undefined;
          return typeof id === "number" && Number.isInteger(id) && id > 0
            ? [{ id, pet: selectedPets[index].pet }]
            : [];
        });

        walkId = savedWalks[0]?.id;

        saved = walkId !== undefined;

        savedPets = savedWalks.map((walk) => walk.pet);

        otherWalkIds = savedWalks.slice(1).map((walk) => walk.id);

        if (savedWalks.length !== selectedPets.length) {
          results.forEach((result, index) => {
            if (result.status === "rejected") console.error(`Failed to save walk for pet ${index}:`, result.reason);
          });
          Alert.alert(saved ? "일부 저장 실패" : "저장 실패", "일부 산책 기록을 저장하지 못했습니다. 산책 기록을 확인해 주세요.");
        }

      }

    } catch (err) {

      console.error("Failed to save walk on stop:", err);

      Alert.alert("저장 실패", "산책 기록 저장 중 오류가 발생했습니다. 백엔드 서버를 확인해 주세요.");

    }



    // 대표 산책은 결과 화면에서 생성하므로 나머지 walkId만 독립적으로 요청합니다.
    otherWalkIds.forEach((id) => {
      void createWalkReport(id).catch((error) => {
        console.error(`Failed to create walk report for walk ${id}:`, error);
      });
    });

    navigate(walkId ? `/walk-result/${walkId}` : "/walk-result", {

      state: {

        duration,

        distance: distance.toFixed(2),

        path,

        startTime,

        pets: saved ? savedPets : selectedPets.map((entry) => entry.pet),

        saved,

        walkId,

      },

    });

  };

  const handleTogglePause = () => {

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

    setInitialGpsPosition(firstPosition);

    setIsWalking(true);

    // 백엔드 LocalDateTime에는 시간대가 없으므로 기기의 로컬 시각을 전달한다.
    setStartTime(format(new Date(), "yyyy-MM-dd'T'HH:mm:ss.SSS"));

    setDuration(0);

    setDistance(0);

    setPath([]);

  };

  const handleNavigateToHistory = () => {

    navigate("/walk-history", { state: { pet: selectedPets[0]?.pet } });

  };

  const avgSpeedDisplay = calcAverageSpeedKmh(distance, duration).toFixed(1);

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

          label="속도"

          value={duration > 0 ? `${avgSpeedDisplay} km/h` : "0.0 km/h"}

        />

      </View>

      <View style={classStyle("walk-screen__map-container")}>

        {import.meta.env.VITE_KAKAO_MAP_API_KEY ? (

          <KakaoMapView

            isTracking={isWalking && !isPaused}
            isWalkActive={isWalking}

            onDistanceUpdate={handleDistanceUpdate}

            initialPosition={initialGpsPosition}

          />

        ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (

          <MapView

            isTracking={isWalking && !isPaused}
            isWalkActive={isWalking}

            onDistanceUpdate={handleDistanceUpdate}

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

        {!isWalking && duration === 0 && (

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

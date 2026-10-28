import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Image } from "react-native";
import { useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, Clock, MapPin, TrendingUp, Award, PawPrint } from "lucide-react";
import { getUserPets, type PetDTO } from "@/services/petServices";
import { getUserPetWalk } from "@/services/walkServices";
import type { PetWalkResponseDTO, WalkPathPoint } from "@/types/walk";
import { styles } from "@/styles/screens/WalkResultScreen.styles";
import { colors } from "@/styles";
import { KakaoMapView, MapView } from "@/components/common";
import { calcAverageSpeedKmh } from "@/utils/geo";
import {
  formatEstimatedCalories,
  formatWalkDistanceKm,
  formatWalkDuration,
} from "@/utils/walkHistory";
import { getCurrentUserId } from "@/utils/authStorage";
import { toImageDisplayUrl } from "@/utils/imageUrl";

interface WalkResultLocationState {
  walkId?: number;
  duration?: number;
  distance?: string;
  path?: WalkPathPoint[];
  pet?: PetDTO;
  pets?: PetDTO[];
  historyDate?: string;
  startTime?: string;
}

function toWalkPath(walk: PetWalkResponseDTO): WalkPathPoint[] {
  const startedAt = new Date(walk.startAt).getTime();

  return [...(walk.points ?? [])]
    .sort((a, b) => a.id - b.id)
    .map((point, index) => ({
      lat: point.latitude,
      lng: point.longitude,
      timestamp: startedAt + index,
      accuracy: point.accuracy,
    }));
}

export function WalkResultScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const { walkId: walkIdParam } = useParams();
  const locationState = (location.state ?? {}) as WalkResultLocationState;
  const parsedWalkId = Number(walkIdParam ?? locationState.walkId);
  const walkId = Number.isInteger(parsedWalkId) && parsedWalkId > 0 ? parsedWalkId : undefined;
  const isHistoricalResult = Boolean(locationState.historyDate || !locationState.path);
  const requiresDetail = Boolean(walkId && isHistoricalResult);
  const routePets =
    locationState.pets && locationState.pets.length > 0
      ? locationState.pets
      : locationState.pet
        ? [locationState.pet]
        : [];
  const [walkDetail, setWalkDetail] = useState<PetWalkResponseDTO | null>(null);
  const [resolvedPet, setResolvedPet] = useState<PetDTO | null>(null);
  const [detailLoading, setDetailLoading] = useState(Boolean(walkId));
  const [detailError, setDetailError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!walkId) return;

    let active = true;

    const loadWalk = async () => {
      setWalkDetail(null);
      setResolvedPet(null);
      setDetailLoading(true);
      setDetailError(false);

      try {
        const response = await getUserPetWalk(walkId);
        if (!active) return;

        setWalkDetail(response.data);

        if (routePets.length === 0) {
          try {
            const petsResponse = await getUserPets(getCurrentUserId());
            if (active) {
              setResolvedPet(
                (petsResponse.data ?? []).find((pet) => pet.id === response.data.petId) ?? null
              );
            }
          } catch (error) {
            console.error("Failed to resolve pet for walk result:", error);
          }
        }
      } catch (error) {
        console.error("Failed to load walk result:", error);
        if (active) setDetailError(true);
      } finally {
        if (active) setDetailLoading(false);
      }
    };

    loadWalk();

    return () => {
      active = false;
    };
  }, [walkId, routePets.length, retryToken]);

  const selectedPet = walkDetail
    ? routePets.find((pet) => pet.id === walkDetail.petId) ?? resolvedPet
    : routePets[0] ?? resolvedPet;
  const petImageUrl = toImageDisplayUrl(selectedPet?.petImage);
  const fallbackDistanceKm = Number.parseFloat(locationState.distance ?? "0");
  const distanceKm = walkDetail
    ? walkDetail.distance / 1000
    : Number.isFinite(fallbackDistanceKm)
      ? fallbackDistanceKm
      : 0;
  const duration = walkDetail
    ? Math.max(
        0,
        (new Date(walkDetail.endAt).getTime() - new Date(walkDetail.startAt).getTime()) / 1000
      )
    : locationState.duration ?? 0;
  const detailPath = walkDetail ? toWalkPath(walkDetail) : [];
  const path = detailPath.length > 0 ? detailPath : locationState.path ?? [];
  const avgSpeed = walkDetail
    ? walkDetail.averageSpeed.toFixed(1)
    : calcAverageSpeedKmh(distanceKm, duration).toFixed(1);
  const estimatedCalories = formatEstimatedCalories(walkDetail?.estimatedCaloriesKcal);
  const dateValue = walkDetail?.walkDate ?? walkDetail?.startAt ?? locationState.startTime;
  const walkDate = dateValue
    ? new Date(dateValue.length === 10 ? `${dateValue}T00:00:00` : dateValue)
    : new Date();
  const returnToHistory = () => navigate("/walk-history", {
    replace: true,
    state: { pet: selectedPet, historyDate: locationState.historyDate },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => isHistoricalResult ? returnToHistory() : navigate(-1)}
        >
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isHistoricalResult ? "산책 상세 기록" : "산책 결과"}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        {requiresDetail && detailLoading ? (
          <Text style={styles.detailStatusText}>산책 상세를 불러오는 중...</Text>
        ) : requiresDetail && detailError ? (
          <View style={styles.detailStatus}>
            <Text style={styles.detailStatusText}>산책 상세를 불러오지 못했습니다.</Text>
            <TouchableOpacity onPress={() => setRetryToken((value) => value + 1)}>
              <Text style={styles.detailRetryText}>다시 시도</Text>
            </TouchableOpacity>
          </View>
        ) : (
        <>
        {!isHistoricalResult ? (
          <View style={styles.completionSection}>
            <View style={styles.badge}>
              <Award size={64} color={colors.primary} strokeWidth={1.5} />
            </View>
            <Text style={styles.completionTitle}>산책 완료!</Text>
            <Text style={styles.completionSubtitle}>오늘도 즐거운 산책이었습니다</Text>
          </View>
        ) : null}

        <View style={styles.walkInfo}>
          {petImageUrl ? (
            <Image source={{ uri: petImageUrl }} style={styles.walkPetImage} />
          ) : (
            <View style={styles.walkPetPlaceholder}>
              <PawPrint size={22} color={colors.textSecondary} />
            </View>
          )}
          <View style={styles.walkInfoText}>
            <Text style={styles.walkPetName}>{selectedPet?.petName || "반려동물"}</Text>
            <Text style={styles.walkDate}>
              {walkDate.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}
            </Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Clock size={24} color={colors.primary} />
            </View>
            <Text style={styles.statLabel}>시간</Text>
            <Text style={styles.statValue}>{formatWalkDuration(duration)}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <MapPin size={24} color={colors.success} />
            </View>
            <Text style={styles.statLabel}>거리</Text>
            <Text style={styles.statValue}>{formatWalkDistanceKm(distanceKm)}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <TrendingUp size={24} color={colors.info} />
            </View>
            <Text style={styles.statLabel}>평균 속도</Text>
            <Text style={styles.statValue}>{`${avgSpeed} km/h`}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Award size={24} color={colors.warning} />
            </View>
            <Text style={styles.statLabel}>예상 소모 칼로리</Text>
            <Text style={styles.statValue}>{estimatedCalories}</Text>
          </View>
        </View>

        <View style={{ height: 260, width: "100%", marginTop: 12 }}>
          {path.length === 0 ? (
            <Text style={styles.detailStatusText}>저장된 GPS 경로가 없습니다.</Text>
          ) : import.meta.env.VITE_KAKAO_MAP_API_KEY ? (
            <KakaoMapView isTracking={false} initialPath={path} />
          ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
            <MapView isTracking={false} initialPath={path} />
          ) : (
            <Text style={styles.detailStatusText}>지도 API 키가 설정되지 않았습니다.</Text>
          )}
        </View>
        </>
        )}
      </ScrollView>

      {!isHistoricalResult ? (
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.historyButton} onPress={returnToHistory}>
            <Text style={styles.historyButtonText}>산책 기록 보기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.doneButton}
            onPress={() => navigate("/walk", { state: { pet: selectedPet } })}
          >
            <Text style={styles.doneButtonText}>완료</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

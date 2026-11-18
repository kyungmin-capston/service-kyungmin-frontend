import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, Clock, MapPin, TrendingUp, Award, PawPrint } from "lucide-react";
import { getUserPets, type PetDTO } from "@/services/petServices";
import { createWalkReport, getExistingWalkReport, getUserPetWalk } from "@/services/walkServices";
import type { PetWalkResponseDTO, WalkPathPoint, WalkReportResponseDTO } from "@/types/walk";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
import { CroppedImage, KakaoMapView, MapView } from "@/components/common";
import { calcAverageSpeedKmh } from "@/utils/geo";
import {
  formatEstimatedCalories,
  formatWalkDistanceKm,
  formatWalkDuration,
  getWalkLevelDisplay,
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
  saved?: boolean;
  saveWarning?: string;
}

type WalkReportState =
  | { status: "loading" }
  | { status: "generating" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; report: WalkReportResponseDTO };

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
  const autoGenerateReport = locationState.saved === true && !isHistoricalResult &&
    locationState.walkId === walkId;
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
  const [reportState, setReportState] = useState<WalkReportState>(
    walkId ? { status: "loading" } : { status: "missing" }
  );
  const generationInFlightRef = useRef(false);
  const consumedAutoWalkIdRef = useRef<number | undefined>(undefined);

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

  useEffect(() => {
    if (!walkId) {
      setReportState({ status: "missing" });
      return;
    }

    if (autoGenerateReport && consumedAutoWalkIdRef.current !== walkId) {
      consumedAutoWalkIdRef.current = walkId;
      // 완료 직후의 생성 신호를 소비해 새로고침이나 과거 기록에서는 POST하지 않습니다.
      navigate(location.pathname, { replace: true, state: { ...locationState, saved: false } });
    }

    let active = true;
    setReportState({ status: "loading" });
    getExistingWalkReport(walkId).then((response) => {
      if (!active) return;
      if (response.status === 204) {
        if (autoGenerateReport && !generationInFlightRef.current) {
          generationInFlightRef.current = true;
          setReportState({ status: "generating" });
          // AI 실패는 이미 저장된 산책 기록과 결과 화면에 영향을 주지 않습니다.
          createWalkReport(walkId).then((created) => {
            if (!active) return;
            setReportState(created.data?.walkId === walkId
              ? { status: "ready", report: created.data }
              : { status: "error", message: "산책 분석 결과를 확인할 수 없습니다." });
          }).catch((error: unknown) => {
            console.error("Failed to create walk report:", error);
            if (active) setReportState({ status: "error", message: "산책 분석을 완료하지 못했습니다. 산책 기록은 저장됐습니다." });
          }).finally(() => { generationInFlightRef.current = false; });
        } else if (!generationInFlightRef.current) {
          setReportState({ status: "missing" });
        }
      } else if (response.data && response.data.walkId === walkId) {
        setReportState({ status: "ready", report: response.data });
      } else {
        setReportState({ status: "error", message: "평가 정보를 확인할 수 없습니다." });
      }
    }).catch((error: unknown) => {
      if (!active) return;
      const message = axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)
        ? "평가 정보를 볼 수 없습니다. 로그인 상태를 확인해 주세요."
        : axios.isAxiosError(error) && !error.response
          ? "평가 정보를 불러오지 못했습니다. 연결을 확인해 주세요."
          : "평가 정보를 불러오지 못했습니다.";
      setReportState({ status: "error", message });
    });

    return () => { active = false; };
  }, [walkId]);

  const evaluation = reportState.status === "ready"
    ? getWalkLevelDisplay(reportState.report.level)
    : null;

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
    <View style={classStyle("walk-result-screen__container")}>
      <View style={classStyle("walk-result-screen-header")}>
        <TouchableOpacity
          style={classStyle("walk-result-back-button")}
          onPress={() => isHistoricalResult ? returnToHistory() : navigate(-1)}
        >
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={classStyle("walk-result-header-title")}>{isHistoricalResult ? "산책 상세 기록" : "산책 결과"}</Text>
        <View style={classStyle("walk-result-header-spacer")} />
      </View>

      <ScrollView style={classStyle("walk-result-screen__content")}>
        {requiresDetail && detailLoading ? (
          <Text style={classStyle("walk-result-screen__detail-status-text")}>산책 상세를 불러오는 중...</Text>
        ) : requiresDetail && detailError ? (
          <View style={classStyle("walk-result-screen__detail-status")}>
            <Text style={classStyle("walk-result-screen__detail-status-text")}>산책 상세를 불러오지 못했습니다.</Text>
            <TouchableOpacity onPress={() => setRetryToken((value) => value + 1)}>
              <Text style={classStyle("walk-result-screen__detail-retry-text")}>다시 시도</Text>
            </TouchableOpacity>
          </View>
        ) : (
        <>
        {!isHistoricalResult ? (
          <View style={classStyle("walk-result-screen__completion-section")}>
            <View style={classStyle("walk-result-screen__badge")}>
              <Award size={64} color={colors.primary} strokeWidth={1.5} />
            </View>
            <Text style={classStyle("walk-result-screen__completion-title")}>
              {locationState.saveWarning ? "일부 산책 기록만 저장됐습니다" : "산책 완료!"}
            </Text>
            <Text style={classStyle("walk-result-screen__completion-subtitle")}>
              {locationState.saveWarning || "오늘도 즐거운 산책이었습니다"}
            </Text>
          </View>
        ) : null}

        <View style={classStyle("walk-result-screen__walk-info")}>
          {petImageUrl ? (
            <CroppedImage
              src={petImageUrl}
              alt={selectedPet?.petName ?? "반려동물"}
              className="walk-result-screen__walk-pet-image"
              crop={selectedPet?.petImageCrop}
            />
          ) : (
            <View style={classStyle("walk-result-screen__walk-pet-placeholder")}>
              <PawPrint size={22} color={colors.textSecondary} />
            </View>
          )}
          <View style={classStyle("walk-result-screen__walk-info-text")}>
            <Text style={classStyle("walk-result-screen__walk-pet-name")}>{selectedPet?.petName || "반려동물"}</Text>
            <Text style={classStyle("walk-result-screen__walk-date")}>
              {walkDate.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}
            </Text>
          </View>
        </View>

        <View style={classStyle("walk-result-screen__stats-grid")}>
          <View style={classStyle("walk-result-screen__stat-card")}>
            <View style={classStyle("walk-result-screen__stat-icon")}>
              <Clock size={24} color={colors.primary} />
            </View>
            <Text style={classStyle("walk-result-screen__stat-label")}>시간</Text>
            <Text style={classStyle("walk-result-screen__stat-value")}>{formatWalkDuration(duration)}</Text>
          </View>

          <View style={classStyle("walk-result-screen__stat-card")}>
            <View style={classStyle("walk-result-screen__stat-icon")}>
              <MapPin size={24} color={colors.success} />
            </View>
            <Text style={classStyle("walk-result-screen__stat-label")}>거리</Text>
            <Text style={classStyle("walk-result-screen__stat-value")}>{formatWalkDistanceKm(distanceKm)}</Text>
          </View>

          <View style={classStyle("walk-result-screen__stat-card")}>
            <View style={classStyle("walk-result-screen__stat-icon")}>
              <TrendingUp size={24} color={colors.info} />
            </View>
            <Text style={classStyle("walk-result-screen__stat-label")}>평균 속도</Text>
            <Text style={classStyle("walk-result-screen__stat-value")}>{`${avgSpeed} km/h`}</Text>
          </View>

          <View style={classStyle("walk-result-screen__stat-card")}>
            <View style={classStyle("walk-result-screen__stat-icon")}>
              <Award size={24} color={colors.warning} />
            </View>
            <Text style={classStyle("walk-result-screen__stat-label")}>예상 소모 칼로리</Text>
            <Text style={classStyle("walk-result-screen__stat-value")}>{estimatedCalories}</Text>
          </View>
        </View>

        <View style={classStyle("walk-result-screen__evaluation-card")}>
          <Text style={classStyle("walk-result-screen__evaluation-title")}>이번 산책의 상대 부담도</Text>
          {reportState.status === "loading" ? (
            <Text style={classStyle("walk-result-screen__evaluation-text")}>평가 정보를 불러오는 중...</Text>
          ) : reportState.status === "generating" ? (
            <Text style={classStyle("walk-result-screen__evaluation-text")}>산책 분석을 만드는 중...</Text>
          ) : reportState.status === "missing" ? (
            <Text style={classStyle("walk-result-screen__evaluation-text")}>평가 정보 없음</Text>
          ) : reportState.status === "error" ? (
            <Text style={classStyle("walk-result-screen__evaluation-text")}>{reportState.message}</Text>
          ) : evaluation ? (
            <>
              <Text style={classStyle("walk-result-screen__evaluation-level", reportState.status === "ready" && `walk-result-screen__evaluation-level--${reportState.report.level}`)}>
                {evaluation.label}
              </Text>
              {reportState.report.source === "AI" || reportState.report.source === "RULE" ? (
                <Text style={classStyle("walk-result-screen__evaluation-source")}>
                  {reportState.report.source === "AI" ? "AI 작성 문구" : "기본 분석 문구"}
                </Text>
              ) : null}
              {reportState.report.headline ? (
                <Text style={classStyle("walk-result-screen__evaluation-headline")}>{reportState.report.headline}</Text>
              ) : null}
              {reportState.report.summary ? (
                <Text style={classStyle("walk-result-screen__evaluation-text")}>{reportState.report.summary}</Text>
              ) : null}
              {reportState.report.tips?.map((tip, index) => (
                <Text key={`${index}-${tip}`} style={classStyle("walk-result-screen__evaluation-text")}>• {tip}</Text>
              ))}
              {reportState.report.disclaimer ? (
                <Text style={classStyle("walk-result-screen__evaluation-disclaimer")}>{reportState.report.disclaimer}</Text>
              ) : null}
            </>
          ) : (
            <Text style={classStyle("walk-result-screen__evaluation-text")}>알 수 없는 평가 단계입니다.</Text>
          )}
        </View>

        <View style={classStyle("walk-result-screen__map-container")}>
          {path.length === 0 ? (
            <Text style={classStyle("walk-result-screen__detail-status-text")}>저장된 GPS 경로가 없습니다.</Text>
          ) : import.meta.env.VITE_KAKAO_MAP_API_KEY ? (
            <KakaoMapView isTracking={false} initialPath={path} />
          ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
            <MapView isTracking={false} initialPath={path} />
          ) : (
            <Text style={classStyle("walk-result-screen__detail-status-text")}>지도 API 키가 설정되지 않았습니다.</Text>
          )}
        </View>
        </>
        )}
      </ScrollView>

      {!isHistoricalResult ? (
        <View style={classStyle("walk-result-screen__actions-container")}>
          <TouchableOpacity style={classStyle("walk-result-screen__history-button")} onPress={returnToHistory}>
            <Text style={classStyle("walk-result-screen__history-button-text")}>산책 기록 보기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={classStyle("walk-result-screen__done-button")}
            onPress={() => navigate("/walk", { state: { pet: selectedPet } })}
          >
            <Text style={classStyle("walk-result-screen__done-button-text")}>완료</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

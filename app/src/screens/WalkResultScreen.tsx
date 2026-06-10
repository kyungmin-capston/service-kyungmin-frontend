import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, Clock, MapPin, TrendingUp, Award } from "lucide-react";
import type { PetDTO } from "@/services/petServices";
import type { WalkPathPoint } from "@/types/walk";
import { styles } from "@/styles/screens/WalkResultScreen.styles";
import { colors } from "@/styles";
import { KakaoMapView, MapView } from "@/components/common";
import { calcAverageSpeedKmh } from "@/utils/geo";
import { formatWalkDistanceKm, formatWalkDuration } from "@/utils/walkHistory";

export function WalkResultScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state ?? {}) as {
    duration?: number;
    distance?: string;
    path?: WalkPathPoint[];
    pet?: PetDTO;
    pets?: PetDTO[];
  };
  const {
    duration = 0,
    distance = "0.00",
    path = [],
    pet,
    pets: petsFromState,
  } = locationState;
  const selectedPets =
    petsFromState && petsFromState.length > 0 ? petsFromState : pet ? [pet] : [];
  const petNamesLabel = selectedPets.map((p) => p.petName).join(", ");

  const formatTime = formatWalkDuration;

  const distanceKm = parseFloat(distance);
  const avgSpeed = calcAverageSpeedKmh(distanceKm, duration).toFixed(1);
  const calories = Math.floor(distanceKm * 50);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate("/walk", { state: { pet: selectedPets[0] } })}
        >
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>산책 결과</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.completionSection}>
          <View style={styles.badge}>
            <Award size={64} color={colors.primary} strokeWidth={1.5} />
          </View>
          <Text style={styles.completionTitle}>산책 완료!</Text>
          <Text style={styles.completionSubtitle}>
            오늘도 즐거운 산책이었습니다
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Clock size={24} color={colors.primary} />
            </View>
            <Text style={styles.statLabel}>시간</Text>
            <Text style={styles.statValue}>{formatTime(duration)}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <MapPin size={24} color={colors.success} />
            </View>
            <Text style={styles.statLabel}>거리</Text>
            <Text style={styles.statValue}>{`${distance} km`}</Text>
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
            <Text style={styles.statLabel}>소모 칼로리</Text>
            <Text style={styles.statValue}>{`${calories} kcal`}</Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>산책 요약</Text>
          {selectedPets.length > 0 ? (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>산책 펫</Text>
              <Text style={styles.summaryValue}>{petNamesLabel}</Text>
            </View>
          ) : (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>펫 정보</Text>
              <Text style={styles.summaryValue}>등록된 펫이 없습니다</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>산책 날짜</Text>
            <Text style={styles.summaryValue}>
              {new Date().toLocaleDateString("ko-KR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>산책 시간</Text>
            <Text style={styles.summaryValue}>{formatTime(duration)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>이동 거리</Text>
            <Text style={styles.summaryValue}>{formatWalkDistanceKm(distanceKm)}</Text>
          </View>
        </View>

        <View style={{ height: 260, width: "100%", marginTop: 12 }}>
          {import.meta.env.VITE_KAKAO_MAP_API_KEY ? (
            <KakaoMapView isTracking={false} initialPath={path} />
          ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
            <MapView isTracking={false} initialPath={path} />
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigate("/walk-history", { state: { pet: selectedPets[0] } })}
        >
          <Text style={styles.historyButtonText}>산책 기록 보기</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => navigate("/walk", { state: { pet: selectedPets[0] } })}
        >
          <Text style={styles.doneButtonText}>완료</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

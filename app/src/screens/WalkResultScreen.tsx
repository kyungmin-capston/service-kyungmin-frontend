import { useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, Clock, MapPin, TrendingUp, Award } from "lucide-react";
import { createUserPetWalk } from "@/services";
import type { PetDTO } from "@/services/petServices";
import { styles } from "@/styles/screens/WalkResultScreen.styles";
import { colors } from "@/styles";
import { KakaoMapView, MapView } from "@/components/common";

export function WalkResultScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state ?? {}) as {
    duration?: number;
    distance?: string;
    path?: Array<{ lat: number; lng: number; timestamp: number }>;
    startTime?: string;
    pet?: PetDTO;
    saved?: boolean;
  };
  const {
    duration = 0,
    distance = "0.00",
    path = [],
    startTime = new Date().toISOString(),
    pet,
  } = locationState;
  const petId = pet?.id;

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const avgSpeed = duration > 0 ? (parseFloat(distance) / (duration / 3600)).toFixed(1) : "0.0";
  const calories = Math.floor(parseFloat(distance) * 50);

  // 산책 기록 저장
  useEffect(() => {
    // If the walk was already saved by the caller (WalkScreen), skip saving again.
    if (locationState.saved) return;

    const saveWalkData = async () => {
      try {
        if (!petId) {
          console.warn("WalkResultScreen: missing petId, skipping save.");
          return;
        }

        const start = startTime || new Date(Date.now() - duration * 1000).toISOString();
        const end = new Date().toISOString();
        await createUserPetWalk({
          petId,
          distance: Math.max(0, Math.round(parseFloat(String(distance)) * 1000)),
          averageSpeed: Math.max(0, Math.round(parseFloat(String(avgSpeed)))),
          startAt: start,
          endAt: end,
          path,
        });
      } catch (error) {
        console.error("Failed to save walk:", error);
      }
    };

    saveWalkData();
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate("/walk", { state: { pet } })}
        >
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>산책 결과</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        {/* Completion Badge */}
        <View style={styles.completionSection}>
          <View style={styles.badge}>
            <Award size={64} color={colors.primary} strokeWidth={1.5} />
          </View>
          <Text style={styles.completionTitle}>산책 완료!</Text>
          <Text style={styles.completionSubtitle}>
            오늘도 즐거운 산책이었습니다
          </Text>
        </View>

        {/* Stats Grid */}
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

        {/* Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>산책 요약</Text>
          {pet ? (
            <>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>산책 펫</Text>
                <Text style={styles.summaryValue}>{pet.petName}</Text>
              </View>
             
            </>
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
            <Text style={styles.summaryValue}>{`${distance} km`}</Text>
          </View>
        </View>

        {/* Recorded path map */}
        <View style={{ height: 260, width: "100%", marginTop: 12 }}>
          {import.meta.env.VITE_KAKAO_MAP_API_KEY ? (
            <KakaoMapView isTracking={false} initialPath={path} />
          ) : import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
            <MapView isTracking={false} initialPath={path} />
          ) : null}
        </View>
      </ScrollView>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigate("/walk-history")}
        >
          <Text style={styles.historyButtonText}>산책 기록 보기</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => navigate("/walk", { state: { pet } })}
        >
          <Text style={styles.doneButtonText}>완료</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}


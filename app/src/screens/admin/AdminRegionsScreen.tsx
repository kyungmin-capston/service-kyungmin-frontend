import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Modal } from "react-native";
import { Trash2, Plus, Edit2, ChevronDown, ChevronRight } from "lucide-react";
import {
  getRegions, createRegion, updateRegion, deleteRegion,
  getRegionDetails, createRegionDetail, updateRegionDetail, deleteRegionDetail,
} from "@/services";
import type { RegionDTO, RegionDetailDTO } from "@/types/region";
import { colors, spacing, borderRadius } from "@/styles";

export function AdminRegionsScreen() {
  const [regions, setRegions] = useState<RegionDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedRegionId, setExpandedRegionId] = useState<number | null>(null);
  const [regionDetails, setRegionDetails] = useState<Record<number, RegionDetailDTO[]>>({});

  // 모달
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"region" | "detail">("region");
  const [modalType, setModalType] = useState<"create" | "edit">("create");
  const [modalValue, setModalValue] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [parentRegionId, setParentRegionId] = useState<number | null>(null);

  useEffect(() => { loadRegions(); }, []);

  const loadRegions = async () => {
    setLoading(true);
    try {
      const res = await getRegions();
      setRegions(res.data ?? []);
    } catch {} finally { setLoading(false); }
  };

  const loadDetails = async (regionId: number) => {
    try {
      const res = await getRegionDetails(regionId);
      setRegionDetails((prev) => ({ ...prev, [regionId]: res.data ?? [] }));
    } catch {}
  };

  const handleToggleRegion = async (regionId: number) => {
    if (expandedRegionId === regionId) {
      setExpandedRegionId(null);
    } else {
      setExpandedRegionId(regionId);
      if (!regionDetails[regionId]) await loadDetails(regionId);
    }
  };

  const openCreateRegion = () => {
    setModalMode("region"); setModalType("create");
    setModalValue(""); setEditingId(null);
    setShowModal(true);
  };

  const openEditRegion = (region: RegionDTO) => {
    setModalMode("region"); setModalType("edit");
    setModalValue(region.regionName ?? ""); setEditingId(region.id ?? null);
    setShowModal(true);
  };

  const openCreateDetail = (regionId: number) => {
    setModalMode("detail"); setModalType("create");
    setModalValue(""); setParentRegionId(regionId);
    setShowModal(true);
  };

  const openEditDetail = (detail: RegionDetailDTO, regionId: number) => {
    setModalMode("detail"); setModalType("edit");
    setModalValue(detail.regionDetailName ?? ""); setEditingId(detail.id ?? null);
    setParentRegionId(regionId);
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!modalValue.trim()) return;
    try {
      if (modalMode === "region") {
        if (modalType === "create") {
          await createRegion({ regionName: modalValue.trim() });
        } else if (editingId) {
          await updateRegion(editingId, { regionName: modalValue.trim() });
        }
        await loadRegions();
      } else {
        if (modalType === "create" && parentRegionId) {
          await createRegionDetail(parentRegionId, { regionDetailName: modalValue.trim() });
        } else if (editingId) {
          await updateRegionDetail(editingId, { regionDetailName: modalValue.trim() });
        }
        if (parentRegionId) await loadDetails(parentRegionId);
      }
      setShowModal(false);
    } catch { alert("저장에 실패했습니다."); }
  };

  const handleDeleteRegion = async (id: number, name: string) => {
    if (!confirm(`'${name}' 지역을 삭제하시겠습니까?`)) return;
    try {
      await deleteRegion(id);
      await loadRegions();
    } catch { alert("삭제에 실패했습니다."); }
  };

  const handleDeleteDetail = async (id: number, name: string, regionId: number) => {
    if (!confirm(`'${name}' 상세 지역을 삭제하시겠습니까?`)) return;
    try {
      await deleteRegionDetail(id);
      await loadDetails(regionId);
    } catch { alert("삭제에 실패했습니다."); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.backgroundCream }}>
      {/* 헤더 */}
      <View style={{
        backgroundColor: colors.white, paddingHorizontal: spacing.xl,
        paddingTop: spacing.xl, paddingBottom: spacing.lg,
        borderBottomWidth: 1, borderBottomColor: colors.gray200,
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: colors.textPrimary }}>지역 관리</Text>
        <TouchableOpacity
          onPress={openCreateRegion}
          style={{
            flexDirection: "row", alignItems: "center", gap: spacing.xs,
            backgroundColor: colors.primary, borderRadius: borderRadius.md,
            paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
          }}
        >
          <Plus size={16} color={colors.white} />
          <Text style={{ color: colors.white, fontWeight: "600", fontSize: 13 }}>지역 추가</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : (
        <ScrollView style={{ flex: 1, padding: spacing.lg }}>
          {regions.map((region) => (
            <View key={region.id} style={{
              backgroundColor: colors.white, borderRadius: borderRadius.lg,
              marginBottom: spacing.md, overflow: "hidden",
              borderWidth: 1, borderColor: colors.gray200,
            }}>
              {/* 지역 행 */}
              <View style={{
                flexDirection: "row", alignItems: "center",
                paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
              }}>
                <TouchableOpacity
                  style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm }}
                  onPress={() => handleToggleRegion(region.id!)}
                >
                  {expandedRegionId === region.id
                    ? <ChevronDown size={16} color={colors.textSecondary} />
                    : <ChevronRight size={16} color={colors.textSecondary} />
                  }
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.textPrimary }}>
                    {region.regionName}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => openEditRegion(region)} style={{ padding: spacing.xs, marginRight: spacing.sm }}>
                  <Edit2 size={15} color={colors.info} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteRegion(region.id!, region.regionName ?? "")}>
                  <Trash2 size={15} color={colors.error} />
                </TouchableOpacity>
              </View>

              {/* 상세 지역 */}
              {expandedRegionId === region.id && (
                <View style={{ borderTopWidth: 1, borderTopColor: colors.gray200 }}>
                  {(regionDetails[region.id!] ?? []).map((detail) => (
                    <View key={detail.id} style={{
                      flexDirection: "row", alignItems: "center",
                      paddingHorizontal: spacing.xl, paddingVertical: spacing.sm,
                      borderBottomWidth: 1, borderBottomColor: colors.gray100,
                      backgroundColor: colors.backgroundCream,
                    }}>
                      <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary, marginLeft: spacing.md }}>
                        {detail.regionDetailName}
                      </Text>
                      <TouchableOpacity onPress={() => openEditDetail(detail, region.id!)} style={{ padding: spacing.xs, marginRight: spacing.sm }}>
                        <Edit2 size={14} color={colors.info} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeleteDetail(detail.id!, detail.regionDetailName ?? "", region.id!)}>
                        <Trash2 size={14} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                  ))}

                  {/* 상세 지역 추가 버튼 */}
                  <TouchableOpacity
                    onPress={() => openCreateDetail(region.id!)}
                    style={{
                      flexDirection: "row", alignItems: "center", gap: spacing.xs,
                      paddingHorizontal: spacing.xl, paddingVertical: spacing.sm,
                    }}
                  >
                    <Plus size={14} color={colors.primary} />
                    <Text style={{ fontSize: 13, color: colors.primary }}>구/군 추가</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      {/* 입력 모달 */}
      <Modal visible={showModal} transparent animationType="fade" onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" }}>
          <View style={{
            backgroundColor: colors.white, borderRadius: borderRadius.xl,
            padding: spacing.xl, width: "80%", gap: spacing.md,
          }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.textPrimary }}>
              {modalType === "create" ? "추가" : "수정"} —{" "}
              {modalMode === "region" ? "지역" : "구/군"}
            </Text>
            <TextInput
              style={{
                backgroundColor: colors.backgroundCream, borderRadius: borderRadius.md,
                paddingHorizontal: spacing.md, paddingVertical: spacing.md,
                fontSize: 15, color: colors.textPrimary,
                borderWidth: 1, borderColor: colors.gray200,
              }}
              placeholder={modalMode === "region" ? "예) 서울" : "예) 강남구"}
              placeholderTextColor={colors.placeholder}
              value={modalValue}
              onChangeText={setModalValue}
              autoFocus
            />
            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                style={{
                  flex: 1, paddingVertical: spacing.md, alignItems: "center",
                  borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.gray200,
                }}
              >
                <Text style={{ color: colors.textSecondary }}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                style={{
                  flex: 1, paddingVertical: spacing.md, alignItems: "center",
                  borderRadius: borderRadius.md, backgroundColor: colors.primary,
                }}
              >
                <Text style={{ color: colors.white, fontWeight: "600" }}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Modal } from "react-native";
import { Trash2, Plus, Edit2, ChevronDown, ChevronRight } from "lucide-react";
import {
  getRegions, createRegion, updateRegion, deleteRegion,
  getRegionDetails, createRegionDetail, updateRegionDetail, deleteRegionDetail,
} from "@/services";
import type { RegionDTO, RegionDetailDTO } from "@/types/region";
import { colors } from "@/styles";
import { styles } from "@/styles/screens/admin/AdminScreen.styles";

export function AdminRegionsScreen() {
  const [regions, setRegions] = useState<RegionDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedRegionId, setExpandedRegionId] = useState<number | null>(null);
  const [regionDetails, setRegionDetails] = useState<Record<number, RegionDetailDTO[]>>({});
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
    <View style={styles.container}>
      <View style={[styles.header, styles.headerRow]}>
        <Text style={styles.headerTitleNoMargin}>지역 관리</Text>
        <TouchableOpacity style={styles.addButton} onPress={openCreateRegion}>
          <Plus size={16} color={colors.white} />
          <Text style={styles.addButtonText}>지역 추가</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : (
        <ScrollView style={{ flex: 1, padding: 16 }}>
          {regions.map((region) => (
            <View key={region.id} style={styles.regionCard}>
              <View style={styles.regionRow}>
                <TouchableOpacity
                  style={styles.regionToggle}
                  onPress={() => handleToggleRegion(region.id!)}
                >
                  {expandedRegionId === region.id
                    ? <ChevronDown size={16} color={colors.textSecondary} />
                    : <ChevronRight size={16} color={colors.textSecondary} />
                  }
                  <Text style={styles.regionName}>{region.regionName}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.editButton} onPress={() => openEditRegion(region)}>
                  <Edit2 size={15} color={colors.info} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteRegion(region.id!, region.regionName ?? "")}>
                  <Trash2 size={15} color={colors.error} />
                </TouchableOpacity>
              </View>

              {expandedRegionId === region.id && (
                <View style={styles.detailDivider}>
                  {(regionDetails[region.id!] ?? []).map((detail) => (
                    <View key={detail.id} style={styles.detailRow}>
                      <Text style={styles.detailName}>{detail.regionDetailName}</Text>
                      <TouchableOpacity style={styles.editButton} onPress={() => openEditDetail(detail, region.id!)}>
                        <Edit2 size={14} color={colors.info} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeleteDetail(detail.id!, detail.regionDetailName ?? "", region.id!)}>
                        <Trash2 size={14} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <TouchableOpacity style={styles.addDetailButton} onPress={() => openCreateDetail(region.id!)}>
                    <Plus size={14} color={colors.primary} />
                    <Text style={styles.addDetailText}>구/군 추가</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      <Modal visible={showModal} transparent animationType="fade" onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {modalType === "create" ? "추가" : "수정"} — {modalMode === "region" ? "지역" : "구/군"}
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder={modalMode === "region" ? "예) 서울" : "예) 강남구"}
              value={modalValue}
              onChangeText={setModalValue}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setShowModal(false)}>
                <Text style={styles.modalCancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitButton} onPress={handleSubmit}>
                <Text style={styles.modalSubmitText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
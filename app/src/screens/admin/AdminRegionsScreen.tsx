import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Modal } from "react-native";
import { Trash2, Plus, Edit2, ChevronDown, ChevronRight } from "lucide-react";
import {
  getRegions, createRegion, updateRegion, deleteRegion,
  getRegionDetails, createRegionDetail, updateRegionDetail, deleteRegionDetail,
} from "@/services";
import type { RegionDTO, RegionDetailDTO } from "@/types/region";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";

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
    <View style={classStyle("admin-screen__container")}>
      <View style={classStyle("admin-screen-header-row")}>
        <Text style={classStyle("admin-screen-header-title-no-margin")}>지역 관리</Text>
        <TouchableOpacity style={classStyle("admin-screen__add-button")} onPress={openCreateRegion}>
          <Plus size={16} color={colors.white} />
          <Text style={classStyle("admin-screen__add-button-text")}>지역 추가</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator style={classStyle("admin-screen__loading")} />
      ) : (
        <ScrollView style={classStyle("admin-screen__list", "admin-screen__region-list")}>
          {regions.map((region) => (
            <View key={region.id} style={classStyle("admin-screen__region-card")}>
              <View style={classStyle("admin-screen__region-row")}>
                <TouchableOpacity
                  style={classStyle("admin-screen__region-toggle")}
                  onPress={() => handleToggleRegion(region.id!)}
                >
                  {expandedRegionId === region.id
                    ? <ChevronDown size={16} color={colors.textSecondary} />
                    : <ChevronRight size={16} color={colors.textSecondary} />
                  }
                  <Text style={classStyle("admin-screen__region-name")}>{region.regionName}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={classStyle("admin-screen__edit-button")} onPress={() => openEditRegion(region)}>
                  <Edit2 size={15} color={colors.info} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteRegion(region.id!, region.regionName ?? "")}>
                  <Trash2 size={15} color={colors.error} />
                </TouchableOpacity>
              </View>

              {expandedRegionId === region.id && (
                <View style={classStyle("admin-screen__detail-divider")}>
                  {(regionDetails[region.id!] ?? []).map((detail) => (
                    <View key={detail.id} style={classStyle("admin-screen__detail-row")}>
                      <Text style={classStyle("admin-screen__detail-name")}>{detail.regionDetailName}</Text>
                      <TouchableOpacity style={classStyle("admin-screen__edit-button")} onPress={() => openEditDetail(detail, region.id!)}>
                        <Edit2 size={14} color={colors.info} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeleteDetail(detail.id!, detail.regionDetailName ?? "", region.id!)}>
                        <Trash2 size={14} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <TouchableOpacity style={classStyle("admin-screen__add-detail-button")} onPress={() => openCreateDetail(region.id!)}>
                    <Plus size={14} color={colors.primary} />
                    <Text style={classStyle("admin-screen__add-detail-text")}>구/군 추가</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      <Modal visible={showModal} transparent animationType="fade" onRequestClose={() => setShowModal(false)}>
        <View style={classStyle("admin-screen__modal-overlay")}>
          <View style={classStyle("admin-screen__modal-content")}>
            <Text style={classStyle("admin-screen__modal-title")}>
              {modalType === "create" ? "추가" : "수정"} — {modalMode === "region" ? "지역" : "구/군"}
            </Text>
            <TextInput
              style={classStyle("admin-screen__modal-input")}
              placeholder={modalMode === "region" ? "예) 서울" : "예) 강남구"}
              value={modalValue}
              onChangeText={setModalValue}
              autoFocus
            />
            <View style={classStyle("admin-screen__modal-buttons")}>
              <TouchableOpacity style={classStyle("admin-screen__modal-cancel-button")} onPress={() => setShowModal(false)}>
                <Text style={classStyle("admin-screen__modal-cancel-text")}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={classStyle("admin-screen__modal-submit-button")} onPress={handleSubmit}>
                <Text style={classStyle("admin-screen__modal-submit-text")}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
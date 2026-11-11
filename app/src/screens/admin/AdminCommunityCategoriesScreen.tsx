import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Trash2, Plus, Edit2, RefreshCw } from "lucide-react";
import {
  getCommunity,
  getCategoriesByCommunity,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/services";
import type { CategoryDTO } from "@/types/category";
import { colors } from "@/styles";
import { styles } from "@/styles/screens/admin/AdminScreen.styles";

export function AdminCommunityCategoriesScreen() {
  const navigate = useNavigate();
  const { communityId: communityIdParam } = useParams();
  const communityId = Number(communityIdParam);

  const [communityName, setCommunityName] = useState("");
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"create" | "edit">("create");
  const [modalValue, setModalValue] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadCategories = useCallback(async () => {
    if (!communityId || Number.isNaN(communityId)) return;
    setLoading(true);
    try {
      const res = await getCategoriesByCommunity(communityId);
      setCategories(res.data ?? []);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    if (!communityId || Number.isNaN(communityId)) return;
    void getCommunity(communityId)
      .then((res) => setCommunityName(res.data.communityName ?? ""))
      .catch(() => setCommunityName(""));
    void loadCategories();
  }, [communityId, loadCategories]);

  const handleSubmit = async () => {
    if (!modalValue.trim() || !communityId || Number.isNaN(communityId)) return;
    try {
      if (modalType === "create") {
        await createCategory({ name: modalValue.trim(), communityId });
      } else if (editingId) {
        await updateCategory(editingId, {
          name: modalValue.trim(),
          communityId,
        });
      }
      await loadCategories();
      setShowModal(false);
    } catch {
      alert("저장에 실패했습니다.");
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`'${name}' 카테고리를 삭제하시겠습니까?`)) return;
    try {
      await deleteCategory(id);
      await loadCategories();
    } catch {
      alert("삭제에 실패했습니다.");
    }
  };

  const openCreateModal = () => {
    setModalType("create");
    setModalValue("");
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (cat: CategoryDTO) => {
    setModalType("edit");
    setModalValue(cat.name);
    setEditingId(cat.id);
    setShowModal(true);
  };

  return (
    <View style={styles.container}>
      <View id="admin-screen-header">
        <TouchableOpacity
          id="admin-screen-back-row"
          onPress={() => navigate("/admin/communities")}
        >
          <ArrowLeft size={18} color="#333" />
          <Text id="admin-screen-back-text">커뮤니티 관리</Text>
        </TouchableOpacity>
        <View id="admin-screen-header-row">
          <Text id="admin-screen-header-title-no-margin">
            {communityName ? `${communityName} · 카테고리 관리` : "카테고리 관리"}
          </Text>
          <TouchableOpacity onPress={() => loadCategories()}>
            <RefreshCw size={18} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.addButtonRow}>
        <TouchableOpacity style={styles.addButton} onPress={openCreateModal}>
          <Plus size={16} color={colors.white} />
          <Text style={styles.addButtonText}>카테고리 추가</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tableHeader}>
        <View style={styles.colNarrow}>
          <Text style={styles.tableHeaderText}>ID</Text>
        </View>
        <View style={styles.colNormal}>
          <Text style={styles.tableHeaderText}>카테고리명</Text>
        </View>
        <View style={styles.colAction}>
          <Text style={[styles.tableHeaderText, styles.tableHeaderTextCenter]}>수정</Text>
        </View>
        <View style={styles.colDelete}>
          <Text style={[styles.tableHeaderText, styles.tableHeaderTextCenter]}>삭제</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : categories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>카테고리가 없어요</Text>
          </View>
        ) : (
          categories.map((cat) => (
            <View key={cat.id} style={styles.tableRow}>
              <Text style={[styles.tableCellSub, styles.colNarrow]}>{cat.id}</Text>
              <Text style={[styles.tableCell, styles.colNormal]} numberOfLines={1}>
                {cat.name}
              </Text>
              <View style={styles.colAction}>
                <TouchableOpacity
                  style={styles.iconActionButton}
                  onPress={() => openEditModal(cat)}
                >
                  <Edit2 size={16} color={colors.info} />
                </TouchableOpacity>
              </View>
              <View style={styles.colDelete}>
                <TouchableOpacity
                  style={styles.deleteIconButton}
                  onPress={() => void handleDelete(cat.id, cat.name)}
                >
                  <Trash2 size={16} color="#F44336" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              카테고리 {modalType === "create" ? "추가" : "수정"}
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="카테고리 이름"
              value={modalValue}
              onChangeText={setModalValue}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowModal(false)}
              >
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

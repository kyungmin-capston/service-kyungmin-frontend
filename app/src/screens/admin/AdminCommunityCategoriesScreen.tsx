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
import { classStyle } from "@/styles/classNames";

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
    <View style={classStyle("admin-screen__container")}>
      <View style={classStyle("admin-screen-header")}>
        <TouchableOpacity
          style={classStyle("admin-screen-back-row")}
          onPress={() => navigate("/admin/communities")}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
          <Text style={classStyle("admin-screen-back-text")}>커뮤니티 관리</Text>
        </TouchableOpacity>
        <View style={classStyle("admin-screen-header-row")}>
          <Text style={classStyle("admin-screen-header-title-no-margin")}>
            {communityName ? `${communityName} · 카테고리 관리` : "카테고리 관리"}
          </Text>
          <TouchableOpacity onPress={() => loadCategories()}>
            <RefreshCw size={18} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={classStyle("admin-screen__add-button-row")}>
        <TouchableOpacity style={classStyle("admin-screen__add-button")} onPress={openCreateModal}>
          <Plus size={16} color={colors.white} />
          <Text style={classStyle("admin-screen__add-button-text")}>카테고리 추가</Text>
        </TouchableOpacity>
      </View>

      <View style={classStyle("admin-screen__table-header")}>
        <View style={classStyle("admin-screen__col-narrow")}>
          <Text style={classStyle("admin-screen__table-header-text")}>ID</Text>
        </View>
        <View style={classStyle("admin-screen__col-normal")}>
          <Text style={classStyle("admin-screen__table-header-text")}>카테고리명</Text>
        </View>
        <View style={classStyle("admin-screen__col-action")}>
          <Text style={classStyle("admin-screen__table-header-text", "admin-screen__table-header-text-center")}>수정</Text>
        </View>
        <View style={classStyle("admin-screen__col-delete")}>
          <Text style={classStyle("admin-screen__table-header-text", "admin-screen__table-header-text-center")}>삭제</Text>
        </View>
      </View>

      <ScrollView style={classStyle("admin-screen__list")}>
        {loading ? (
          <ActivityIndicator style={classStyle("admin-screen__loading")} />
        ) : categories.length === 0 ? (
          <View style={classStyle("admin-screen__empty-container")}>
            <Text style={classStyle("admin-screen__empty-text")}>카테고리가 없어요</Text>
          </View>
        ) : (
          categories.map((cat) => (
            <View key={cat.id} style={classStyle("admin-screen__table-row")}>
              <Text style={classStyle("admin-screen__table-cell-sub", "admin-screen__col-narrow")}>{cat.id}</Text>
              <Text style={classStyle("admin-screen__table-cell", "admin-screen__col-normal")} numberOfLines={1}>
                {cat.name}
              </Text>
              <View style={classStyle("admin-screen__col-action")}>
                <TouchableOpacity
                  style={classStyle("admin-screen__icon-action-button")}
                  onPress={() => openEditModal(cat)}
                >
                  <Edit2 size={16} color={colors.info} />
                </TouchableOpacity>
              </View>
              <View style={classStyle("admin-screen__col-delete")}>
                <TouchableOpacity
                  style={classStyle("admin-screen__delete-icon-button")}
                  onPress={() => void handleDelete(cat.id, cat.name)}
                >
                  <Trash2 size={16} color={colors.error} />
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
        <View style={classStyle("admin-screen__modal-overlay")}>
          <View style={classStyle("admin-screen__modal-content")}>
            <Text style={classStyle("admin-screen__modal-title")}>
              카테고리 {modalType === "create" ? "추가" : "수정"}
            </Text>
            <TextInput
              style={classStyle("admin-screen__modal-input")}
              placeholder="카테고리 이름"
              value={modalValue}
              onChangeText={setModalValue}
              autoFocus
            />
            <View style={classStyle("admin-screen__modal-buttons")}>
              <TouchableOpacity
                style={classStyle("admin-screen__modal-cancel-button")}
                onPress={() => setShowModal(false)}
              >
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

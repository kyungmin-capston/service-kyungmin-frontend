import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Modal } from "react-native";
import { Trash2, Plus, Edit2 } from "lucide-react";
import { getCategoriesByCommunity, createCategory, updateCategory, deleteCategory, searchCommunities } from "@/services";
import type { CategoryDTO } from "@/types/category";
import type { CommunityDTO } from "@/types/community";
import { CategorySelect } from "@/components/common";
import { colors, spacing, borderRadius } from "@/styles";

export function AdminCategoriesScreen() {
  const [communities, setCommunities] = useState<CommunityDTO[]>([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState<number | null>(null);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"create" | "edit">("create");
  const [modalValue, setModalValue] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    searchCommunities({ page: 0, size: 100, sortType: "LATEST" })
      .then((res) => setCommunities(res.data.content ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedCommunityId) { setCategories([]); return; }
    loadCategories();
  }, [selectedCommunityId]);

  const loadCategories = async () => {
    if (!selectedCommunityId) return;
    setLoading(true);
    try {
      const res = await getCategoriesByCommunity(selectedCommunityId);
      setCategories(res.data ?? []);
    } catch {} finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    if (!modalValue.trim() || !selectedCommunityId) return;
    try {
      if (modalType === "create") {
        await createCategory({ name: modalValue.trim(), communityId: selectedCommunityId });
      } else if (editingId) {
        await updateCategory(editingId, { name: modalValue.trim(), communityId: selectedCommunityId });
      }
      await loadCategories();
      setShowModal(false);
    } catch { alert("저장에 실패했습니다."); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`'${name}' 카테고리를 삭제하시겠습니까?`)) return;
    try {
      await deleteCategory(id);
      await loadCategories();
    } catch { alert("삭제에 실패했습니다."); }
  };

  const communityOptions = communities
    .filter((c) => c.id != null && c.communityName != null)
    .map((c) => ({ id: c.id, name: c.communityName }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.backgroundCream }}>
      <View style={{
        backgroundColor: colors.white, paddingHorizontal: spacing.xl,
        paddingTop: spacing.xl, paddingBottom: spacing.lg,
        borderBottomWidth: 1, borderBottomColor: colors.gray200,
      }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginBottom: spacing.md }}>
          카테고리 관리
        </Text>
        <CategorySelect
          categories={communityOptions}
          value={selectedCommunityId}
          onChange={(id) => setSelectedCommunityId(id)}
          label="커뮤니티 선택"
        />
      </View>

      {!selectedCommunityId ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: colors.textSecondary }}>커뮤니티를 선택해주세요</Text>
        </View>
      ) : (
        <>
          <View style={{
            flexDirection: "row", justifyContent: "flex-end",
            paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
          }}>
            <TouchableOpacity
              onPress={() => { setModalType("create"); setModalValue(""); setShowModal(true); }}
              style={{
                flexDirection: "row", alignItems: "center", gap: spacing.xs,
                backgroundColor: colors.primary, borderRadius: borderRadius.md,
                paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
              }}
            >
              <Plus size={16} color={colors.white} />
              <Text style={{ color: colors.white, fontWeight: "600", fontSize: 13 }}>카테고리 추가</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1, paddingHorizontal: spacing.lg }}>
            {loading ? (
              <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
            ) : categories.length === 0 ? (
              <View style={{ padding: 40, alignItems: "center" }}>
                <Text style={{ color: colors.textSecondary }}>카테고리가 없어요</Text>
              </View>
            ) : (
              categories.map((cat) => (
                <View key={cat.id} style={{
                  flexDirection: "row", alignItems: "center",
                  backgroundColor: colors.white, borderRadius: borderRadius.md,
                  paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
                  marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.gray200,
                }}>
                  <Text style={{ flex: 1, fontSize: 14, color: colors.textPrimary }}>{cat.name}</Text>
                  <TouchableOpacity
                    onPress={() => { setModalType("edit"); setModalValue(cat.name); setEditingId(cat.id); setShowModal(true); }}
                    style={{ padding: spacing.xs, marginRight: spacing.sm }}
                  >
                    <Edit2 size={15} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(cat.id, cat.name)}>
                    <Trash2 size={15} color={colors.error} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>
        </>
      )}

      <Modal visible={showModal} transparent animationType="fade" onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" }}>
          <View style={{
            backgroundColor: colors.white, borderRadius: borderRadius.xl,
            padding: spacing.xl, width: "80%", gap: spacing.md,
          }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.textPrimary }}>
              카테고리 {modalType === "create" ? "추가" : "수정"}
            </Text>
            <TextInput
              style={{
                backgroundColor: colors.backgroundCream, borderRadius: borderRadius.md,
                paddingHorizontal: spacing.md, paddingVertical: spacing.md,
                fontSize: 15, color: colors.textPrimary,
                borderWidth: 1, borderColor: colors.gray200,
              }}
              placeholder="카테고리 이름"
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
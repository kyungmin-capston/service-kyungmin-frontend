import { StyleSheet } from "react-native";
import { colors, spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundCream,
  },

  // 헤더
  header: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  headerTitleNoMargin: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  backText: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  // 검색바
  searchRow: {
    flexDirection: "row",
    gap: spacing.md,
    flexWrap: "wrap",
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.gray100,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    minWidth: 150,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  searchButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
  },
  searchButtonText: {
    color: colors.white,
    fontWeight: "600",
  },
  resetButton: {
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.gray200,
  },

  // 테이블
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.gray100,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  tableHeaderTextCenter: {
    textAlign: "center",
    width: "100%",
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    backgroundColor: colors.white,
  },
  tableRowPressable: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    backgroundColor: colors.white,
  },
  tableCell: {
    fontSize: 13,
    color: colors.textPrimary,
  },
  tableCellSub: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  tableCellSmall: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  colNarrow: {
    flex: 0.5,
  },
  colNormal: {
    flex: 1,
  },
  colAction: {
    flex: 0.7,
    alignItems: "center",
    justifyContent: "center",
  },
  colDelete: {
    flex: 0.5,
    alignItems: "center",
    justifyContent: "center",
  },
  colWide: {
    flex: 1.2,
  },
  rowTitleCell: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  rowActionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 64,
  },
  rowActionButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "600",
  },
  rowActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: spacing.xs,
  },
  iconActionButton: {
    padding: spacing.xs,
  },
  paginationLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  deleteButton: {
    flex: 0.5,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xs,
  },
  deleteIconButton: {
    padding: spacing.xs,
    alignItems: "center",
    justifyContent: "center",
  },

  // 빈 상태
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    color: colors.textSecondary,
  },

  // 페이지네이션
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },
  paginationText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  paginationButtons: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  pageButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  pageButtonActive: {
    borderColor: colors.primary,
  },
  pageButtonDisabled: {
    borderColor: colors.gray200,
  },
  pageButtonText: {
    fontSize: 13,
    color: colors.primary,
  },
  pageButtonTextDisabled: {
    fontSize: 13,
    color: colors.textTertiary,
  },

  // 추가 버튼
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  addButtonText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 13,
  },
  addButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },

  // 모달
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: "80%",
    gap: spacing.md,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  modalInput: {
    backgroundColor: colors.backgroundCream,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  modalButtons: {
    flexDirection: "row",
    gap: spacing.md,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: "center",
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  modalCancelText: {
    color: colors.textSecondary,
  },
  modalSubmitButton: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: "center",
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
  },
  modalSubmitText: {
    color: colors.white,
    fontWeight: "600",
  },

  // 지역 관련
  regionCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  regionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  regionName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  regionToggle: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
    backgroundColor: colors.backgroundCream,
  },
  detailName: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    marginLeft: spacing.md,
  },
  detailDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },
  addDetailButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  addDetailText: {
    fontSize: 13,
    color: colors.primary,
  },
  editButton: {
    padding: spacing.xs,
    marginRight: spacing.sm,
  },

  // 카테고리
  categoryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  categoryName: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
  },
  categoryEmpty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryEmptyText: {
    color: colors.textSecondary,
  },
  categorySelectHint: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
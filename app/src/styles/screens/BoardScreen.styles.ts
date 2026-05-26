import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundCream,
  },
  header: {
    backgroundColor: colors.dark,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  headerAvatar: {
    width: 32,
    height: 32,
    borderRadius: spacing.lg,
    backgroundColor: colors.gray200,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.white,
  },
  scrollContainer: {
    flex: 1,
  },
  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: 20,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: spacing.xl,
    backgroundColor: "#FFE5B4",
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    fontSize: 24,
  },
  boardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
    lineHeight: 22,
  },
  fireEmoji: {
    fontSize: 16,
  },
  tagsContainer: {
    flexDirection: "row",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.gray100,
    borderRadius: borderRadius.lg,
  },
  tagText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  manageRow: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  manageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.accentYellowLight,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accentYellow,
  },
  manageButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  categoryContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  categoryLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  categoryValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  arrow: {
    fontSize: 14,
    color: colors.textTertiary,
  },
  writeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xxl,
  },
  writeButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textPrimary,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  searchButton: {
    flex: 1,
    backgroundColor: colors.gray100,
    borderRadius: borderRadius.md,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
  },
  searchButtonText: {
    fontSize: 14,
    color: colors.textTertiary,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.gray100,
    borderRadius: borderRadius.md,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
  },
  filterText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  tableContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: colors.background,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderTopLeftRadius: borderRadius.md,
    borderTopRightRadius: borderRadius.md,
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: colors.white,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  tableCell: {
    fontSize: 13,
    color: colors.textPrimary,
  },
  col1: {
    flex: 2,
  },
  col2: {
    flex: 1,
    textAlign: "center",
  },
  col3: {
    width: 50,
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  pageButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: borderRadius.sm,
    backgroundColor: colors.textPrimary,
  },
  pageButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.white,
  },
  pageText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

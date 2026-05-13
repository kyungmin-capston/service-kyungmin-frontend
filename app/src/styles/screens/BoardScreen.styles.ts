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
  scrollContent: {
    paddingBottom: 120,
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
  tagsScroll: {
    flexGrow: 0,
    marginBottom: spacing.lg,
  },
  tagsContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  tag: {
    flexShrink: 0,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.gray100,
    borderRadius: borderRadius.lg,
  },
  tagActive: {
    backgroundColor: colors.primary,
  },
  tagText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  tagTextActive: {
    color: colors.white,
    fontWeight: "600",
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
  searchInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.gray100,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 6,
    minHeight: 36,
  },
  searchSubmit: {
    padding: spacing.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  searchClearSymbol: {
    fontSize: 20,
    lineHeight: 22,
    color: colors.textTertiary,
    paddingHorizontal: spacing.xs,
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
  floatingButton: {
    position: "absolute",
    bottom: spacing.xl,
    right: spacing.xl,
    zIndex: 20,
    elevation: 8,
    backgroundColor: colors.accentYellow,
    borderRadius: 30,
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  },
});

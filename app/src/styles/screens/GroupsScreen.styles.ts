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
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.white,
  },
  scrollContainer: {
    flex: 1,
  },
  section: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  myGroupsGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  myGroupCard: {
    alignItems: "center",
    gap: borderRadius.sm,
    width: 80,
  },
  myGroupImage: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.gray200,
  },
  addGroupButton: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.xs,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  removeGroupButton: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: colors.accentYellow,
    borderRadius: borderRadius.lg,
    padding: spacing.xs,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  myGroupName: {
    fontSize: 12,
    color: colors.textPrimary,
    textAlign: "center",
    width: 80,
    lineHeight: 16,
  },
  locationRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  dropdown: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  dropdownText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  groupsList: {
    gap: spacing.md,
  },
  groupCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.accentYellowLight,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  groupImage: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.md,
    backgroundColor: colors.gray200,
  },
  groupInfo: {
    flex: 1,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  groupDescription: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  joinButton: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xxl,
    padding: borderRadius.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: 20,
    width: "80%",
    maxHeight: "70%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.lg,
    textAlign: "center",
  },
  modalList: {
    maxHeight: 300,
  },
  modalItem: {
    paddingVertical: spacing.lg,
    paddingHorizontal: 20,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  modalItemSelected: {
    backgroundColor: colors.accentYellow,
  },
  modalItemText: {
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: "center",
  },
  modalItemTextSelected: {
    fontWeight: "600",
  },
  loadingContainer: {
  marginVertical: spacing.lg,
  alignItems: "center",
  },
  endMessage: {
    textAlign: "center",
    padding: spacing.lg,
    color: colors.textTertiary,
    fontSize: 13,
  },
});

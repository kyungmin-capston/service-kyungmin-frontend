import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    padding: 20,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    flex: 1,
    marginLeft: spacing.lg,
  },
  profileName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  profileEmail: {
    fontSize: 14,
    color: colors.textTertiary,
  },
  editButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  editButtonText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  settingsGroup: {
    marginBottom: spacing.lg,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textTertiary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    textTransform: "uppercase",
  },
  settingsList: {
    backgroundColor: colors.white,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  settingTitle: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  version: {
    fontSize: 12,
    color: colors.textTertiary,
    textAlign: "center",
    marginTop: spacing.xxl,
  },
  withdrawMessage: {
    fontSize: 13,
    textAlign: "center",
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  withdrawError: {
    color: colors.error,
  },
  withdrawPending: {
    color: colors.textSecondary,
  },
  confirmModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  confirmModalCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: "100%",
    maxWidth: 340,
  },
  confirmModalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: "center",
  },
  confirmModalBody: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  confirmModalActions: {
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "stretch",
  },
  confirmModalBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmModalBtnCancel: {
    backgroundColor: colors.gray100,
  },
  confirmModalBtnCancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  confirmModalBtnDanger: {
    backgroundColor: colors.error,
  },
  confirmModalBtnDangerText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.white,
  },
});

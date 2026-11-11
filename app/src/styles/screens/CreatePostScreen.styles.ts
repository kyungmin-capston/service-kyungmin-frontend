import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundCream,
  },
  scrollContainer: {
    flex: 1,
  },
  categorySection: {
    marginTop: spacing.lg,
    marginHorizontal: spacing.lg,
  },
  categorySectionLabel: {
    fontSize: 14,
    color: colors.textTertiary,
    marginBottom: spacing.sm,
  },
  categorySelect: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    gap: spacing.sm,
  },
  categorySelectDisabled: {
    opacity: 0.7,
  },
  categorySelectText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  categorySelectTextMuted: {
    fontWeight: "500",
    color: colors.textTertiary,
  },
  categoryModalRoot: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  categoryModalSheet: {
    width: "88%",
    maxWidth: 360,
    maxHeight: "55%",
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    zIndex: 1,
  },
  categoryModalTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  categoryModalList: {
    maxHeight: 280,
  },
  categoryOption: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
  },
  categoryOptionSelected: {
    backgroundColor: colors.primaryLight,
  },
  categoryOptionText: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  categoryOptionTextSelected: {
    fontWeight: "600",
    color: colors.primary,
  },
  inputSection: {
    marginTop: spacing.lg,
    marginHorizontal: spacing.lg,
  },
  inputLabel: {
    fontSize: 14,
    color: colors.textTertiary,
    marginBottom: spacing.sm,
  },
  titleInput: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 14,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  contentInput: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 14,
    color: colors.textPrimary,
    height: 150,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  imageSection: {
    gap: spacing.md,
  },
  attachedImage: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.gray200,
  },
  imageUrlInput: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 12,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.gray200,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: "600",
  },
  submitButton: {
    flex: 1,
    backgroundColor: colors.accentYellow,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
    alignItems: "center",
  },
  submitButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
});

import { StyleSheet } from "react-native";
import { colors, spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  previewList: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  previewItem: {
    position: "relative",
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.gray200,
  },
  removeIconButton: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  previewPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.gray100,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.gray200,
    borderStyle: "dashed",
  },
  meta: {
    gap: spacing.xs,
  },
  statusText: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  errorText: {
    fontSize: 12,
    color: colors.primary,
  },
  uploadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pickButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: borderRadius.lg,
    paddingVertical: 12,
    alignItems: "center",
  },
  pickButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  disabled: {
    opacity: 0.5,
  },
});

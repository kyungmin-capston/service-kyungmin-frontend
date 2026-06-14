import { StyleSheet } from "react-native";
import type { CSSProperties } from "react";
import { colors, spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  triggerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.backgroundCream,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.gray200,
    gap: spacing.sm,
  },
  triggerRowDisabled: {
    opacity: 0.5,
  },
  triggerTextWrap: {
    flex: 1,
  },
  selectedText: {
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: "500",
  },
  placeholderText: {
    fontSize: 15,
    color: colors.placeholder,
  },
  triggerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
    alignItems: "center",
    justifyContent: "center",
  },
  clearButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    width: "100%",
    maxWidth: 320,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.gray200,
    zIndex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  modalCloseButton: {
    padding: spacing.xs,
  },
  calendarWrap: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
});

export const calendarPanelWeb: CSSProperties = {
  width: "100%",
};

export const pickerRowWeb: CSSProperties = {
  display: "flex",
  flexDirection: "row",
  gap: spacing.sm,
  paddingTop: spacing.xs,
  paddingBottom: spacing.xs,
};

export const selectWeb: CSSProperties = {
  flex: 1,
  appearance: "none",
  WebkitAppearance: "none",
  backgroundColor: colors.backgroundCream,
  border: `1px solid ${colors.gray200}`,
  borderRadius: 8,
  padding: "10px 12px",
  fontSize: 15,
  color: colors.textPrimary,
  fontFamily: "inherit",
  cursor: "pointer",
};

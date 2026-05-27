import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl,
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  pageButton: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: spacing.xs,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: borderRadius.sm,
    backgroundColor: colors.gray100,
  },
  pageButtonActive: {
    backgroundColor: colors.textPrimary,
  },
  pageButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.white,
  },
  pageLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  ellipsis: {
    fontSize: 14,
    color: colors.textSecondary,
    paddingHorizontal: spacing.xs,
  },
});

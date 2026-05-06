import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
    boxShadow: "0 -2px 4px rgba(0, 0, 0, 0.05)",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.sm,
  },
  label: {
    fontSize: 12,
    marginTop: spacing.xs,
    color: colors.textTertiary,
  },
  activeLabel: {
    color: colors.primary,
    fontWeight: "600",
  },
});

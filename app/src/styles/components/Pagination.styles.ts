import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl,
    gap: 6,
    flexWrap: "nowrap",
    alignSelf: "center",
  },
  navButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  navLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.textSecondary,
    lineHeight: 18,
  },
  pageButton: {
    width: 34,
    height: 34,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  pageButtonActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  pageButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.white,
  },
  pageLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  ellipsis: {
    width: 20,
    textAlign: "center",
    fontSize: 16,
    color: colors.textTertiary,
    lineHeight: 18,
  },
});

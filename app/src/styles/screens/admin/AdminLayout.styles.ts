import { StyleSheet } from "react-native";
import { colors, spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: colors.background,
    width: "100%",
    minHeight: "100%",
  },

  // 사이드바
  sidebar: {
    backgroundColor: colors.dark,
    paddingTop: spacing.xl,
    minHeight: "100%",
  },
  sidebarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
    marginBottom: spacing.md,
  },
  sidebarHeaderCenter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
    marginBottom: spacing.md,
  },
  sidebarTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.xs,
    borderRadius: borderRadius.md,
    gap: spacing.md,
  },
  navItemActive: {
    backgroundColor: colors.primary,
  },
  navItemInactive: {
    backgroundColor: "transparent",
  },
  navItemText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "400",
  },
  navItemTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  navItemTextInactive: {
    color: colors.textTertiary,
  },
  homeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.xl,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    gap: spacing.md,
  },
  homeButtonText: {
    fontSize: 14,
    color: colors.textTertiary,
  },

  // 메인 콘텐츠
  content: {
    flex: 1,
  },
});
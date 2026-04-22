import { StyleSheet } from "react-native";
import { colors } from "./colors";
import { spacing, borderRadius } from "./spacing";

export const commonStyles = StyleSheet.create({
  // Containers
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  containerCream: {
    flex: 1,
    backgroundColor: colors.backgroundCream,
  },

  // Headers
  header: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  headerDark: {
    backgroundColor: colors.dark,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  headerTitleLight: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.white,
  },

  // Cards
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  cardShadow: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },

  // Buttons
  button: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xxxl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  buttonOutline: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xxxl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonOutlineText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "600",
  },

  // Layout
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowSpaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // Text
  textPrimary: {
    color: colors.textPrimary,
  },
  textSecondary: {
    color: colors.textSecondary,
  },
  textTertiary: {
    color: colors.textTertiary,
  },
  textWhite: {
    color: colors.white,
  },

  // Badges
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryLight,
  },
  badgeText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "500",
  },

  // Inputs
  input: {
    backgroundColor: colors.gray50,
    borderRadius: borderRadius.xxl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: colors.textPrimary,
  },
});

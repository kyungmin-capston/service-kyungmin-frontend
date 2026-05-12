import type { CSSProperties } from "react";
import { StyleSheet } from "react-native";
import { borderRadius, colors, spacing } from "@/styles";

/** 웹 `<select>` 전용 — `input`과 동일 토큰으로 정렬 */
export const selectWeb: CSSProperties = {
  width: "100%",
  height: 48,
  boxSizing: "border-box",
  backgroundColor: colors.white,
  border: `1px solid ${colors.gray200}`,
  borderRadius: borderRadius.md,
  paddingLeft: spacing.md,
  paddingRight: spacing.md,
  fontSize: 16,
  color: colors.textPrimary,
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundCream,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxxl,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.textPrimary,
  },
  error: {
    marginTop: spacing.md,
    fontSize: 13,
    color: colors.error,
  },
  submit: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  submitText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  secondary: {
    marginTop: spacing.md,
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  secondaryText: {
    fontSize: 14,
    color: colors.textSecondary,
    textDecorationLine: "underline",
  },
});


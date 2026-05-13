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
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxxl,
  },

  // 헤더
  header: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  headerEmoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
  },

  // 카드 섹션
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
    marginBottom: spacing.md,
    letterSpacing: 0.5,
  },

  // 라벨
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  label: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  requiredBadge: {
    marginLeft: spacing.xs,
    backgroundColor: colors.primary + "20", // 투명도 추가
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  requiredText: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: "600",
  },

  // 인풋
  input: {
    backgroundColor: colors.backgroundCream,
    borderWidth: 1.5,
    borderColor: colors.gray200,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },

  // 에러
  error: {
    marginTop: spacing.md,
    fontSize: 13,
    color: colors.error,
    textAlign: "center",
    backgroundColor: colors.error + "10",
    padding: spacing.sm,
    borderRadius: borderRadius.md,
  },

  // 버튼
  submit: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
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
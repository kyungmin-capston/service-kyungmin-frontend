import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundCream,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
  },

  // 헤더
  header: {
    alignItems: "center",
    marginBottom: spacing.xxxl,
  },
  headerEmoji: {
    fontSize: 56,
    marginBottom: spacing.md,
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
  },

  // 입력 카드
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

  // 로그인 버튼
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

  // 하단 링크들
  linkRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.lg,
    gap: 8,
  },
  divider: {
    fontSize: 13,
    color: colors.gray200,
  },
  secondary: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  secondaryText: {
    fontSize: 13,
    color: colors.textSecondary,
    textDecorationLine: "underline",
  },

  // 회원가입 버튼
  signupButton: {
    marginTop: spacing.md,
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  signupText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "600",
  },
});
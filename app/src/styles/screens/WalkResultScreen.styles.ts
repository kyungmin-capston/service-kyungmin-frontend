import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  backButton: {
    padding: spacing.sm,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  detailStatus: {
    alignItems: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  detailStatusText: {
    color: colors.textSecondary,
    fontSize: 14,
    padding: spacing.lg,
    textAlign: "center",
  },
  detailRetryText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  completionSection: {
    backgroundColor: colors.white,
    alignItems: "center",
    paddingVertical: 40,
    marginBottom: spacing.lg,
  },
  badge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  completionTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  completionSubtitle: {
    fontSize: 14,
    color: colors.textTertiary,
  },
  walkInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
  },
  walkPetImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  walkPetPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  walkInfoText: {
    flex: 1,
  },
  walkPetName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  walkDate: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    padding: spacing.lg,
  },
  statCard: {
    width: "48%",
    backgroundColor: colors.white,
    padding: 20,
    borderRadius: borderRadius.xl,
    alignItems: "center",
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.xxxl,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    marginBottom: borderRadius.sm,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  evaluationCard: {
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    gap: spacing.sm,
  },
  evaluationTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  evaluationLevel: {
    fontSize: 17,
    fontWeight: "700",
  },
  evaluationHeadline: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  evaluationSource: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  evaluationText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  evaluationDisclaimer: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },
  historyButton: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: borderRadius.xxxl,
    paddingVertical: spacing.lg,
    alignItems: "center",
  },
  historyButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "700",
  },
  doneButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xxxl,
    paddingVertical: spacing.lg,
    alignItems: "center",
  },
  doneButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
});

import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundCream,
  },
  header: {
    backgroundColor: colors.dark,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  headerAvatar: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.gray200,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.white,
  },
  scrollContainer: {
    flex: 1,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
    padding: spacing.lg,
    textAlign: "center",
  },
  calendarSection: {
    padding: spacing.lg,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  monthSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  monthControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  monthButton: {
    padding: spacing.xs,
  },
  monthLabel: {
    minWidth: 92,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  weekScrollContainer: {
    backgroundColor: colors.gray100,
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  statusCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.md,
  },
  errorText: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: colors.dark,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.white,
  },
  emptyText: {
    marginTop: spacing.md,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
  },
  dayBox: {
    backgroundColor: colors.gray200,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "flex-end",
    minWidth: 50,
    minHeight: 90,
  },
  dayBoxActive: {
    backgroundColor: "#8B7355",
  },
  barContainer: {
    height: 50,
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  walkBar: {
    width: 4,
    backgroundColor: colors.textPrimary,
    borderRadius: 2,
  },
  walkBarActive: {
    backgroundColor: colors.white,
  },
  dateInfo: {
    alignItems: "center",
    gap: 2,
  },
  dayText: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  dayTextActive: {
    color: colors.white,
  },
  dateText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  dateTextActive: {
    color: colors.white,
  },
  summarySection: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  statsCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
  },
  secondaryStatsCard: {
    marginTop: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: spacing.sm,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textTertiary,
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: colors.gray200,
  },
  aiSection: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
  },
  aiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  aiContent: {
    backgroundColor: colors.accentYellowLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  aiText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textPrimary,
  },
});

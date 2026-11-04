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
    flex: 1,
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
  headerAvatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.backgroundBeige,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flexShrink: 1,
    fontSize: 18,
    fontWeight: "600",
    color: colors.white,
  },
  scrollContainer: {
    flex: 1,
  },
  petStatusCard: {
    margin: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.md,
  },
  petSelectorContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  petOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    maxWidth: 170,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.gray200,
    borderRadius: borderRadius.xxxl,
  },
  petOptionSelected: {
    backgroundColor: colors.backgroundCream,
    borderColor: colors.dark,
  },
  petOptionImage: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  petOptionPlaceholder: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  petOptionName: {
    flexShrink: 1,
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "600",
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
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
    alignItems: "flex-end",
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
  dayColumn: {
    minWidth: 44,
    alignItems: "center",
  },
  barContainer: {
    height: 88,
    width: 44,
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  walkBar: {
    width: 12,
    backgroundColor: colors.backgroundBeige,
    borderRadius: 6,
  },
  dateBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  dateBadgeActive: {
    backgroundColor: "#8B7355",
  },
  todayLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    height: 12,
    marginTop: 3,
  },
  dateText: {
    fontSize: 14,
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
  dailyIntensityText: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: 13,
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
  walkListSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  listStatusText: {
    color: colors.textSecondary,
    fontSize: 14,
    paddingVertical: spacing.md,
    textAlign: "center",
  },
  walkCards: {
    gap: spacing.sm,
  },
  walkCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  walkCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  walkPetImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  walkPetPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backgroundCream,
    alignItems: "center",
    justifyContent: "center",
  },
  walkCardHeading: {
    flex: 1,
  },
  walkPetName: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: "600",
  },
  walkStartTime: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  walkLevelBadge: {
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  walkCardStats: {
    color: colors.textPrimary,
    fontSize: 14,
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

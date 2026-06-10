import { StyleSheet } from "react-native";
import { colors } from "@/styles";
import { spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  mockBadge: {
    marginTop: spacing.xs,
    fontSize: 12,
    fontWeight: "600",
    color: colors.warning,
  },
  mapContainer: {
    flex: 1,
    minHeight: 240,
    backgroundColor: colors.backgroundGreen,
    margin: spacing.lg,
    borderRadius: borderRadius.xl,
    overflow: "hidden",
  },
  mapText: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textSecondary,
    marginTop: spacing.lg,
  },
  mapSubText: {
    fontSize: 14,
    color: colors.textTertiary,
    marginTop: spacing.sm,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  mapSubTextCentered: {
    fontSize: 14,
    color: colors.textTertiary,
    marginTop: spacing.sm,
    textAlign: "center",
  },
  mapSubTextSmall: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: spacing.xs,
    textAlign: "center",
  },
  statsContainer: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: spacing.sm,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  controlsContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  startButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xxxl,
    paddingVertical: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.md,
  },
  startButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "700",
  },
  activeControls: {
    flexDirection: "row",
    gap: spacing.md,
  },
  pauseButton: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xxxl,
    paddingVertical: spacing.lg,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  pauseButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  stopButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xxxl,
    paddingVertical: spacing.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  stopButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  historyButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xxxl,
    paddingVertical: spacing.lg,
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.lg,
  },
  historyButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
});

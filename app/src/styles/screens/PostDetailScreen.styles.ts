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
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  headerActionButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  editButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  deletePostButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
  },
  deletePostButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  content: {
    flex: 1,
  },
  postCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.xxl,
    backgroundColor: colors.gray200,
  },
  postHeaderText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  authorName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  postTime: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 2,
  },
  categoryBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryLight,
  },
  categoryBadgeText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "500",
  },
  postMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  postDate: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  postViews: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  postContent: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  postImages: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  postImage: {
    width: "100%",
    height: 200,
    backgroundColor: colors.gray200,
    borderRadius: borderRadius.lg,
  },
  voteContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  voteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: borderRadius.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xxl,
  },
  likeButton: {
    backgroundColor: colors.accentYellowLight,
  },
  likeButtonActive: {
    backgroundColor: colors.accentYellow,
  },
  dislikeButton: {
    backgroundColor: "#FFE6F0",
  },
  dislikeButtonActive: {
    backgroundColor: "#FFB3D9",
  },
  voteText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  voteTextActive: {
    color: colors.textPrimary,
  },
  commentsSection: {
    backgroundColor: colors.white,
    marginTop: spacing.sm,
    padding: spacing.lg,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  commentCard: {
    flexDirection: "row",
    marginBottom: spacing.lg,
  },
  replyCard: {
    flexDirection: "row",
    marginBottom: spacing.lg,
    marginLeft: 40,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.gray200,
  },
  commentContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.xs,
    gap: spacing.sm,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  commentTime: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
    marginBottom: borderRadius.sm,
  },
  replyButton: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "500",
  },
  inputContainer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
    padding: spacing.md,
  },
  replyIndicator: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  replyIndicatorText: {
    fontSize: 12,
    color: colors.primary,
  },
  replyCancel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: borderRadius.xxl,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
  },
  sendButton: {
    padding: spacing.sm,
  },
});

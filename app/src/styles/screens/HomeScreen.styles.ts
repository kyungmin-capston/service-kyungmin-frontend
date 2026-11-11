import { StyleSheet } from "react-native";
import { colors, spacing, borderRadius } from "@/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundCream,
  },
  scrollContainer: {
    flex: 1,
  },

  // 펫 카드
  dogCardWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  dogCardNavSpacer: {
    width: 36,
  },
  dogCard: {
    flex: 1,
    backgroundColor: colors.backgroundBeige,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  dogCardMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  dogImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.gray200,
  },
  dogInfo: {
    flex: 1,
    gap: 2,
  },
  dogName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  dogDetails: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  walkButton: {
    backgroundColor: colors.accentYellowLight,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  walkButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  navArrowLeft: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: borderRadius.xl,
    padding: spacing.xs,
  },
  navArrowRight: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: borderRadius.xl,
    padding: spacing.xs,
  },
  emptyPetCard: {
    flex: 1,
    minHeight: 88,
    backgroundColor: colors.backgroundBeige,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  emptyPetText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
    textAlign: "center",
  },
  emptyPetSubText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
  },

  // 탭
  tabsContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  tabsContainerWithSort: {
    marginBottom: spacing.lg + spacing.sm,
  },
  tab: {
    backgroundColor: colors.gray100,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  tabActive: {
    backgroundColor: colors.accent,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.white,
  },

  // 정렬 필터
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  sortButtonInline: {
    marginLeft: "auto",
  },
  sortButtonText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  sortButtonTextActive: {
    fontSize: 13,
    color: colors.primary,
  },

  // 커뮤니티 그리드
  boardsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.lg,
  },
  boardCard: {
    width: "46%",
    height: 140,
    padding: spacing.sm,
    marginBottom: spacing.md,
    marginHorizontal: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    
  },
  boardImageContainer: {
    position: "relative",
    borderRadius: borderRadius.lg,
    overflow: "hidden",
    marginBottom: spacing.sm,
    color: colors.gray200,
  },
  boardImage: {
    width: "100%",
    height: 100,
    backgroundColor: colors.gray200,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  hotBadge: {
    position: "absolute",
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  hotBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.black,
  },
  likeBadge: {
    position: "absolute",
    bottom: spacing.sm,
    right: spacing.sm,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  likeText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  membersBadge: {
    position: "absolute",
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  membersText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  boardTitle: {
    fontSize: 12,
    color: colors.textPrimary,
    lineHeight: 16,
  },

  // 인기 게시물
  postsContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  postCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    flexDirection: "column",
    gap: spacing.sm,
  },
  postInfo: {
    justifyContent: "space-between",
  },
  postTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
    lineHeight: 20,
  },
  postAuthor: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  postStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  postStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  postStatText: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  // 인기 답변
  answersContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  answerCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    flexDirection: "row",
    gap: spacing.md,
  },
  answerImage: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.md,
    backgroundColor: colors.gray200,
  },
  answerInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  answerQuestion: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  answerText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  answerMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.xs,
  },
  answerAuthor: {
    fontSize: 11,
    color: colors.textTertiary,
  },
  answerLikes: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  answerLikesText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },

  // 펫 등록 모달
  petModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  petModalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xxxl,
    borderTopRightRadius: borderRadius.xxxl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  petModalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "center",
  },
  petModalLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  petModalInput: {
    backgroundColor: colors.backgroundCream,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  petModalSubmit: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  petModalSubmitText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
  petModalSubmitEdit: {
    backgroundColor: colors.dark,
  },
  petModalCancel: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  petModalCancelText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  petModalDelete: {
    backgroundColor: colors.error,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  petModalDeleteText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 16,
  },

  // 빈 상태
  emptyState: {
    padding: spacing.xxxl,
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyStateEmoji: {
    fontSize: 32,
  },
  emptyStateText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  // 알러지 태그
  allergyInputRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  allergyAddButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    justifyContent: "center",
    alignItems: "center",
  },
  allergyTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  allergyTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: 4,
  },
  allergyTagText: {
    fontSize: 13,
    color: colors.primary,
  },
  allergyHint: {
    fontSize: 11,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },  
});
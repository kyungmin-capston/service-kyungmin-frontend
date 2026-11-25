import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
} from "react-native";
import { useParams, useNavigate, useLocation } from "react-router";
import { ArrowLeft, Eye, Pencil, Send, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import {
  getPost,
  getComments,
  createComment,
  deleteComment,
  upsertPostReaction,
  deletePostReaction,
  deletePost,
  getCommunity,
  getCategory,
  getPosts,
  getPopularPosts,
  getUser,
} from "@/services";
import type { CommentDTO, PostDTO } from "@/types/post";
import type { MemberRank } from "@/types/community";
import { getCurrentUserId } from "@/utils/authStorage";
import { canDeletePost } from "@/utils/community";
import {
  markCommentDeleted,
  nestComments,
  type CommentAuthorProfile,
  type CommentThread,
} from "@/utils/comments";
import { getPostImageUrls, toImageDisplayUrl } from "@/utils/imageUrl";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
import { Pagination } from "@/components/common";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function PostDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [post, setPost] = useState<PostDTO | null>(null);
  const [authorProfileImage, setAuthorProfileImage] = useState<string | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<PostDTO[]>([]);
  const [allPopularPosts, setAllPopularPosts] = useState<PostDTO[]>([]);
  const [relatedPostsPage, setRelatedPostsPage] = useState(1);
  const [relatedPostsTotalPages, setRelatedPostsTotalPages] = useState(1);
  const [relatedPostsLoading, setRelatedPostsLoading] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [comments, setComments] = useState<CommentThread[]>([]);
  const knownCommentsRef = useRef(new Map<number, CommentDTO>());
  const deletedCommentsRef = useRef(new Map<number, CommentDTO>());
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [userVote, setUserVote] = useState<"like" | "dislike" | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [reactionSaving, setReactionSaving] = useState(false);
  const [myCommunityRank, setMyCommunityRank] = useState<MemberRank | null>(null);
  const [isMember, setIsMember] = useState(false);
  const [showMemberOnlyNotice, setShowMemberOnlyNotice] = useState(false);
  const statePostListSource =
    (location.state as { postListSource?: "popular" | "community" } | null)?.postListSource;
  const postListSource =
    new URLSearchParams(location.search).get("source") === "popular"
      ? "popular"
      : statePostListSource ?? "community";

  useEffect(() => {
    setCategoryName("");
    setLikes(0);
    setDislikes(0);
    setUserVote(null);
    loadPost();
    loadComments();
  }, [id]);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [commentDeleting, setCommentDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
  let cancelled = false; 

  setPost(null);
  setComments([]);
  knownCommentsRef.current.clear();
  deletedCommentsRef.current.clear();
  setMyCommunityRank(null);
  setIsMember(false);
  setLikes(0);
  setDislikes(0);
  setUserVote(null);

  const run = async () => {
    setLoading(true);
    try {
      const res = await getPost(Number(id), getCurrentUserId());
      const communityId = res.data.communityId;

      if (!communityId) {
        if (!cancelled) {
          navigate("/", {
            replace: true,
            state: { toast: "접근할 수 없는 게시글입니다." },
          });
        }
        return;
      }

      let member = false;
      let rank: MemberRank | null = null;
      try {
        const communityRes = await getCommunity(communityId, {
          userId: getCurrentUserId(),
        });
        const data = communityRes.data as any;
        const r =data?.myRank ?? null;
        member = data?.joined === true && !!r && r !== "NONE"&& r !== "KICKED";
        rank = member ? r : null;
      } catch (error) {
        console.error("Failed to load community info:", error);
      }

      if (cancelled) return;
      setIsMember(member);
      setMyCommunityRank(rank);
      setPost(res.data);
      applyReactionState(res.data);
      await loadComments();
    } catch (error) {
      console.error("Failed to load post:", error);
    } finally {
      if (!cancelled) setLoading(false);
    }
  };

  run();
  return () => {
    cancelled = true;
  };
}, [id]);

  useEffect(() => {
    let active = true;
    const loadPopularPosts = async () => {
      if (postListSource !== "popular") {
        setAllPopularPosts([]);
        return;
      }
      try {
        setRelatedPostsLoading(true);
        const posts = await getPopularPosts();
        if (active) setAllPopularPosts(posts);
      } catch (error) {
        console.error("Failed to load popular posts:", error);
        if (active) {
          setAllPopularPosts([]);
        }
      } finally {
        if (active) setRelatedPostsLoading(false);
      }
    };
    void loadPopularPosts();
    return () => {
      active = false;
    };
  }, [postListSource]);

  useEffect(() => {
    if (postListSource !== "popular") return;
    const pageSize = 10;
    setRelatedPostsTotalPages(Math.max(1, Math.ceil(allPopularPosts.length / pageSize)));
    setRelatedPosts(
      allPopularPosts.slice((relatedPostsPage - 1) * pageSize, relatedPostsPage * pageSize),
    );
  }, [allPopularPosts, postListSource, relatedPostsPage]);

  useEffect(() => {
    if (!post || postListSource !== "community") return;
    let active = true;
    const loadCommunityPosts = async () => {
      try {
        setRelatedPostsLoading(true);
        const pageSize = 10;
        const res = await getPosts({
          communityId: post.communityId,
          sortType: "LATEST",
          limit: pageSize,
          offset: (relatedPostsPage - 1) * pageSize,
        });
        if (active) {
          setRelatedPosts(res.data.items ?? []);
          setRelatedPostsTotalPages(Math.max(1, Math.ceil(res.data.totalCount / pageSize)));
        }
      } catch (error) {
        console.error("Failed to load community posts:", error);
        if (active) {
          setRelatedPosts([]);
          setRelatedPostsTotalPages(1);
        }
      } finally {
        if (active) setRelatedPostsLoading(false);
      }
    };
    void loadCommunityPosts();
    return () => {
      active = false;
    };
  }, [post?.communityId, postListSource, relatedPostsPage]);

  useEffect(() => {
    setRelatedPostsPage(1);
  }, [id, postListSource]);

  const applyReactionState = (data: PostDTO) => {
    setLikes(data.likeCount ?? 0);
    setDislikes(data.dislikeCount ?? 0);
    if (data.myReactionType === "LIKE") {
      setUserVote("like");
    } else if (data.myReactionType === "DISLIKE") {
      setUserVote("dislike");
    } else {
      setUserVote(null);
    }
  };

  const loadPost = async () => {
    try {
      setLoading(true);
      const res = await getPost(Number(id), getCurrentUserId());
      setPost(res.data);
      applyReactionState(res.data);
      try {
        const userRes = await getUser(res.data.userId);
        setAuthorProfileImage(toImageDisplayUrl(userRes.data.profileImage));
      } catch (error) {
        console.error("Failed to load post author profile:", error);
        setAuthorProfileImage(null);
      }
      try {
        const categoryRes = await getCategory(res.data.categoryId, res.data.communityId);
        setCategoryName(categoryRes.data.name);
      } catch (error) {
        console.error("Failed to load post category:", error);
      }
      try {
        const communityRes = await getCommunity(res.data.communityId, {
          userId: getCurrentUserId(),
        });
        setMyCommunityRank(communityRes.data.myRank ?? null);
      } catch {
        setMyCommunityRank(null);
      }
    } catch (error) {
      console.error("Failed to load post:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const res = await getComments(Number(id));
      const commentsById = new Map<number, CommentDTO>();
      for (const comment of res.data) {
        commentsById.set(comment.id, comment);
        if (comment.deletedAt) {
          deletedCommentsRef.current.set(comment.id, comment);
        }
      }
      for (const [commentId, deletedComment] of deletedCommentsRef.current) {
        const currentComment = commentsById.get(commentId);
        commentsById.set(
          commentId,
          currentComment
            ? { ...currentComment, deletedAt: deletedComment.deletedAt }
            : deletedComment,
        );
      }
      const allComments = [...commentsById.values()];
      knownCommentsRef.current = new Map<number, CommentDTO>();
      for (const comment of allComments) {
        knownCommentsRef.current.set(comment.id, comment);
      }
      const userIds = [...new Set(allComments.map((comment) => comment.userId))];
      const authorProfiles = new Map<number, CommentAuthorProfile>();
      await Promise.all(userIds.map(async (userId) => {
        try {
          const userRes = await getUser(userId);
          authorProfiles.set(userId, {
            name: userRes.data.userNickname?.trim() || `사용자 ${userId}`,
            avatar: toImageDisplayUrl(userRes.data.profileImage) ?? "",
          });
        } catch (error) {
          console.error(`Failed to load comment author ${userId}:`, error);
        }
      }));
      setComments(nestComments(allComments, authorProfiles));
    } catch (error) {
      console.error("Failed to load comments:", error);
    }
  };

  if (loading) {
    return (
      <View style={classStyle("post-detail-screen__container")}>
        <Text style={classStyle("post-detail-screen__post-content")}>로딩 중...</Text>
      </View>
    );
  }

  if (!post) {
    return (
      <View style={classStyle("post-detail-screen__container")}>
        <Text style={classStyle("post-detail-screen__post-content")}>게시물을 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const postImageUrls = getPostImageUrls(post);
  const currentUserId = getCurrentUserId();
  const authorName = post.authorNickname?.trim() || `사용자 ${post.userId}`;
  const isAuthor = post.userId === currentUserId;
  const canDelete = canDeletePost(post.userId, currentUserId, myCommunityRank);

  const handleDeletePost = async () => {
    const message = isAuthor
      ? "이 게시글을 삭제하시겠습니까?"
      : "관리자 권한으로 이 게시글을 삭제하시겠습니까?";
    if (!confirm(message)) return;

    try {
      setDeleting(true);
      await deletePost(post.id);
      navigate(`/board/${post.communityId}`);
    } catch (error) {
      console.error("Failed to delete post:", error);
      alert("게시글 삭제에 실패했습니다.");
    } finally {
      setDeleting(false);
    }
  };

  const submitReaction = async (type: "LIKE" | "DISLIKE") => {
    try {
      const res = await upsertPostReaction(post.id, {
        type,
        userId: getCurrentUserId(),
      });
      return res.data.type;
    } catch (e) {
      console.error("reaction failed", e);
      alert("반응 저장에 실패했습니다.");
      return null;
    }
  };

  const removeReaction = async () => {
    try {
      await deletePostReaction(post.id, getCurrentUserId());
      return true;
    } catch (e) {
      console.error("reaction remove failed", e);
      alert("반응 취소에 실패했습니다.");
      return false;
    }
  };

  const isMyComment = (c: any) => 
    String(c.userId ?? c.author?.id) === String(currentUserId);
  
  const closeDeleteModal = () => {
    if (commentDeleting) return;
    setDeleteTargetId(null);
    setDeleteError("");
  };

  const handleConfirmDeleteComment = async () => {
    if (deleteTargetId === null) return;
    try {
      setCommentDeleting(true);
      setDeleteError("");
      await deleteComment(Number(id), deleteTargetId);
      const deletedAt = new Date().toISOString();
      const knownComment = knownCommentsRef.current.get(deleteTargetId);
      if (knownComment) {
        const deletedComment = { ...knownComment, deletedAt };
        knownCommentsRef.current.set(deleteTargetId, deletedComment);
        deletedCommentsRef.current.set(deleteTargetId, deletedComment);
      }
      setComments((current) =>
        markCommentDeleted(current, deleteTargetId, deletedAt),
      );
      setDeleteTargetId(null);
    } catch (error) {
      console.error("Failed to delete comment:", error);
      setDeleteError("댓글 삭제에 실패했습니다.");
    } finally {
      setCommentDeleting(false);
    } 
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !isMember) return;

    try {
      await createComment(Number(id), {
        userId: getCurrentUserId(),
        parentCommentId: replyTo ?? undefined,
        comment: newComment,
      });
      setNewComment("");
      setReplyTo(null);
      await loadComments();
    } catch (error) {
      console.error("Failed to add comment:", error);
      alert("댓글 작성에 실패했습니다.");
    }
  };

  const handleLike = async () => {
    if (reactionSaving) return;
    if (!isMember) {
      setShowMemberOnlyNotice(true);
      return;
    }

    if (userVote === "like") {
      const prevLikes = likes;
      setReactionSaving(true);
      setLikes(likes - 1);
      setUserVote(null);
      try {
        const ok = await removeReaction();
        if (!ok) {
          setLikes(prevLikes);
          setUserVote("like");
        }
      } finally {
        setReactionSaving(false);
      }
      return;
    }

    const prevVote = userVote;
    const prevLikes = likes;
    const prevDislikes = dislikes;
    setReactionSaving(true);
    setLikes(likes + 1);
    if (userVote === "dislike") {
      setDislikes(dislikes - 1);
    }
    setUserVote("like");

    try {
      const saved = await submitReaction("LIKE");
      if (saved === null) {
        setLikes(prevLikes);
        setDislikes(prevDislikes);
        setUserVote(prevVote);
      }
    } finally {
      setReactionSaving(false);
    }
  };

  const findCommentAuthorName = (commentId: number): string | undefined => {
    const walk = (threads: CommentThread[]): string | undefined => {
      for (const t of threads) {
        if (t.id === commentId) return t.author.name;
        const nested = walk(t.replies);
        if (nested) return nested;
      }
      return undefined;
    };
    return walk(comments);
  };

  const renderCommentInput = (isReply: boolean): ReactNode =>
    isMember ? (
      <View
        style={classStyle(
          "post-detail-screen__input-container",
          isReply && "post-detail-screen__reply-input-container",
        )}
      >
        {isReply && replyTo !== null && (
          <View style={classStyle("post-detail-screen__reply-indicator")}>
            <Text style={classStyle("post-detail-screen__reply-indicator-text")}>
              {findCommentAuthorName(replyTo)}님에게 답글 작성 중
            </Text>
            <TouchableOpacity onPress={() => setReplyTo(null)}>
              <Text style={classStyle("post-detail-screen__reply-cancel")}>취소</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={classStyle("post-detail-screen__input-row")}>
          <TextInput
            style={classStyle("post-detail-screen__input")}
            placeholder={isReply ? "답글을 입력하세요..." : "댓글을 입력하세요..."}
            value={newComment}
            onChangeText={setNewComment}
            multiline
            textAlignVertical="center"
          />
          <TouchableOpacity
            style={classStyle("post-detail-screen__send-button")}
            onPress={handleAddComment}
            accessibilityRole="button"
            accessibilityLabel={isReply ? "답글 작성" : "댓글 작성"}
          >
            <Send
              size={20}
              color={newComment.trim() ? colors.primary : colors.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </View>
    ) : (
      <View style={classStyle("post-detail-screen__input-container")}>
        <Text style={classStyle("post-detail-screen__readonly-notice")}>
          모임에 가입한 회원만 댓글을 작성할 수 있습니다.
        </Text>
      </View>
    );

  const renderComment = (comment: CommentThread, depth: number): ReactNode => (
    <View
      key={comment.id}
      style={depth > 0 ? classStyle("post-detail-screen__reply-thread") : undefined}
    >
      <TouchableOpacity
        style={classStyle(
          depth === 0
            ? "post-detail-screen__comment-card"
            : "post-detail-screen__reply-card",
        )}
        disabled={Boolean(comment.deletedAt)}
        onPress={() => { if (isMember) setReplyTo(comment.id); }}
      >
        {comment.author.avatar ? (
          <Image
            source={{ uri: comment.author.avatar }}
            style={classStyle("post-detail-screen__comment-avatar")}
          />
        ) : (
          <View style={classStyle("post-detail-screen__comment-avatar", "post-detail-screen__comment-avatar-fallback")}>
            <Text style={classStyle("post-detail-screen__comment-avatar-text")}>
              {comment.author.name.slice(0, 1)}
            </Text>
          </View>
        )}
        <View style={classStyle("post-detail-screen__comment-content")}>
          <View style={classStyle("post-detail-screen__comment-header")}>
            <Text style={classStyle("post-detail-screen__comment-author")}>
              {comment.author.name}
            </Text>
            <Text style={classStyle("post-detail-screen__comment-time")}>{comment.time}</Text>

            {!comment.deletedAt && isMyComment(comment) && (
              <TouchableOpacity
                onPress={(event) => {
                  event.stopPropagation();
                  setDeleteTargetId(comment.id);
                }}
              >
                <Text style={classStyle("post-detail-screen__comment-delete")}>삭제</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={classStyle("post-detail-screen__comment-text")}>
            {comment.deletedAt ? "삭제된 댓글입니다." : comment.content}
          </Text>
          {isMember && !comment.deletedAt && (
            <TouchableOpacity
              onPress={(event) => {
                event.stopPropagation();
                setReplyTo(comment.id);
              }}
            >
              <Text style={classStyle("post-detail-screen__reply-button")}>답글 달기</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>

      {replyTo === comment.id && renderCommentInput(true)}
      {comment.replies.map((reply) => renderComment(reply, depth + 1))}
    </View>
  );

  const handleDislike = async () => {
    if (reactionSaving) return;
    if (!isMember) {
      setShowMemberOnlyNotice(true);
      return;
    }

    if (userVote === "dislike") {
      const prevDislikes = dislikes;
      setReactionSaving(true);
      setDislikes(dislikes - 1);
      setUserVote(null);
      try {
        const ok = await removeReaction();
        if (!ok) {
          setDislikes(prevDislikes);
          setUserVote("dislike");
        }
      } finally {
        setReactionSaving(false);
      }
      return;
    }

    const prevVote = userVote;
    const prevLikes = likes;
    const prevDislikes = dislikes;
    setReactionSaving(true);
    setDislikes(dislikes + 1);
    if (userVote === "like") {
      setLikes(likes - 1);
    }
    setUserVote("dislike");

    try {
      const saved = await submitReaction("DISLIKE");
      if (saved === null) {
        setLikes(prevLikes);
        setDislikes(prevDislikes);
        setUserVote(prevVote);
      }
    } finally {
      setReactionSaving(false);
    }
  };

  return (
    <View style={classStyle("post-detail-screen__container")}>
      <View style={classStyle("post-detail-screen-header")}>
        <TouchableOpacity
          style={classStyle("walk-result-back-button")}
          onPress={() => navigate(-1)}
        >
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={classStyle("walk-result-header-title")}>게시글</Text>
        {isAuthor || canDelete ? (
          <View style={classStyle("post-detail-header-actions")}>
            {isAuthor ? (
              <TouchableOpacity
                style={classStyle("post-detail-header-action-button-edit")}
                onPress={() => navigate(`/post/${post.id}/edit`, { state: location.state })}
                disabled={deleting}
              >
                <Pencil size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            ) : null}
            {canDelete ? (
              <TouchableOpacity
                style={classStyle("post-detail-header-action-button-delete")}
                onPress={() => void handleDeletePost()}
                disabled={deleting}
              >
                <Trash2 size={22} color={colors.primary} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          <View style={classStyle("post-detail-header-spacer")} />
        )}
      </View>

      <ScrollView style={classStyle("post-detail-screen__content")}>
        <View style={classStyle("post-detail-screen__post-card")}>
          <View style={classStyle("post-detail-screen__post-header")}>
            {authorProfileImage ? (
              <Image
                source={{ uri: authorProfileImage }}
                style={classStyle("post-detail-screen__author-avatar")}
              />
            ) : (
              <View style={classStyle("post-detail-screen__author-avatar", "post-detail-screen__author-avatar-fallback")}>
                <Text style={classStyle("post-detail-screen__author-avatar-text")}>
                  {authorName.slice(0, 1)}
                </Text>
              </View>
            )}
            <View style={classStyle("post-detail-screen__post-header-text")}>
              <Text style={classStyle("post-detail-screen__author-name")}>{authorName}</Text>
              <Text style={classStyle("post-detail-screen__post-time")}>
                {new Date(post.createdAt).toLocaleString("ko-KR")}
              </Text>
            </View>
            <View style={classStyle("post-detail-screen__post-views")}>
              <Eye size={14} color={colors.textTertiary} />
              <Text style={classStyle("post-detail-screen__post-views-text")}>{post.viewCount}</Text>
            </View>
          </View>

          {post.title ? (
            <View style={classStyle("post-detail-screen__title-row")}>
              <Text style={classStyle("post-detail-screen__post-title")}>
                {post.title}
              </Text>
              {categoryName ? (
                <View style={classStyle("post-detail-screen__category-badge")}>
                  <Text style={classStyle("post-detail-screen__category-badge-text")} numberOfLines={1}>
                    {categoryName}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
          <Text style={classStyle("post-detail-screen__post-content")}>{post.content}</Text>

          {postImageUrls.length > 0 ? (
            <View style={classStyle("post-detail-screen__post-images")}>
              {postImageUrls.map((url) => (
                <Image
                  key={url}
                  source={{ uri: url }}
                  style={classStyle("post-detail-screen__post-image")}
                />
              ))}
            </View>
          ) : null}

          <View style={classStyle("post-detail-screen__vote-container")}>
            <TouchableOpacity
              style={classStyle(
                "post-detail-screen__vote-button",
                "post-detail-screen__like-button",
                userVote === "like" && "post-detail-screen__like-button-active",
              )}
              onPress={() => void handleLike()}
              disabled={reactionSaving}
            >
              <ThumbsUp
                size={20}
                color={
                  userVote === "like" ? colors.textPrimary : colors.textSecondary
                }
                fill={userVote === "like" ? colors.textPrimary : "transparent"}
              />
              <Text
                style={classStyle(
                  "post-detail-screen__vote-text",
                  userVote === "like" && "post-detail-screen__vote-text-active",
                )}
              >
                {likes}
              </Text>
              <Text style={classStyle("post-detail-screen__vote-label")}></Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={classStyle(
                "post-detail-screen__vote-button",
                "post-detail-screen__dislike-button",
                userVote === "dislike" && "post-detail-screen__dislike-button-active",
              )}
              onPress={() => void handleDislike()}
              disabled={reactionSaving}
            >
              <ThumbsDown
                size={20}
                color={
                  userVote === "dislike"
                    ? colors.textPrimary
                    : colors.textSecondary
                }
                fill={
                  userVote === "dislike" ? colors.textPrimary : "transparent"
                }
              />
              <Text
                style={classStyle(
                  "post-detail-screen__vote-text",
                  userVote === "dislike" && "post-detail-screen__vote-text-active",
                )}
              >
                {dislikes}
              </Text>
              <Text style={classStyle("post-detail-screen__vote-label")}></Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={classStyle("post-detail-screen__comments-section")}>
          <Text style={classStyle("post-detail-screen__comments-title")}>
              댓글 ({comments.length})
          </Text>

          {replyTo === null && renderCommentInput(false)}

          {comments.map((comment) => renderComment(comment, 0))}
        </View>

        <View style={classStyle("post-detail-screen__related-section")}>
          <Text style={classStyle("post-detail-screen__related-title")}>
            {postListSource === "popular" ? "인기글 목록" : `${post.communityName?.trim() || "모임"} 글 목록`}
          </Text>
          {relatedPostsLoading ? (
            <Text style={classStyle("post-detail-screen__related-empty")}>글 목록을 불러오는 중...</Text>
          ) : relatedPosts.length > 0 ? (
            <View style={classStyle("board-screen__table-container")}>
              <View style={classStyle("board-screen__table-header")}>
                <Text style={classStyle("board-screen__table-header-text", "board-screen__post-title-column")}>제목</Text>
                <Text style={classStyle("board-screen__table-header-text", "board-screen__author-column")}>작성자</Text>
                <Text style={classStyle("board-screen__table-header-text", "board-screen__date-column")}>날짜</Text>
                <Text style={classStyle("board-screen__table-header-text", "board-screen__count-column")}>좋아요</Text>
                <Text style={classStyle("board-screen__table-header-text", "board-screen__count-column")}>조회</Text>
              </View>
              {relatedPosts.map((relatedPost) => (
                <View
                  key={relatedPost.id}
                  style={classStyle(
                    "board-screen__table-row",
                    relatedPost.id === post.id && "post-detail-screen__related-row-current",
                  )}
                >
                  <TouchableOpacity
                    style={classStyle("board-screen__table-row-main")}
                    onPress={() => navigate(
                      `/post/${relatedPost.id}${postListSource === "popular" ? "?source=popular" : ""}`,
                      { state: location.state },
                    )}
                    activeOpacity={0.7}
                  >
                    <View style={classStyle("board-screen__post-title-column", "board-screen__post-title-cell")}>
                      <Text style={classStyle("board-screen__table-cell", "board-screen__post-title")} numberOfLines={1}>
                        {relatedPost.title || relatedPost.content}
                      </Text>
                      {relatedPost.id === post.id ? (
                        <Text style={classStyle("post-detail-screen__current-post-label")}>
                          현재 글
                        </Text>
                      ) : null}
                    </View>
                    <Text style={classStyle("board-screen__table-cell", "board-screen__author-column")} numberOfLines={1}>
                      {relatedPost.authorNickname?.trim() || `사용자 ${relatedPost.userId}`}
                    </Text>
                    <Text style={classStyle("board-screen__table-cell", "board-screen__date-column")}>
                      {relatedPost.createdAt ? relatedPost.createdAt.slice(2, 10) : ""}
                    </Text>
                    <View style={classStyle("board-screen__count-column", "board-screen__post-count-cell")}>
                      <ThumbsUp size={11} color={colors.primary} />
                      <Text style={classStyle("board-screen__table-cell", "board-screen__post-count")}>
                        {relatedPost.likeCount ?? 0}
                      </Text>
                    </View>
                    <View style={classStyle("board-screen__count-column", "board-screen__post-count-cell")}>
                      <Eye size={11} color={colors.textTertiary} />
                      <Text style={classStyle("board-screen__table-cell", "board-screen__post-count")}>
                        {relatedPost.viewCount}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <Text style={classStyle("post-detail-screen__related-empty")}>표시할 글이 없습니다.</Text>
          )}
          {relatedPostsTotalPages > 1 ? (
            <Pagination
              currentPage={relatedPostsPage}
              totalPages={relatedPostsTotalPages}
              onPageChange={setRelatedPostsPage}
            />
          ) : null}
        </View>
      </ScrollView>
      <AlertDialog
        open={showMemberOnlyNotice}
        onOpenChange={setShowMemberOnlyNotice}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>이용 안내</AlertDialogTitle>
            <AlertDialogDescription className="text-red-600">
              모임 회원만 추천/비추천 할 수 있습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>확인</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog 
        open={deleteTargetId !== null} 
        onOpenChange={(open) => {
          if (!open) closeDeleteModal();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>댓글 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 댓글을 삭제하시겠습니까?
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError ? (
            <Text style={{ color: "red", marginTop: 14 }}>{deleteError}</Text>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={commentDeleting}>취소</AlertDialogCancel>
            <AlertDialogAction 
              disabled={commentDeleting}
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDeleteComment();
              }}
            >
              {commentDeleting ? "삭제 중..." : "삭제"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}

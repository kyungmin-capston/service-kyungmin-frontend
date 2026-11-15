import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
} from "react-native";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Pencil, Send, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import {
  getPost,
  getComments,
  createComment,
  deleteComment,
  upsertPostReaction,
  deletePostReaction,
  deletePost,
  getCommunity,
} from "@/services";
import type { PostDTO } from "@/types/post";
import type { MemberRank } from "@/types/community";
import { getCurrentUserId } from "@/utils/authStorage";
import { canDeletePost } from "@/utils/community";
import { nestComments, type CommentThread } from "@/utils/comments";
import { getPostImageUrls } from "@/utils/imageUrl";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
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
  const [post, setPost] = useState<PostDTO | null>(null);
  const [comments, setComments] = useState<CommentThread[]>([]);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [userVote, setUserVote] = useState<"like" | "dislike" | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [reactionSaving, setReactionSaving] = useState(false);
  const [myCommunityRank, setMyCommunityRank] = useState<MemberRank | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [commentDeleting, setCommentDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
  let cancelled = false; 

  setPost(null);
  setComments([]);
  setMyCommunityRank(null);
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

      const communityRes = await getCommunity(communityId, {
        userId: getCurrentUserId(),
      });

      const data = communityRes.data as any;
      const rank = data?.myRank ?? null;
      const joined = data?.joined === true;

      if (!joined || !rank || rank === "NONE" || rank === "KICKED") {
        if (!cancelled) {
          navigate(`/board/${communityId}`, {
            replace: true,
            state: { toast: "모임에 가입한 회원만 게시글을 열어볼 수 있습니다." },
          });
        }
        return;
      }

      if (cancelled) return;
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

  const loadComments = async () => {
    try {
      const res = await getComments(Number(id));
      setComments(nestComments(res.data));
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
      setDeleteTargetId(null);
      await loadComments();
    } catch (error) {
      console.error("Failed to delete comment:", error);
      setDeleteError("댓글 삭제에 실패했습니다.");
    } finally {
      setCommentDeleting(false);
    } 
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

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

  const handleDislike = async () => {
    if (reactionSaving) return;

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
                onPress={() => navigate(`/post/${post.id}/edit`)}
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
            <View style={classStyle("post-detail-screen__post-header-text")}>
              <Text style={classStyle("post-detail-screen__author-name")}>사용자 {post.userId}</Text>
              <Text style={classStyle("post-detail-screen__post-time")}>
                {new Date(post.createdAt).toLocaleString("ko-KR")}
              </Text>
              <Text style={classStyle("post-detail-screen__post-views")}>{`조회수 ${post.viewCount}`}</Text>
            </View>
          </View>

          {post.title ? (
            <Text style={classStyle("post-detail-screen__post-content", "post-detail-screen__post-title-text")}>
              {post.title}
            </Text>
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
            </TouchableOpacity>
          </View>
        </View>

        <View style={classStyle("post-detail-screen__comments-section")}>
          <Text style={classStyle("post-detail-screen__comments-title")}>
            전체 댓글 ({comments.length})
          </Text>

          {comments.map((comment) => (
            <View key={comment.id}>
              <TouchableOpacity
                style={classStyle("post-detail-screen__comment-card")}
                onPress={() => setReplyTo(comment.id)}
              >
                <Image
                  source={{ uri: comment.author.avatar }}
                  style={classStyle("post-detail-screen__comment-avatar")}
                />
                <View style={classStyle("post-detail-screen__comment-content")}>
                  <View style={classStyle("post-detail-screen__comment-header")}>
                    <Text style={classStyle("post-detail-screen__comment-author")}>
                      {comment.author.name}
                    </Text>
                    <Text style={classStyle("post-detail-screen__comment-time")}>{comment.time}</Text>

                    {isMyComment(comment) && (
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation();
                          setDeleteTargetId(comment.id);
                        }}
                      >
                        <Text style={classStyle("post-detail-screen__comment-delete")}>삭제</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <Text style={classStyle("post-detail-screen__comment-text")}>{comment.content}</Text>
                  <TouchableOpacity onPress={() => setReplyTo(comment.id)}>
                    <Text style={classStyle("post-detail-screen__reply-button")}>답글 달기</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>

              {comment.replies.map((reply) => (
                <View key={reply.id} style={classStyle("post-detail-screen__reply-card")}>
                  <Image
                    source={{ uri: reply.author.avatar }}
                    style={classStyle("post-detail-screen__comment-avatar")}
                  />
                  <View style={classStyle("post-detail-screen__comment-content")}>
                    <View style={classStyle("post-detail-screen__comment-header")}>
                      <Text style={classStyle("post-detail-screen__comment-author")}>
                        {reply.author.name}
                      </Text>
                      <Text style={classStyle("post-detail-screen__comment-time")}>{reply.time}</Text>

                      {isMyComment(reply) && (
                        <TouchableOpacity onPress={() => setDeleteTargetId(reply.id)}>
                          <Text style={classStyle("post-detail-screen__comment-delete")}>삭제</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    <Text style={classStyle("post-detail-screen__comment-text")}>{reply.content}</Text>
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={classStyle("post-detail-screen__input-container")}>
        {replyTo !== null && (
          <View style={classStyle("post-detail-screen__reply-indicator")}>
            <Text style={classStyle("post-detail-screen__reply-indicator-text")}>
              {findCommentAuthorName(replyTo)}님에게 답글
              작성 중
            </Text>
            <TouchableOpacity onPress={() => setReplyTo(null)}>
              <Text style={classStyle("post-detail-screen__reply-cancel")}>취소</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={classStyle("post-detail-screen__input-row")}>
          <TextInput
            style={classStyle("post-detail-screen__input")}
            placeholder={
              replyTo !== null ? "답글을 입력하세요..." : "댓글을 입력하세요..."
            }
            value={newComment}
            onChangeText={setNewComment}
            multiline
          />
          <TouchableOpacity
            style={classStyle("post-detail-screen__send-button")}
            onPress={handleAddComment}
          >
            <Send
              size={20}
              color={newComment.trim() ? colors.primary : colors.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </View>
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
            <p style={{ color: "red", marginTop: 14 }}>{deleteError}</p>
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

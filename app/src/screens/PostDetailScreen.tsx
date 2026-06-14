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
import { styles } from "@/styles/screens/PostDetailScreen.styles";
import { colors } from "@/styles";

const PLACEHOLDER_AVATAR =
  "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?w=100";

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

  useEffect(() => {
    setLikes(0);
    setDislikes(0);
    setUserVote(null);
    loadPost();
    loadComments();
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

  const loadPost = async () => {
    try {
      setLoading(true);
      const res = await getPost(Number(id), getCurrentUserId());
      setPost(res.data);
      applyReactionState(res.data);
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
      setComments(nestComments(res.data));
    } catch (error) {
      console.error("Failed to load comments:", error);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.postContent}>로딩 중...</Text>
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.container}>
        <Text style={styles.postContent}>게시물을 찾을 수 없습니다.</Text>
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
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate(-1)}
        >
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>게시글</Text>
        {isAuthor || canDelete ? (
          <View style={styles.headerActions}>
            {isAuthor ? (
              <TouchableOpacity
                style={styles.headerActionButton}
                onPress={() => navigate(`/post/${post.id}/edit`)}
                disabled={deleting}
              >
                <Pencil size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            ) : null}
            {canDelete ? (
              <TouchableOpacity
                style={styles.headerActionButton}
                onPress={() => void handleDeletePost()}
                disabled={deleting}
              >
                <Trash2 size={22} color={colors.primary} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.postCard}>
          <View style={styles.postHeader}>
            <Image
              source={{ uri: PLACEHOLDER_AVATAR }}
              style={styles.avatar}
            />
            <View style={styles.postHeaderText}>
              <Text style={styles.authorName}>사용자 {post.userId}</Text>
              <Text style={styles.postTime}>
                {new Date(post.createdAt).toLocaleString("ko-KR")}
              </Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>#{post.categoryId}</Text>
            </View>
          </View>

          <View style={styles.postMeta}>
            <Text style={styles.postDate}>
              {new Date(post.createdAt).toLocaleDateString("ko-KR")}
            </Text>
            <Text style={styles.postViews}>{`조회수 ${post.viewCount}`}</Text>
          </View>

          {post.title ? (
            <Text style={[styles.postContent, { fontWeight: "600" }]}>
              {post.title}
            </Text>
          ) : null}
          <Text style={styles.postContent}>{post.content}</Text>

          {postImageUrls.length > 0 ? (
            <View style={styles.postImages}>
              {postImageUrls.map((url) => (
                <Image
                  key={url}
                  source={{ uri: url }}
                  style={styles.postImage}
                />
              ))}
            </View>
          ) : null}

          <View style={styles.voteContainer}>
            <TouchableOpacity
              style={[
                styles.voteButton,
                styles.likeButton,
                userVote === "like" && styles.likeButtonActive,
              ]}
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
                style={[
                  styles.voteText,
                  userVote === "like" && styles.voteTextActive,
                ]}
              >
                {likes}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.voteButton,
                styles.dislikeButton,
                userVote === "dislike" && styles.dislikeButtonActive,
              ]}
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
                style={[
                  styles.voteText,
                  userVote === "dislike" && styles.voteTextActive,
                ]}
              >
                {dislikes}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.commentsSection}>
          <Text style={styles.commentsTitle}>
            전체 댓글 ({comments.length})
          </Text>

          {comments.map((comment) => (
            <View key={comment.id}>
              <TouchableOpacity
                style={styles.commentCard}
                onPress={() => setReplyTo(comment.id)}
              >
                <Image
                  source={{ uri: comment.author.avatar }}
                  style={styles.commentAvatar}
                />
                <View style={styles.commentContent}>
                  <View style={styles.commentHeader}>
                    <Text style={styles.commentAuthor}>
                      {comment.author.name}
                    </Text>
                    <Text style={styles.commentTime}>{comment.time}</Text>
                  </View>
                  <Text style={styles.commentText}>{comment.content}</Text>
                  <TouchableOpacity onPress={() => setReplyTo(comment.id)}>
                    <Text style={styles.replyButton}>답글 달기</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>

              {comment.replies.map((reply) => (
                <View key={reply.id} style={styles.replyCard}>
                  <Image
                    source={{ uri: reply.author.avatar }}
                    style={styles.commentAvatar}
                  />
                  <View style={styles.commentContent}>
                    <View style={styles.commentHeader}>
                      <Text style={styles.commentAuthor}>
                        {reply.author.name}
                      </Text>
                      <Text style={styles.commentTime}>{reply.time}</Text>
                    </View>
                    <Text style={styles.commentText}>{reply.content}</Text>
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.inputContainer}>
        {replyTo !== null && (
          <View style={styles.replyIndicator}>
            <Text style={styles.replyIndicatorText}>
              {findCommentAuthorName(replyTo)}님에게 답글
              작성 중
            </Text>
            <TouchableOpacity onPress={() => setReplyTo(null)}>
              <Text style={styles.replyCancel}>취소</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder={
              replyTo !== null ? "답글을 입력하세요..." : "댓글을 입력하세요..."
            }
            value={newComment}
            onChangeText={setNewComment}
            multiline
          />
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleAddComment}
          >
            <Send
              size={20}
              color={newComment.trim() ? colors.primary : colors.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

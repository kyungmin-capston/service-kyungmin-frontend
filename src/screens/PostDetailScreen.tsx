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
import { ArrowLeft, Heart, MessageCircle, Send, ThumbsUp, ThumbsDown } from "lucide-react";
import { getPost, getComments, createComment } from "@/services/api";
import { Post, Comment } from "@/types";
import { styles } from "@/styles/screens/PostDetailScreen.styles";
import { colors } from "@/styles";

export function PostDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(10);
  const [userVote, setUserVote] = useState<"like" | "dislike" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPost();
    loadComments();
  }, [id]);

  const loadPost = async () => {
    try {
      setLoading(true);
      const postData = await getPost(Number(id));
      setPost(postData);
      setLikes(postData.likes || 0);
    } catch (error) {
      console.error("Failed to load post:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const commentsData = await getComments(Number(id));
      setComments(commentsData);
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

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      const newCommentData = await createComment({
        postId: Number(id),
        content: newComment,
        parentCommentId: replyTo || undefined,
      });

      if (replyTo !== null) {
        // Add reply
        setComments(
          comments.map((comment) =>
            comment.id === replyTo
              ? {
                  ...comment,
                  replies: [...(comment.replies || []), newCommentData],
                }
              : comment
          )
        );
        setReplyTo(null);
      } else {
        // Add new comment
        setComments([...comments, newCommentData]);
      }

      setNewComment("");
    } catch (error) {
      console.error("Failed to add comment:", error);
      alert("댓글 작성에 실패했습니다.");
    }
  };

  const handleLike = () => {
    if (userVote === "like") {
      setLikes(likes - 1);
      setUserVote(null);
    } else {
      setLikes(likes + 1);
      if (userVote === "dislike") {
        setDislikes(dislikes - 1);
      }
      setUserVote("like");
    }
  };

  const handleDislike = () => {
    if (userVote === "dislike") {
      setDislikes(dislikes - 1);
      setUserVote(null);
    } else {
      setDislikes(dislikes + 1);
      if (userVote === "like") {
        setLikes(likes - 1);
      }
      setUserVote("dislike");
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigate("/")}
        >
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>게시글</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        {/* Post */}
        <View style={styles.postCard}>
          <View style={styles.postHeader}>
            <Image source={{ uri: post.author.avatar }} style={styles.avatar} />
            <View style={styles.postHeaderText}>
              <Text style={styles.authorName}>{post.author.name}</Text>
              <Text style={styles.postTime}>{post.author.time}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{post.category}</Text>
            </View>
          </View>

          <View style={styles.postMeta}>
            <Text style={styles.postDate}>
              {post.date ? new Date(post.date).toLocaleDateString("ko-KR") : post.author.time}
            </Text>
            <Text style={styles.postViews}>{`조회수 ${post.views || 156}`}</Text>
          </View>

          <Text style={styles.postContent}>{post.content}</Text>

          {post.image ? (
            <Image source={{ uri: post.image }} style={styles.postImage} />
          ) : null}
          {!post.image && post.images && post.images.length > 0 ? (
            <Image source={{ uri: post.images[0] }} style={styles.postImage} />
          ) : null}

          {/* Like/Dislike Buttons */}
          <View style={styles.voteContainer}>
            <TouchableOpacity
              style={[
                styles.voteButton,
                styles.likeButton,
                userVote === "like" && styles.likeButtonActive,
              ]}
              onPress={handleLike}
            >
              <ThumbsUp
                size={20}
                color={userVote === "like" ? colors.textPrimary : colors.textSecondary}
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
              onPress={handleDislike}
            >
              <ThumbsDown
                size={20}
                color={userVote === "dislike" ? colors.textPrimary : colors.textSecondary}
                fill={userVote === "dislike" ? colors.textPrimary : "transparent"}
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

        {/* Comments */}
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

              {/* Replies */}
              {comment.replies ? (
                comment.replies.map((reply) => (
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
                ))
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Comment Input */}
      <View style={styles.inputContainer}>
        {replyTo !== null && (
          <View style={styles.replyIndicator}>
            <Text style={styles.replyIndicatorText}>
              {comments.find((c) => c.id === replyTo)?.author.name}님에게 답글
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
            <Send size={20} color={newComment.trim() ? colors.primary : colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}


import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
} from "react-native";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Heart, MessageCircle, Send, ThumbsUp, ThumbsDown } from "lucide-react";
import { posts, comments as initialComments } from "../data/mockData";

export function PostDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const post = posts.find((p) => p.id === Number(id));
  const [comments, setComments] = useState(initialComments[Number(id)] || []);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [likes, setLikes] = useState(123);
  const [dislikes, setDislikes] = useState(10);
  const [userVote, setUserVote] = useState<"like" | "dislike" | null>(null);

  if (!post) {
    return (
      <View style={styles.container}>
        <Text>게시물을 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    if (replyTo !== null) {
      // Add reply
      const newReply = {
        id: Date.now(),
        author: {
          name: "나",
          avatar: "https://images.unsplash.com/photo-1741666033972-3e8b1f9fe6d7?w=100",
        },
        content: newComment,
        time: "방금",
      };

      setComments(
        comments.map((comment) =>
          comment.id === replyTo
            ? {
                ...comment,
                replies: [...(comment.replies || []), newReply],
              }
            : comment
        )
      );
      setReplyTo(null);
    } else {
      // Add new comment
      const newCommentObj = {
        id: Date.now(),
        author: {
          name: "나",
          avatar: "https://images.unsplash.com/photo-1741666033972-3e8b1f9fe6d7?w=100",
        },
        content: newComment,
        time: "방금",
        replies: [],
      };

      setComments([...comments, newCommentObj]);
    }

    setNewComment("");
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
          <ArrowLeft size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>게시글</Text>
        <View style={{ width: 40 }} />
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
                color={userVote === "like" ? "#333" : "#666"}
                fill={userVote === "like" ? "#333" : "transparent"}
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
                color={userVote === "dislike" ? "#333" : "#666"}
                fill={userVote === "dislike" ? "#333" : "transparent"}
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
            <Send size={20} color={newComment.trim() ? "#FF6B6B" : "#999"} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  content: {
    flex: 1,
  },
  postCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E5E5E5",
  },
  postHeaderText: {
    flex: 1,
    marginLeft: 12,
  },
  authorName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  postTime: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#FFF4F4",
  },
  categoryBadgeText: {
    fontSize: 12,
    color: "#FF6B6B",
    fontWeight: "500",
  },
  postMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 12,
  },
  postDate: {
    fontSize: 12,
    color: "#999",
  },
  postViews: {
    fontSize: 12,
    color: "#999",
  },
  postContent: {
    fontSize: 15,
    lineHeight: 22,
    color: "#333",
    marginBottom: 12,
  },
  postImage: {
    width: "100%",
    height: 200,
    backgroundColor: "#E5E5E5",
    borderRadius: 12,
    marginBottom: 12,
  },
  voteContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginTop: 8,
  },
  voteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  likeButton: {
    backgroundColor: "#FFF9E6",
  },
  likeButtonActive: {
    backgroundColor: "#FFD700",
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
    color: "#333",
  },
  voteTextActive: {
    color: "#333",
  },
  commentsSection: {
    backgroundColor: "#ffffff",
    marginTop: 8,
    padding: 16,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  commentCard: {
    flexDirection: "row",
    marginBottom: 16,
  },
  replyCard: {
    flexDirection: "row",
    marginBottom: 16,
    marginLeft: 40,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5E5E5",
  },
  commentContent: {
    flex: 1,
    marginLeft: 12,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 8,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  commentTime: {
    fontSize: 12,
    color: "#999",
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#333",
    marginBottom: 6,
  },
  replyButton: {
    fontSize: 12,
    color: "#FF6B6B",
    fontWeight: "500",
  },
  inputContainer: {
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    padding: 12,
  },
  replyIndicator: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#FFF4F4",
    borderRadius: 8,
    marginBottom: 8,
  },
  replyIndicatorText: {
    fontSize: 12,
    color: "#FF6B6B",
  },
  replyCancel: {
    fontSize: 12,
    color: "#666",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
  },
  sendButton: {
    padding: 8,
  },
});
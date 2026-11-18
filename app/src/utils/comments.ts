import type { CommentDTO } from "@/types/post";

/** 댓글 UI (게시글 상세) */
export interface CommentThread {
  id: number;
  userId: number;
  author: { name: string; avatar: string };
  content: string;
  time: string;
  deletedAt: string | null;
  replies: CommentThread[];
}

function formatCommentTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("ko-KR", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export interface CommentAuthorProfile {
  name: string;
  avatar: string;
}

function dtoToThreadNode(
  c: CommentDTO,
  authorProfiles: Map<number, CommentAuthorProfile>,
): CommentThread {
  const author = authorProfiles.get(c.userId);
  return {
    id: c.id,
    userId: c.userId,
    author: {
      name: author?.name ?? `사용자 ${c.userId}`,
      avatar: author?.avatar ?? "",
    },
    content: c.comment,
    time: formatCommentTime(c.createdAt),
    deletedAt: c.deletedAt,
    replies: [],
  };
}

/** 백엔드 평면 댓글 목록 → parentCommentId 기준 트리 */
export function nestComments(
  flat: CommentDTO[],
  authorProfiles: Map<number, CommentAuthorProfile> = new Map(),
): CommentThread[] {
  const nodes = new Map<number, CommentThread>();
  for (const c of flat) {
    nodes.set(c.id, dtoToThreadNode(c, authorProfiles));
  }

  const roots: CommentThread[] = [];
  for (const c of flat) {
    const node = nodes.get(c.id)!;
    const parentId = c.parentCommentId;
    if (parentId == null) {
      roots.push(node);
    } else {
      const parent = nodes.get(parentId);
      if (parent) {
        parent.replies.push(node);
      } else {
        roots.push(node);
      }
    }
  }
  return roots;
}

export function markCommentDeleted(
  threads: CommentThread[],
  commentId: number,
  deletedAt: string,
): CommentThread[] {
  return threads.map((thread) => {
    if (thread.id === commentId) {
      return { ...thread, deletedAt };
    }

    const replies = markCommentDeleted(thread.replies, commentId, deletedAt);
    const repliesChanged = replies.some(
      (reply, index) => reply !== thread.replies[index],
    );
    return repliesChanged ? { ...thread, replies } : thread;
  });
}

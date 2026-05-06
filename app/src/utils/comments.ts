import type { CommentDTO } from "@/types/post";

const PLACEHOLDER_AVATAR =
  "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?w=100";

/** 댓글 UI (게시글 상세) */
export interface CommentThread {
  id: number;
  userId: number;
  author: { name: string; avatar: string };
  content: string;
  time: string;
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

function dtoToThreadNode(c: CommentDTO): CommentThread {
  return {
    id: c.id,
    userId: c.userId,
    author: {
      name: `사용자 ${c.userId}`,
      avatar: PLACEHOLDER_AVATAR,
    },
    content: c.comment,
    time: formatCommentTime(c.createdAt),
    replies: [],
  };
}

/** 백엔드 평면 댓글 목록 → parentCommentId 기준 트리 */
export function nestComments(flat: CommentDTO[]): CommentThread[] {
  const nodes = new Map<number, CommentThread>();
  for (const c of flat) {
    nodes.set(c.id, dtoToThreadNode(c));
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

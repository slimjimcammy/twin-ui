import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../../config/api";
import { Text } from "../../ui/Text";
import { useAuth } from "../Auth/AuthContext";
import UserLink from "../user/UserLink";
import CommentForm from "./CommentForm";

export type PostComment = {
  id: number;
  parent_comment_id: number | null;
  content: string;
  comment_date: string;
  user: {
    id: number;
    nickname: string | null;
    profile_img_url: string | null;
  };
};

type CommentsProps = {
  previewComments?: PostComment[];
  postId: number;
  /** The post's owner can delete any comment on it. */
  ownerId: number;
  onCountChange: (count: number) => void;
};

const actionClass = "text-xs text-subtitle cursor-pointer hover:text-light";

function timeAgo(date: string) {
  // Local SQLite dates have no time zone, but they are in UTC.
  const utc = /Z$|[+-]\d\d:\d\d$/.test(date) ? date : `${date}Z`;
  const minutes = Math.floor((Date.now() - Date.parse(utc)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 60 * 24 * 7) return `${Math.floor(minutes / 60 / 24)}d ago`;
  return new Date(utc).toLocaleDateString();
}

/** A post's comments, with one level of replies. */
export default function Comments({ postId, ownerId, onCountChange, previewComments }: CommentsProps) {
  const { user: viewer } = useAuth();
  const user = previewComments ? null : viewer;
  const [comments, setComments] = useState<PostComment[]>(previewComments ?? []);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(previewComments ? "ready" : "loading");
  const [avatarSrc, setAvatarSrc] = useState("/beyonce.jpg");
  const [replyingTo, setReplyingTo] = useState<number | null>(null);

  useEffect(() => {
    if (previewComments) return;
    let cancelled = false;
    setStatus("loading");
    setComments([]);
    setReplyingTo(null);

    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/posts/${postId}/comments`);
        if (!res.ok) throw new Error(`Failed to load comments: ${res.status}`);
        const data: PostComment[] = await res.json();
        if (cancelled) return;
        setComments(data);
        setStatus("ready");
      } catch (error) {
        console.error(error);
        if (!cancelled) setStatus("error");
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [postId, previewComments]);

  // The picture's address expires, so get a fresh one for the comment box.
  const myId: number | undefined = user?.id;
  useEffect(() => {
    if (myId === undefined) return;
    let cancelled = false;
    fetch(`${API_URL}/users/${myId}`)
      .then((res) => res.json())
      .then((me) => {
        if (!cancelled && me.profile_img_url) setAvatarSrc(me.profile_img_url);
      })
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, [myId]);

  const count = comments.length;
  useEffect(() => {
    if (status === "ready") onCountChange(count);
  }, [status, count, onCountChange]);

  const addComment = (comment: PostComment) => {
    setComments((current) => [...current, comment]);
    setReplyingTo(null);
  };

  const deleteComment = async (comment: PostComment) => {
    try {
      const res = await fetch(`${API_URL}/comments/${comment.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok && res.status !== 404) {
        throw new Error(`Delete failed: ${res.status}`);
      }
      setComments((current) =>
        current.filter(
          (c) => c.id !== comment.id && c.parent_comment_id !== comment.id
        )
      );
    } catch (error) {
      console.error(error);
      alert("Could not delete the comment. Please try again.");
    }
  };

  const renderComment = (comment: PostComment) => {
    const name = comment.user.nickname || "Unknown DJ";
    const threadId = comment.parent_comment_id ?? comment.id;
    return (
      <div className="flex gap-md">
        <UserLink userId={previewComments ? undefined : comment.user.id} className="shrink-0">
          <img
            src={comment.user.profile_img_url || "/beyonce.jpg"}
            alt=""
            className={`${comment.parent_comment_id === null ? "w-[40px] h-[40px]" : "w-[28px] h-[28px]"} rounded-full object-cover`}
          />
        </UserLink>
        <div className="flex flex-col min-w-0">
          <div className="flex items-baseline gap-sm">
            <UserLink userId={previewComments ? undefined : comment.user.id} className="min-w-0">
              <Text variant="strong" className="truncate">{name}</Text>
            </UserLink>
            <Text variant="caption" color="dimmed" className="shrink-0">
              {timeAgo(comment.comment_date)}
            </Text>
          </div>
          <Text className="whitespace-pre-wrap wrap-anywhere">{comment.content}</Text>
          <div className="flex gap-md">
            {user && (
              <button
                type="button"
                className={actionClass}
                onClick={() =>
                  setReplyingTo(replyingTo === threadId ? null : threadId)
                }
              >
                Reply
              </button>
            )}
            {user && (user.id === comment.user.id || user.id === ownerId) && (
              <button
                type="button"
                className={actionClass}
                onClick={() => deleteComment(comment)}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="flex flex-col gap-md p-4 min-w-0">
      <Text variant="h4" weight="bold">
        {status === "ready" && count > 0
          ? `${count} ${count === 1 ? "Comment" : "Comments"}`
          : "Comments"}
      </Text>
      {previewComments ? <Text color="dimmed">Demo comments</Text> : user ? (
        <CommentForm
          key={postId}
          postId={postId}
          avatarSrc={avatarSrc}
          onPosted={addComment}
        />
      ) : (
        <Text color="dimmed">
          <Link to="/login" className="text-light underline">
            Sign in
          </Link>{" "}
          to comment.
        </Text>
      )}
      {status === "loading" ? (
        <Text color="dimmed">Loading comments...</Text>
      ) : status === "error" ? (
        <Text color="dimmed">Could not load comments. Please refresh the page.</Text>
      ) : count === 0 ? (
        <Text color="dimmed">No comments yet.</Text>
      ) : (
        comments
          .filter((comment) => comment.parent_comment_id === null)
          .map((comment) => (
            <div key={comment.id} className="flex flex-col gap-sm">
              {renderComment(comment)}
              <div className="flex flex-col gap-sm pl-[56px] empty:hidden">
                {comments
                  .filter((reply) => reply.parent_comment_id === comment.id)
                  .map((reply) => (
                    <div key={reply.id}>{renderComment(reply)}</div>
                  ))}
                {replyingTo === comment.id && (
                  <CommentForm
                    postId={postId}
                    parentId={comment.id}
                    avatarSrc={avatarSrc}
                    onCancel={() => setReplyingTo(null)}
                    onPosted={addComment}
                  />
                )}
              </div>
            </div>
          ))
      )}
    </section>
  );
}

import { useRef, useState } from "react";
import { API_URL } from "../../../config/api";
import Button from "../../ui/Button";
import { Text } from "../../ui/Text";
import type { PostComment } from "./Comments";

type CommentFormProps = {
  postId: number;
  /** Set when replying to a comment. */
  parentId?: number;
  avatarSrc: string;
  onPosted: (comment: PostComment) => void;
  onCancel?: () => void;
};

/** An underlined box that shows its buttons once you click into it. */
export default function CommentForm({
  postId,
  parentId,
  avatarSrc,
  onPosted,
  onCancel,
}: CommentFormProps) {
  const isReply = parentId !== undefined;
  const [content, setContent] = useState("");
  const [open, setOpen] = useState(isReply);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const label = isReply ? "Add a reply..." : "Add a comment...";

  const close = () => {
    setContent("");
    setOpen(false);
    // Leave the box, so clicking it again brings the buttons back.
    boxRef.current?.blur();
  };

  const submit = async () => {
    if (saving || !content.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/posts/${postId}/comments`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, parent_comment_id: parentId }),
      });
      if (!res.ok) throw new Error(`Comment failed: ${res.status}`);
      onPosted(await res.json());
      close();
    } catch (err) {
      console.error(err);
      setError("Could not post your comment. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    close();
    setError("");
    onCancel?.();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex gap-md"
    >
      <img
        src={avatarSrc}
        alt=""
        className={`${isReply ? "w-[28px] h-[28px]" : "w-[40px] h-[40px]"} rounded-full object-cover shrink-0`}
      />
      <div className="flex flex-1 flex-col gap-sm min-w-0">
        <textarea
          ref={boxRef}
          aria-label={label}
          placeholder={label}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
            if (e.key === "Escape") cancel();
          }}
          autoFocus={isReply}
          rows={1}
          maxLength={1000}
          // field-sizing makes the box grow as you type.
          className="w-full resize-none field-sizing-content max-h-[200px] py-xs font-default text-sm text-light placeholder:text-subtitle border-b border-secondary focus:border-light focus:outline-none transition-colors"
        />
        {error && <Text variant="caption" className="text-error">{error}</Text>}
        {open && (
          <div className="flex justify-end gap-sm">
            <Button
              type="button"
              size="md"
              rounded="circle"
              className="mx-0 text-sm text-light"
              onClick={cancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="md"
              rounded="circle"
              variant="secondary"
              className="mx-0 text-sm font-bold disabled:bg-secondary disabled:text-subtitle disabled:pointer-events-none"
              disabled={saving || !content.trim()}
            >
              {saving ? "Posting..." : isReply ? "Reply" : "Comment"}
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}

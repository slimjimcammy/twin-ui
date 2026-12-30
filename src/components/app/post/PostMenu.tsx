import { useEffect, useRef, useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Button from "../../ui/Button";
import Dialog from "../../ui/Dialog";
import { Text } from "../../ui/Text";
import { API_URL } from "../../../config/api";
import { useAuth } from "../Auth/AuthContext";
import type { PostDetails } from "../transition/types";
import EditPostDialog from "./EditPostDialog";

type PostMenuProps = {
  postId: number;
  ownerId?: number;
  details: PostDetails;
  onEdited: (details: PostDetails) => void;
  onDeleted: () => void;
};

const itemClass =
  "flex items-center gap-sm w-full px-md py-sm text-sm text-left cursor-pointer hover:bg-secondary";

/** The "..." menu on a post. Only its owner sees it. */
export default function PostMenu({
  postId,
  ownerId,
  details,
  onEdited,
  onDeleted,
}: PostMenuProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState<"menu" | "edit" | "delete" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open !== "menu") return;
    const closeOutside = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(null);
    };
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (!user || user.id !== ownerId) return null;

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/posts/${postId}`, {
        method: "DELETE",
        credentials: "include",
      });
      // Already gone, for example deleted in another tab.
      if (!res.ok && res.status !== 404) {
        throw new Error(`Delete failed: ${res.status}`);
      }
      onDeleted();
    } catch (err) {
      console.error(err);
      setError("Could not delete the post. Please try again.");
      setDeleting(false);
    }
  };

  return (
    <div
      ref={menuRef}
      className="relative shrink-0"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label="Post options"
        aria-expanded={open === "menu"}
        onClick={() => setOpen(open === "menu" ? null : "menu")}
        className="flex p-1 rounded-md text-light cursor-pointer hover:bg-secondary"
      >
        <MoreHorizontal size={20} />
      </button>

      {open === "menu" && (
        <div className="absolute right-0 top-full mt-1 z-30 w-[140px] overflow-hidden rounded-md border border-line bg-primary text-light shadow-lg">
          <button type="button" className={itemClass} onClick={() => setOpen("edit")}>
            <Pencil size={14} /> Edit
          </button>
          <button
            type="button"
            className={`${itemClass} text-error`}
            onClick={() => {
              setError("");
              setOpen("delete");
            }}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}

      {open === "edit" && (
        <EditPostDialog
          postId={postId}
          details={details}
          onClose={() => setOpen(null)}
          onSaved={(saved) => {
            onEdited(saved);
            setOpen(null);
          }}
        />
      )}

      {open === "delete" && (
        <Dialog title="Delete this transition?" onClose={() => setOpen(null)}>
          <Text>
            This removes it for everyone, along with its likes and comments. You
            can't undo this.
          </Text>
          {error && <Text className="text-error">{error}</Text>}
          <div className="flex justify-end gap-sm">
            <Button size="md" className="mx-0" onClick={() => setOpen(null)}>
              Cancel
            </Button>
            <Button
              size="md"
              className="mx-0 bg-error hover:bg-error/80 disabled:opacity-50"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

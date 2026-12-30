import { useState } from "react";
import Button from "../../ui/Button";
import Dialog from "../../ui/Dialog";
import { Text } from "../../ui/Text";
import TextInput from "../../ui/TextInput";
import Textarea from "../../ui/Textarea";
import { API_URL } from "../../../config/api";
import type { PostDetails } from "../transition/types";

type EditPostDialogProps = {
  postId: number;
  details: PostDetails;
  onClose: () => void;
  onSaved: (details: PostDetails) => void;
};

export default function EditPostDialog({
  postId,
  details,
  onClose,
  onSaved,
}: EditPostDialogProps) {
  const [name, setName] = useState(details.transition_name ?? "");
  const [description, setDescription] = useState(details.description ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/posts/${postId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transition_name: name, description }),
      });
      if (!res.ok) throw new Error(`Edit failed: ${res.status}`);
      const saved: PostDetails = await res.json();
      onSaved({
        transition_name: saved.transition_name,
        description: saved.description,
      });
    } catch (err) {
      console.error(err);
      setError("Could not save your changes. Please try again.");
      setSaving(false);
    }
  };

  return (
    <Dialog title="Edit transition" onClose={onClose}>
      <form onSubmit={handleSave} className="flex flex-col gap-md">
        <TextInput
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          width="stretch"
          padding="sm"
        />
        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          width="stretch"
          padding="sm"
          textareaClassName="rounded-md text-sm"
        />
        {error && <Text className="text-error">{error}</Text>}
        <div className="flex justify-end gap-sm">
          <Button type="button" size="md" className="mx-0" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="md"
            variant="secondary"
            className="mx-0 disabled:opacity-40 disabled:pointer-events-none"
            disabled={saving || !name.trim()}
          >
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

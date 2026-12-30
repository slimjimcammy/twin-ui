import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import Button from "../../components/ui/Button";
import Dialog from "../../components/ui/Dialog";
import { Text } from "../../components/ui/Text";
import TextInput from "../../components/ui/TextInput";
import { API_URL } from "../../config/api";
import type { User } from "./Profile";

async function send(path: string, method: string, body: object) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} failed: ${res.status}`);
  return res.json();
}

/** Uploads the photo and returns its new address. */
async function uploadPicture(file: File): Promise<string> {
  const { upload_url, s3_key } = await send("/uploads/pfp", "POST", {
    filename: file.name,
    content_type: file.type,
  });
  const upload = await fetch(upload_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!upload.ok) throw new Error(`Picture upload failed: ${upload.status}`);
  const saved = await send("/uploads/pfp/complete", "POST", { s3_key });
  return saved.profile_img_url;
}

type EditProfileDialogProps = {
  user: User;
  onClose: () => void;
  onSaved: (changes: Partial<User>) => void;
};

export default function EditProfileDialog({
  user,
  onClose,
  onSaved,
}: EditProfileDialogProps) {
  const [nickname, setNickname] = useState(user.nickname ?? "");
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Show the chosen photo before it is uploaded.
  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);
    return () => {
      setPreviewUrl(null);
      URL.revokeObjectURL(url);
    };
  }, [photo]);

  const newNickname = nickname.trim();
  const nicknameChanged = newNickname !== (user.nickname ?? "");
  const canSave = newNickname !== "" && (nicknameChanged || photo !== null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const changes: Partial<User> = {};
      if (photo) changes.profile_img_url = await uploadPicture(photo);
      if (nicknameChanged) {
        await send("/me", "PATCH", { nickname: newNickname });
        changes.nickname = newNickname;
      }
      onSaved(changes);
    } catch (err) {
      console.error(err);
      setError("Could not save your profile. Please try again.");
      setSaving(false);
    }
  };

  return (
    <Dialog title="Edit profile" onClose={onClose}>
      <form onSubmit={handleSave} className="flex flex-col gap-md">
        <div className="flex flex-col items-center gap-sm">
          <button
            type="button"
            aria-label="Change profile picture"
            onClick={() => fileInputRef.current?.click()}
            className="group relative w-[120px] h-[120px] rounded-full overflow-hidden cursor-pointer"
          >
            <img
              src={previewUrl || user.profile_img_url || "/beyonce.jpg"}
              alt=""
              className="w-full h-full object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 flex justify-center py-sm bg-black/60 group-hover:bg-black/80 transition-colors">
              <Camera size={18} />
            </span>
          </button>
          <Text variant="caption" color="dimmed">
            {photo ? "Looks good? Press Save to keep it." : "Click the picture to change it"}
          </Text>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setPhoto(file);
            }}
          />
        </div>
        <TextInput
          label="Nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          width="stretch"
          padding="sm"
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
            disabled={saving || !canSave}
          >
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

import { useState } from "react";
import { Check, Link2, Share } from "lucide-react";
import { track } from "../../../config/analytics";
import { API_URL } from "../../../config/api";
import Button from "../../ui/Button";
import Dialog from "../../ui/Dialog";
import { Text } from "../../ui/Text";

type ShareDialogProps = {
  postId: number;
  title: string;
  /** Seconds into the audio, offered as a start time. */
  currentTime?: number;
  onShared: (shares: number) => void;
  onClose: () => void;
};

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Copies a link to a post, or sends it with the device's own share menu. */
export default function ShareDialog({
  postId,
  title,
  currentTime = 0,
  onShared,
  onClose,
}: ShareDialogProps) {
  const startAt = Math.floor(currentTime);
  const [useStart, setUseStart] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const link = `${window.location.origin}/posts/${postId}${useStart ? `?t=${startAt}` : ""}`;

  const countShare = async () => {
    track("transition_shared");
    try {
      const res = await fetch(`${API_URL}/posts/${postId}/share`, {
        method: "POST",
      });
      if (!res.ok) throw new Error(`Share count failed: ${res.status}`);
      onShared((await res.json()).shares);
    } catch (err) {
      // The link itself was shared, so this isn't worth a message.
      console.error(err);
    }
  };

  const copyLink = async () => {
    setError("");
    try {
      await navigator.clipboard.writeText(link);
    } catch (err) {
      console.error(err);
      setError("Could not copy the link. Select it above and copy it instead.");
      return;
    }
    setCopied(true);
    countShare();
  };

  const openShareMenu = async () => {
    setError("");
    try {
      await navigator.share({ title, url: link });
    } catch (err) {
      // Closing the menu without sending is not a problem.
      if (err instanceof DOMException && err.name === "AbortError") return;
      console.error(err);
      setError("Could not open the share menu. Try copying the link.");
      return;
    }
    countShare();
  };

  return (
    <Dialog title="Share" onClose={onClose}>
      <input
        aria-label="Link"
        readOnly
        value={link}
        onFocus={(e) => e.target.select()}
        className="w-full rounded-md border border-line px-sm py-sm text-sm text-light focus:outline-none focus:border-light"
      />
      {startAt > 0 && (
        <label className="flex items-center gap-sm text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={useStart}
            onChange={(e) => {
              setUseStart(e.target.checked);
              setCopied(false);
            }}
          />
          Start at {formatTime(startAt)}
        </label>
      )}
      {error && <Text className="text-error">{error}</Text>}
      <div className="flex gap-sm">
        <Button
          variant="secondary"
          size="md"
          className="mx-0 flex flex-1 items-center justify-center gap-sm"
          onClick={copyLink}
        >
          {copied ? <Check size={16} /> : <Link2 size={16} />}
          {copied ? "Copied" : "Copy link"}
        </Button>
        {"share" in navigator && (
          <Button
            size="md"
            className="mx-0 flex flex-1 items-center justify-center gap-sm border border-solid border-line text-light"
            onClick={openShareMenu}
          >
            <Share size={16} />
            Send
          </Button>
        )}
      </div>
    </Dialog>
  );
}

import { AudioLines, ChevronUp } from "lucide-react";
import type { FollowStatus } from "../../../components/app/user/FollowButton";
import Button from "../../../components/ui/Button";
import type { User } from "../../profile/Profile";
import { MoreFromArtist } from "./MoreFromArtist";
import { ProfileCard } from "./ProfileCard";
import type { TransitionItem } from "./SongTransitionHeaderList";

type ArtistProfileSectionProps = {
  preview?: boolean;
  deckOpen?: boolean;
  user: User;
  transitions: TransitionItem[];
  onFollowChange: (status: FollowStatus) => void;
  onVisualize: () => void;
};

/** The deck button, who made the post, and their other transitions. */
export function ArtistProfileSection({
  preview,
  deckOpen,
  user,
  transitions,
  onFollowChange,
  onVisualize,
}: ArtistProfileSectionProps) {
  return (
    <aside
      className={`flex flex-col gap-md p-4 md:w-[380px] shrink-0 md:overflow-y-auto ${deckOpen !== undefined ? "inline-artist" : ""}`}
    >
      {deckOpen !== undefined && (
        <Button
          aria-expanded={deckOpen}
          aria-controls="inline-deck"
          variant={deckOpen ? "outline" : "secondary"}
          size="md"
          rounded="lg"
          width="stretch"
          className="mx-0 flex shrink-0 items-center justify-center gap-sm font-bold"
          onClick={onVisualize}
        >
          {deckOpen ? <ChevronUp size={18} /> : <AudioLines size={18} />}
          {deckOpen ? "Hide deck" : "Visualize on the deck"}
        </Button>
      )}
      <div className="rounded-md border-[0.5px] border-line">
        <ProfileCard
          preview={preview}
          user={user}
          onFollowChange={onFollowChange}
        />
        <MoreFromArtist
          title={`More from ${user.nickname || "this DJ"}`}
          transitions={transitions}
        />
      </div>
    </aside>
  );
}

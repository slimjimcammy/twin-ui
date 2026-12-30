import { AudioLines } from "lucide-react";
import type { FollowStatus } from "../../../components/app/user/FollowButton";
import Button from "../../../components/ui/Button";
import type { User } from "../../profile/Profile";
import { MoreFromArtist } from "./MoreFromArtist";
import { ProfileCard } from "./ProfileCard";
import type { TransitionItem } from "./SongTransitionHeaderList";

type ArtistProfileSectionProps = {
  user: User;
  transitions: TransitionItem[];
  onFollowChange: (status: FollowStatus) => void;
  onVisualize: () => void;
};

/** The deck button, who made the post, and their other transitions. */
export function ArtistProfileSection({
  user,
  transitions,
  onFollowChange,
  onVisualize,
}: ArtistProfileSectionProps) {
  return (
    <aside className="flex flex-col gap-md p-4 md:w-[380px] shrink-0 md:overflow-y-auto">
      <Button
        variant="secondary"
        size="md"
        rounded="lg"
        width="stretch"
        className="mx-0 flex shrink-0 items-center justify-center gap-sm font-bold"
        onClick={onVisualize}
      >
        <AudioLines size={18} />
        Visualize on the deck
      </Button>
      <div className="rounded-md border-[0.5px] border-line">
        <ProfileCard user={user} onFollowChange={onFollowChange} />
        <MoreFromArtist
          title={`More from ${user.nickname || "this DJ"}`}
          transitions={transitions}
        />
      </div>
    </aside>
  );
}

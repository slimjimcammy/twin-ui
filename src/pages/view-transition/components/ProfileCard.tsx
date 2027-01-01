import Image from "../../../components/ui/Image";
import { Text } from "../../../components/ui/Text";
import FollowButton, {
  type FollowStatus,
} from "../../../components/app/user/FollowButton";
import UserLink from "../../../components/app/user/UserLink";
import type { User } from "../../profile/Profile";

type ProfileCardProps = {
  preview?: boolean;
  user: User;
  onFollowChange: (status: FollowStatus) => void;
};

export function ProfileCard({
  preview,
  user,
  onFollowChange,
}: ProfileCardProps) {
  return (
    <div className="flex items-center justify-between gap-md p-4">
      <UserLink
        userId={preview ? undefined : user.id}
        className="flex items-center gap-md min-w-0"
      >
        <Image
          src={user.profile_img_url || "/beyonce.jpg"}
          alt=""
          className="rounded-full w-[56px] h-[56px] shrink-0"
        />
        <div className="min-w-0">
          <Text variant="p" weight="bold" className="truncate">
            {user.nickname || "Unknown DJ"}
          </Text>
          <Text variant="caption" color="dimmed">
            {user.followers} {user.followers === 1 ? "follower" : "followers"}
          </Text>
        </div>
      </UserLink>
      {preview ? (
        <Text color="dimmed" variant="caption">
          Demo
        </Text>
      ) : (
        <FollowButton
          userId={user.id}
          followed={user.followed_by_me}
          onChange={onFollowChange}
        />
      )}
    </div>
  );
}

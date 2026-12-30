import { Flex } from "../../../layout/Flex";
import Image from "../../../ui/Image";
import { Text } from "../../../ui/Text";
import ButtonConsole from "../../button-console/ButtonConsole";
import UserLink from "../../user/UserLink";
import { CommentIcon } from "../../../../icons/CommentIcon";
import { HeartIcon } from "../../../../icons/HeartIcon";
import { ShareIcon } from "../../../../icons/ShareIcon";

type SocialCounts = {
  likes: number;
  liked: boolean;
  onLike: () => void;
  comments: number;
  onComments: () => void;
  shares: number;
  onShare: () => void;
};

export type TrackInfoProps = {
  user: {
    id?: number;
    name: string;
    avatarSrc: string;
  };
  socials: SocialCounts;
  title: string;
  description: string;
  menu?: React.ReactNode;
};

export function TrackInfo({
  user,
  socials,
  title,
  description,
  menu,
}: TrackInfoProps) {
  return (
    <Flex direction="column" gap="md" className="px-4 pb-4">
      <Flex direction="row" align="center" justify="between">
        <UserLink userId={user.id} className="flex items-center gap-sm min-w-0">
          <Image
            src={user.avatarSrc}
            alt="Profile picture"
            className="w-[24px] h-[24px] rounded-full"
          />
          <Text variant="h6" className="truncate">
            {user.name}
          </Text>
        </UserLink>
        <Flex direction="row" align="center" gap="sm">
          <ButtonConsole
            variant="inline"
            orientation="horizontal"
            buttons={[
              {
                children: (
                  <Flex direction="row" gap="sm" align="center">
                    <HeartIcon
                      color={socials.liked ? "#f44336" : "#f5f6fa"}
                      size={24}
                    />
                    <Text variant="p" color="default" font="default">
                      {socials.likes}
                    </Text>
                  </Flex>
                ),
                variant: "primary",
                size: "sm",
                onClick: socials.onLike,
                "aria-label": "Like",
                "aria-pressed": socials.liked,
              },
              {
                children: (
                  <Flex direction="row" gap="sm" align="center">
                    <CommentIcon color="#f5f6fa" size={24} />
                    <Text variant="p" color="default" font="default">
                      {socials.comments}
                    </Text>
                  </Flex>
                ),
                variant: "primary",
                size: "sm",
                onClick: socials.onComments,
                "aria-label": "Comments",
              },
              {
                children: (
                  <Flex direction="row" gap="sm" align="center">
                    <ShareIcon color="#f5f6fa" size={24} />
                    <Text variant="p" color="default" font="default">
                      {socials.shares}
                    </Text>
                  </Flex>
                ),
                variant: "primary",
                size: "sm",
                onClick: socials.onShare,
                "aria-label": "Share",
              },
            ]}
          />
          {menu}
        </Flex>
      </Flex>
      {title && (
        <Text variant="h6" weight="bold">
          {title}
        </Text>
      )}
      <Text
        variant="span2"
        weight="light"
        color="dimmed"
        className="line-clamp-5"
      >
        {description}
      </Text>
    </Flex>
  );
}

import { Flex } from "../../../layout/Flex";
import Image from "../../../ui/Image";
import { Text } from "../../../ui/Text";
import ButtonConsole from "../../button-console/ButtonConsole";
import { HeartIcon } from "../../../../icons/HeartIcon";

type SocialCounts = {
  likes: number;
  liked: boolean;
  onLike: () => void;
  // comments: number;
  // shares: number;
};

export type TrackInfoProps = {
  user: {
    name: string;
    avatarSrc: string;
  };
  socials: SocialCounts;
  title: string;
  description: string;
};

export function TrackInfo({ user, socials, title, description }: TrackInfoProps) {
  return (
    <Flex direction="column" gap="md" className="px-4 pb-4">
      <Flex direction="row" align="center" justify="between">
        <Flex direction="row" align="center" gap="sm">
          <Image
            src={user.avatarSrc}
            alt="Profile picture"
            className="w-[24px] h-[24px] rounded-full"
          />
          <Text variant="h6">{user.name}</Text>
        </Flex>
        <ButtonConsole
          variant="inline"
          orientation="horizontal"
          buttons={[
            {
              children: (
                <Flex direction="row" gap="sm" align="center">
                  <HeartIcon color={socials.liked ? "#f44336" : "#f5f6fa"} size={24} />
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
            // {
            //   children: (
            //     <Flex direction="row" gap="sm" align="center">
            //       <img
            //         src="/comment.svg"
            //         alt="Comment"
            //         className="brightness-0 invert"
            //         style={{ width: 24, height: 24 }}
            //       />
            //       <Text variant="p" color="default" font="default">
            //         {socials.comments}
            //       </Text>
            //     </Flex>
            //   ),
            //   variant: "primary",
            //   size: "sm",
            // },
            // {
            //   children: (
            //     <Flex direction="row" gap="sm" align="center">
            //       <img
            //         src="/share.svg"
            //         alt="Share"
            //         className="brightness-0 invert"
            //         style={{ width: 24, height: 24 }}
            //       />
            //       <Text variant="p" color="default" font="default">
            //         {socials.shares}
            //       </Text>
            //     </Flex>
            //   ),
            //   variant: "primary",
            //   size: "sm",
            // },
          ]}
        />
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

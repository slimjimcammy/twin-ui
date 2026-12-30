import { Flex } from "../../../layout/Flex";
import { Text } from "../../../ui/Text";
import ButtonConsole from "../../button-console/ButtonConsole";
import { CommentIcon } from "../../../../icons/CommentIcon";
import { HeartIcon } from "../../../../icons/HeartIcon";
import { ShareIcon } from "../../../../icons/ShareIcon";

export function TransitionActions({
  likes,
  liked,
  onLike,
  comments,
  shares,
  onShare,
}: {
  likes: number;
  liked: boolean;
  onLike: () => void;
  comments: number;
  shares: number;
  onShare: () => void;
}) {
  return (
    <Flex direction="row" gap="sm" justify="end" className="p-4 pt-0 mt-auto">
      <ButtonConsole
        variant="alone"
        orientation="horizontal"
        buttons={[
          {
            children: (
              <Flex direction="row" gap="sm" align="center">
                <HeartIcon color={liked ? "#f44336" : "#f5f6fa"} size={16} />
                <Text variant="strong" color="default" font="header">
                  {likes}
                </Text>
              </Flex>
            ),
            variant: "primary",
            size: "sm",
            // The whole card is clickable, so keep this click to the button.
            onClick: (e) => {
              e.stopPropagation();
              onLike();
            },
            "aria-label": "Like",
            "aria-pressed": liked,
          },
          {
            children: (
              <Flex direction="row" gap="sm" align="center">
                <CommentIcon color="#f5f6fa" size={16} />
                <Text variant="strong" color="default" font="header">
                  {comments}
                </Text>
              </Flex>
            ),
            variant: "primary",
            size: "sm",
            "aria-label": "Comments",
          },
          {
            children: (
              <Flex direction="row" gap="sm" align="center">
                <ShareIcon color="#f5f6fa" size={16} />
                <Text variant="strong" color="default" font="header">
                  {shares}
                </Text>
              </Flex>
            ),
            variant: "primary",
            size: "sm",
            onClick: (e) => {
              e.stopPropagation();
              onShare();
            },
            "aria-label": "Share",
          },
        ]}
      />
    </Flex>
  );
}

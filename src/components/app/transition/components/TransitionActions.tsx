import { Flex } from "../../../layout/Flex";
import { Text } from "../../../ui/Text";
import ButtonConsole from "../../button-console/ButtonConsole";
import { HeartIcon } from "../../../../icons/HeartIcon";

export function TransitionActions({
  likes,
  liked,
  onLike,
  // comments,
  // shares,
}: {
  likes: number;
  liked: boolean;
  onLike: () => void;
  // comments: number;
  // shares: number;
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
          // {
          //   children: (
          //     <Flex direction="row" gap="sm" align="center">
          //       <img
          //         src="/comment.svg"
          //         alt="Comment"
          //         className="brightness-0 invert"
          //         style={{ width: 16, height: 16 }}
          //       />
          //       <Text variant="strong" color="default" font="header">
          //         {comments}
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
          //         style={{ width: 16, height: 16 }}
          //       />
          //       <Text variant="strong" color="default" font="header">
          //         {shares}
          //       </Text>
          //     </Flex>
          //   ),
          //   variant: "primary",
          //   size: "sm",
          // },
        ]}
      />
    </Flex>
  );
}

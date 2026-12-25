import { Flex } from "../../../layout/Flex";
import { Text } from "../../../ui/Text";

export function TransitionMeta({
  userAvatarSrc,
  userName,
  name,
  description,
}: {
  userAvatarSrc: string;
  userName: string;
  name?: string | null;
  description: string;
}) {
  return (
    <Flex direction="column" justify="between" className="pb-4 px-4 min-w-0" gap="md">
      <Flex direction="row" gap="md" align="center">
        <img
          src={userAvatarSrc}
          alt={userName}
          className="rounded-full object-cover shrink-0"
          style={{ width: 20, height: 20 }}
        />
        <Text
          variant="caption"
          color="default"
          font="header"
          className="overflow-hidden whitespace-nowrap text-ellipsis"
        >
          {userName}
        </Text>
      </Flex>
      {name && (
        <Text variant="strong" font="header" className="truncate">
          {name}
        </Text>
      )}
      <Text
        variant="caption"
        color="default"
        font="default"
        weight="thin"
        className="line-clamp-2 h-[32px]"
      >
        {description}
      </Text>
    </Flex>
  );
}

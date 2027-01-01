import { Flex } from "../../../layout/Flex";
import { Text } from "../../../ui/Text";
import UserLink from "../../user/UserLink";

export function TransitionMeta({
  userId,
  userAvatarSrc,
  userName,
  name,
  description,
  menu,
}: {
  userId?: number;
  userAvatarSrc: string;
  userName: string;
  name?: string | null;
  description: string;
  menu?: React.ReactNode;
}) {
  return (
    <Flex
      direction="column"
      justify="between"
      className="px-4 min-w-0"
      gap="md"
    >
      <Flex direction="row" gap="sm" align="center" justify="between">
        <UserLink userId={userId} className="flex items-center gap-md min-w-0">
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
        </UserLink>
        {menu}
      </Flex>
      {name && (
        <Text variant="strong" font="header" className="truncate">
          {name}
        </Text>
      )}
      {description.trim() && (
        <Text
          variant="caption"
          color="default"
          font="default"
          weight="thin"
          className="line-clamp-2 break-words"
        >
          {description}
        </Text>
      )}
    </Flex>
  );
}

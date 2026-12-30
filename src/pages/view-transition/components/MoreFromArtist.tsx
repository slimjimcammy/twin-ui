import { Text } from "../../../components/ui/Text";
import {
  SongTransitionHeaderList,
  type TransitionItem,
} from "./SongTransitionHeaderList";

type MoreFromArtistProps = {
  title: string;
  transitions: TransitionItem[];
};

export function MoreFromArtist({ title, transitions }: MoreFromArtistProps) {
  return (
    <div className="flex flex-col gap-sm border-t-[0.5px] border-line p-2">
      <Text variant="strong" color="dimmed" className="px-2 pt-2 truncate">
        {title}
      </Text>
      {transitions.length === 0 ? (
        <Text color="dimmed" className="px-2 pb-2">
          No other transitions yet.
        </Text>
      ) : (
        <SongTransitionHeaderList transitions={transitions} />
      )}
    </div>
  );
}

import { Link } from "react-router-dom";
import { Text } from "../../../components/ui/Text";
import { HeartIcon } from "../../../icons/HeartIcon";

type SongInfo = {
  title: string;
  name: string;
  imageSrc: string;
};

export type TransitionItem = {
  id: number;
  from: SongInfo;
  to: SongInfo;
  likes: number;
};

type SongTransitionHeaderListProps = {
  transitions: TransitionItem[];
};

export function SongTransitionHeaderList({
  transitions,
}: SongTransitionHeaderListProps) {
  return (
    <div className="flex flex-col">
      {transitions.map(({ id, from, to, likes }) => (
        <Link
          key={id}
          to={`/posts/${id}`}
          className="flex items-center gap-md rounded-md p-2 hover:bg-secondary/50 transition-colors"
        >
          <div className="flex shrink-0 overflow-hidden rounded-md">
            <img src={from.imageSrc} alt="" className="w-[44px] h-[44px] object-cover" />
            <img src={to.imageSrc} alt="" className="w-[44px] h-[44px] object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <Text variant="strong" className="truncate">
              {from.title} → {to.title}
            </Text>
            <Text variant="caption" color="dimmed" className="truncate">
              {from.name} · {to.name}
            </Text>
          </div>
          <div className="flex items-center gap-xs shrink-0">
            <HeartIcon color="var(--color-subtitle)" size={14} />
            <Text variant="caption" color="dimmed">
              {likes}
            </Text>
          </div>
        </Link>
      ))}
    </div>
  );
}

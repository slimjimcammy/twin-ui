import Widget from "../../../layout/Widget";
import { Text } from "../../../ui/Text";
import Image from "../../../ui/Image";

export function TransitionCover({
  src,
  title,
  align,
}: {
  src: string | null;
  title: string;
  align: "left" | "right";
}) {
  // SoundCloud's default "large" cover is only 100px wide.
  const coverSrc = src?.replace("-large", "-t500x500");

  return (
    <Widget className="flex-1 min-w-0 overflow-hidden relative border-none rounded-none bg-line">
      <div className="absolute inset-0 bg-gradient-to-t from-[#05070a] via-[#05070a]/30 via-50% to-transparent z-10" />
      {coverSrc && (
        <Image
          src={coverSrc}
          alt={title}
          className="absolute inset-0 w-full h-full transition-opacity duration-200 opacity-75 group-hover:opacity-100"
        />
      )}
      <Text
        variant="strong"
        color="default"
        font="header"
        align={align}
        className="absolute bottom-2 inset-x-4 z-20 truncate"
      >
        {title}
      </Text>
    </Widget>
  );
}

import { useExtractColors } from "react-extract-colors";
import { Flex } from "../../../layout/Flex";
import Widget from "../../../layout/Widget";
import Image from "../../../ui/Image";
import { Text } from "../../../ui/Text";

type ArtistInfoProps = {
  name: string;
  imageSrc: string;
};

type PlayerHeaderProps = {
  fromArtist: ArtistInfoProps;
  toArtist: ArtistInfoProps;
  middleArtists?: ArtistInfoProps[];
};

const DARK_BACKGROUND_COLOR = "#05070A";

export function PlayerHeader({
  fromArtist,
  toArtist,
  middleArtists = [],
}: PlayerHeaderProps) {
  const { dominantColor: fromColor } = useExtractColors(fromArtist.imageSrc, {
    format: "hex",
  });
  const { dominantColor: toColor } = useExtractColors(toArtist.imageSrc, {
    format: "hex",
  });

  const gradientBackground = {
    backgroundImage: `radial-gradient(ellipse at top left, ${
      fromColor || "transparent"
    } 0%, transparent 60%),
                      radial-gradient(ellipse at top right, ${
                        toColor || "transparent"
                      } 0%, transparent 60%)`,
    backgroundColor: DARK_BACKGROUND_COLOR,
  };

  return (
    <div style={gradientBackground} className="p-4 rounded-t-lg">
      <Flex direction="row" justify="between" className="max-md:gap-sm">
        <Flex direction="row" className="max-md:flex-col gap-sm md:gap-lg min-w-0 max-md:flex-1 max-md:basis-0">
          <Widget className="overflow-hidden shrink-0 self-start md:self-center">
            <Image
              src={fromArtist.imageSrc}
              alt={fromArtist.name}
              className="w-[64px] md:w-[100px]"
            />
          </Widget>
          <Flex direction="column" justify="center" className="min-w-0">
            <Text variant="h6" className="truncate">{fromArtist.name}</Text>
            <Text variant="p" weight="thin">
              Artist
            </Text>
          </Flex>
        </Flex>
        {middleArtists.length > 0 && (
          <Flex direction="column" justify="center" align="center" gap="sm" className="md:px-4">
            {middleArtists.map((artist, index) => (
              <Flex key={index} direction="column" align="center" gap="sm">

                <Widget className="w-[40px] h-[40px] overflow-hidden flex-shrink-0">
                  <Image
                    src={artist.imageSrc}
                    alt={artist.name}
                    width="stretch"
                    height="stretch"
                  />
                </Widget>
                <Text variant="caption" color="dimmed" className="truncate max-w-[90px] md:max-w-[180px]">
                  {artist.name}
                </Text>
              </Flex>
            ))}
          </Flex>
        )}
        <Flex direction="row" className="max-md:flex-col-reverse gap-sm md:gap-lg min-w-0 max-md:flex-1 max-md:basis-0 justify-end">
          <Flex direction="column" justify="center" className="min-w-0">
            <Text variant="h6" align="right" className="truncate">
              {toArtist.name}
            </Text>
            <Text variant="p" weight="thin" align="right">
              Artist
            </Text>
          </Flex>
          <Widget className="overflow-hidden shrink-0 self-end md:self-center">
            <Image
              src={toArtist.imageSrc}
              alt={toArtist.name}
              className="w-[64px] md:w-[100px]"
            />
          </Widget>
        </Flex>
      </Flex>
    </div>
  );
}

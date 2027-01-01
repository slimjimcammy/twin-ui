import InlineDeck, { type InlineDeckProps } from "./InlineDeck";
import Button from "../../../components/ui/Button";
import { useEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { Flex } from "../../../components/layout/Flex";
import Widget from "../../../components/layout/Widget";

type Props = {
  children: ReactNode;
  inline?: InlineDeckProps & { onOpen: () => void };
  visualize: boolean;
  comments: ReactNode;
  artist: ReactNode;
  commentsRef?: RefObject<HTMLDivElement | null>;
};
export default function PostFrame({
  children,
  inline,
  visualize,
  comments,
  artist,
  commentsRef,
}: Props) {
  const column = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (inline?.open && !visualize) column.current?.scrollTo({ top: 0 });
  }, [inline?.open, visualize]);
  return (
    <Flex
      direction="column"
      gap="md"
      className="md:pl-4 min-w-0 flex-1 h-full min-h-0 overflow-y-hidden"
      height="stretch"
      width="stretch"
    >
      <Widget
        padding="none"
        className="h-full overflow-y-auto md:overflow-hidden w-full"
      >
        <Flex
          direction="column"
          width="stretch"
          height="stretch"
          className={`min-h-0 flex-nowrap ${inline ? "inline-layout" : ""} ${inline?.open ? "is-open" : ""}`}
        >
          {children}
          {!visualize && (
            <div className="flex w-full flex-col md:flex-row md:flex-1 md:min-h-0">
              <div
                ref={column}
                className={`md:flex-1 min-w-0 md:overflow-y-auto ${inline ? "inline-column" : ""}`}
              >
                {inline && (
                  <>
                    <div className="inline-mobile-toggle">
                      <Button
                        width="stretch"
                        variant={inline.open ? "outline" : "secondary"}
                        aria-expanded={inline.open}
                        aria-controls="inline-deck"
                        onClick={inline.open ? inline.onClose : inline.onOpen}
                      >
                        {inline.open ? "Hide deck" : "Visualize on the deck"}
                      </Button>
                    </div>
                    <InlineDeck {...inline} />
                  </>
                )}
                <div ref={commentsRef}>{comments}</div>
              </div>
              {artist}
            </div>
          )}
        </Flex>
      </Widget>
    </Flex>
  );
}

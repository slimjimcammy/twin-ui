import { useEffect, useState, type RefObject } from "react";
import { ChevronUp, Maximize2 } from "lucide-react";
import {
  DJDeckVisualizer,
  type MidiLogEvent,
} from "../../../components/dj-visualizer";
import "./inlineDeck.css";

export type InlineDeckProps = {
  open: boolean;
  events: MidiLogEvent[] | null;
  loading?: boolean;
  error?: string;
  audioRef: RefObject<HTMLAudioElement | null>;
  startedAt?: number;
  onExpand: () => void;
  onClose: () => void;
};

export default function InlineDeck({
  open,
  events,
  loading,
  error,
  audioRef,
  startedAt,
  onExpand,
  onClose,
}: InlineDeckProps) {
  const ready = events?.length && !loading && !error;
  // Let the closing transition finish, then release the animation loop.
  const [retained, setRetained] = useState(open);
  useEffect(() => {
    if (open) {
      setRetained(true);
      return;
    }
    const timeout = window.setTimeout(() => setRetained(false), 320);
    return () => window.clearTimeout(timeout);
  }, [open]);
  return (
    <section
      id="inline-deck"
      className="inline-deck"
      aria-label="Deck visualization"
      data-open={open}
      inert={!open}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="inline-clip">
        {(open || retained) && (
          <div className="inline-surface">
            <div className="inline-buttons">
              {!!ready && (
                <button
                  type="button"
                  onClick={onExpand}
                  aria-label="Expand deck"
                  title="Expand deck"
                >
                  <Maximize2 size={15} />
                  <span>Expand</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Collapse deck"
                title="Collapse deck"
              >
                <ChevronUp size={19} />
              </button>
            </div>
            {ready && events ? (
              <DJDeckVisualizer
                midiLog={events}
                audioRef={audioRef}
                startedAt={startedAt}
              />
            ) : (
              <p role="status" className="pr-12 text-sm text-subtitle min-h-8">
                {error ||
                  (loading
                    ? "Loading deck…"
                    : "No deck recording for this post.")}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

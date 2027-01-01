import { Flex } from "../../../components/layout/Flex";
import { SeekBar } from "../../../components/ui/SeekBar";
import Button from "../../../components/ui/Button";
import { PlayerHeader } from "../../../components/app/showing-transition/components/PlayerHeader";
import { PlayerControls } from "../../../components/app/showing-transition/components/PlayerControls";
import { useRef, useState, type RefObject } from "react";
import { track } from "../../../config/analytics";
import {
  TrackInfo,
  type TrackInfoProps,
} from "../../../components/app/showing-transition/components/TrackInfo";
import {
  DJDeckVisualizer,
  type MidiLogEvent,
} from "../../../components/dj-visualizer";
import "./postDeck.css";

type ArtistInfo = { name: string; imageSrc: string };
type ShowingTransitionProps = {
  artists: ArtistInfo[];
  trackInfo: TrackInfoProps;
  audioSrc?: string;
  audioRef: RefObject<HTMLAudioElement | null>;
  startAt?: number;
  preview?: boolean | "post";
  deck?: {
    events: MidiLogEvent[] | null;
    startedAt?: number;
    loading?: boolean;
    error?: string;
    onClose?: () => void;
    closeLabel?: string;
  };
};

export default function ShowingTransition({
  artists,
  trackInfo,
  audioSrc,
  audioRef,
  startAt = 0,
  deck,
  preview,
}: ShowingTransitionProps) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);
  const counted = useRef<string | undefined>(undefined);
  const first = artists[0],
    last = artists[artists.length - 1];
  if (!first || !last)
    return deck?.onClose ? (
      <Button onClick={deck.onClose}>Back to comments</Button>
    ) : null;
  function seek(seconds: number) {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.max(0, Math.min(seconds, audio.duration));
    setTime(audio.currentTime);
  }
  const skip = (s: number) => seek((audioRef.current?.currentTime ?? 0) + s);
  function toggle() {
    const audio = audioRef.current;
    if (!audio?.src) return;
    if (audio.paused)
      audio.play().catch((e) => {
        if (e.name !== "AbortError") setFailed(true);
      });
    else audio.pause();
  }
  const controls = (
    <PlayerControls
      isPlaying={playing}
      onPlayPause={toggle}
      onRewind5={() => skip(-5)}
      onRewind10={() => skip(-10)}
      onSkip5={() => skip(5)}
      onSkip10={() => skip(10)}
    />
  );
  const bar = <SeekBar currentTime={time} duration={duration} onSeek={seek} />;
  // Keep the same media node mounted when moving between comments and the deck.
  return (
    <>
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="metadata"
        onLoadStart={() => {
          setTime(0);
          setDuration(0);
          setPlaying(false);
          setFailed(false);
        }}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          if (startAt > 0 && startAt < e.currentTarget.duration) seek(startAt);
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onPlay={() => {
          setPlaying(true);
          setFailed(false);
          if (!preview && counted.current !== audioSrc) {
            counted.current = audioSrc;
            track("transition_played");
          }
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setFailed(true);
        }}
      />
      {failed && (
        <p role="alert" className="px-4 text-sm text-error">
          Audio could not play. Check the file and try again.
        </p>
      )}
      {deck ? (
        <section className="post-deck">
          <div className="post-heading">
            <div className="post-covers">
              {[first, last].map((artist, i) => (
                <img key={i} src={artist.imageSrc} alt={artist.name} />
              ))}
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-bold text-light">
                {trackInfo.title || artists.map((a) => a.name).join(" → ")}
              </h2>
              <p className="truncate text-xs text-subtitle">
                {trackInfo.user.name} · {artists.map((a) => a.name).join(" → ")}
              </p>
            </div>
            {deck.onClose && (
              <Button
                variant="outline"
                size="sm"
                align="none"
                className="shrink-0"
                onClick={deck.onClose}
              >
                {deck.closeLabel ?? "Back to comments"}
              </Button>
            )}
          </div>
          <div className="post-stage">
            {deck.loading ? (
              <p>Loading deck…</p>
            ) : deck.error || !deck.events ? (
              <p>{deck.error || "No deck recording for this post."}</p>
            ) : (
              <DJDeckVisualizer
                className="embedded-controller"
                midiLog={deck.events}
                audioRef={audioRef}
                startedAt={deck.startedAt}
              />
            )}
          </div>
          <div className="post-transport">
            {bar}
            {controls}
          </div>
        </section>
      ) : (
        <Flex
          direction="column"
          wrap="nowrap"
          className="post-player w-full shrink-0 md:shrink gap-3 md:overflow-y-auto h-fit border-b border-line"
        >
          <PlayerHeader
            fromArtist={first}
            toArtist={last}
            middleArtists={artists.slice(1, -1)}
          />
          {bar}
          {controls}
          {preview === true ? (
            <div className="px-4 pb-4 flex items-center justify-between gap-3">
              <span className="min-w-0 truncate text-light">
                {trackInfo.title}
              </span>
              {trackInfo.menu}
            </div>
          ) : (
            <TrackInfo {...trackInfo} />
          )}
        </Flex>
      )}
    </>
  );
}

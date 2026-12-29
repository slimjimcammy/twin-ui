import { Flex } from "../../../components/layout/Flex";
import { SeekBar } from "../../../components/ui/SeekBar";
import { PlayerHeader } from "../../../components/app/showing-transition/components/PlayerHeader";
import { PlayerControls } from "../../../components/app/showing-transition/components/PlayerControls";
import { useRef, useState, type RefObject } from "react";
import { track } from "../../../config/analytics";
import {
  TrackInfo,
  type TrackInfoProps,
} from "../../../components/app/showing-transition/components/TrackInfo";

type ArtistInfo = {
  name: string;
  imageSrc: string;
};

type ShowingTransitionProps = {
  artists: ArtistInfo[];
  trackInfo: TrackInfoProps;
  audioSrc?: string;
  audioRef: RefObject<HTMLAudioElement | null>;
};

export default function ShowingTransition({
  artists,
  trackInfo,
  audioSrc,
  audioRef,
}: ShowingTransitionProps) {
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const countedPlayRef = useRef<string | undefined>(undefined);

  function togglePause() {
    const audio = audioRef.current;
    if(!audio) return;
    if(isPlayingSong) {
      audio.pause();
    } else {
      audio.play().catch((error) => console.error("Audio could not play", error));
    }
  }
  function skipBy(seconds: number) {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = Math.max(
      0,
      Math.min(audio.currentTime + seconds, audio.duration || 0)
    );
  }

  function handleSeek(time: number) {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = time;
    setCurrentTime(time);
  }

  function handlePlay() {
    setIsPlayingSong(true);
    // Pausing and resuming is still one play.
    if (countedPlayRef.current === audioSrc) return;
    countedPlayRef.current = audioSrc;
    track("transition_played");
  }

  const fromArtist = artists[0];
  const toArtist = artists[artists.length - 1];
  const middleArtists = artists.slice(1, -1);
  if (!fromArtist || !toArtist) return null;

  return (
    <Flex
      direction="column"
      height="stretch"
      className="w-full min-w-[500px] gap-3 overflow-y-scroll h-fit border-b-[0.5px] border-solid border-b-[#212732]"
    >
      <audio
        ref={audioRef}
        src={audioSrc}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration);
          }
        }}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onPlay={handlePlay}
        onPause={() => setIsPlayingSong(false)}
        onEnded={() => setIsPlayingSong(false)}
      />
      <PlayerHeader
        fromArtist={fromArtist}
        toArtist={toArtist}
        middleArtists={middleArtists}
      />
      <SeekBar className="mt-2"
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
      />
      <PlayerControls
        isPlaying={isPlayingSong}
        onPlayPause={togglePause}
        onRewind5={() => skipBy(-5)}
        onRewind10={() => skipBy(-10)}
        onSkip5={() => skipBy(5)}
        onSkip10={() => skipBy(10)}
      />
      <TrackInfo {...trackInfo} />
    </Flex>
  );
}

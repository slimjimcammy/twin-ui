import { createMidiTimeline } from "../utils/midiTimeline";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import type {
  ActiveControlId,
  ControllerState,
  MidiLogEvent,
} from "../types/controller";

import { initialControllerState } from "../state/initialControllerState";

type UseMidiPlaybackArgs = {
  events: MidiLogEvent[];
  speed?: number;
  /** When given, the deck follows this audio, including pauses and skips. */
  audioRef?: RefObject<HTMLAudioElement | null>;
  /** The moment in the log that lines up with 0:00 in the audio. */
  startedAt?: number;
};

export function useMidiPlayback({
  events,
  speed = 1,
  audioRef,
  startedAt,
}: UseMidiPlaybackArgs) {
  const [controllerState, setControllerState] = useState<ControllerState>(
    initialControllerState,
  );
  const [activeControlIds, setActiveControlIds] = useState<
    Set<ActiveControlId>
  >(new Set());
  const [recentActions, setRecentActions] = useState<Set<string>>(new Set());
  const [isPlayingLog, setIsPlayingLog] = useState(false);

  // When the deck runs without audio, this is the clock time it started at.
  const restart = useRef(false);
  const silentStartRef = useRef<number | null>(null);

  const timeline = useMemo(
    () => createMidiTimeline(events, startedAt),
    [events, startedAt],
  );

  const getAudio = useCallback(() => {
    const audio = audioRef?.current;
    return audio && audio.src && !audio.error ? audio : null;
  }, [audioRef]);

  useEffect(() => {
    let frame = 0;
    let lastTime = NaN;
    let highlighted = "";
    let previous: ControllerState | undefined;
    const showTime = (time: number) => {
      if (time === lastTime && !restart.current) return;
      lastTime = time;
      const { state, active, recent } = timeline.at(time);
      if (restart.current || state !== previous) setControllerState(state);
      previous = state;
      const key = [...recent].sort().join();
      if (restart.current || key !== highlighted) {
        highlighted = key;
        setRecentActions(recent);
        setActiveControlIds(active);
      }
      restart.current = false;
    };

    const tick = () => {
      const audio = getAudio();
      if (audio) {
        silentStartRef.current = null;
        setIsPlayingLog(!audio.paused);
        showTime(audio.currentTime * 1000);
      } else if (silentStartRef.current !== null) {
        const time = (performance.now() - silentStartRef.current) * speed;
        showTime(time);
        if (time > timeline.endTime) {
          silentStartRef.current = null;
          setIsPlayingLog(false);
        }
      } else {
        setIsPlayingLog(false);
      }
      frame = requestAnimationFrame(tick);
    };

    setControllerState(initialControllerState);
    setRecentActions(new Set());
    setActiveControlIds(new Set());
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [timeline, speed, getAudio]);

  const reset = () => {
    restart.current = true;
    const audio = getAudio();
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    silentStartRef.current = null;
    setControllerState(initialControllerState);
    setRecentActions(new Set());
    setActiveControlIds(new Set());
  };

  const play = () => {
    if (events.length === 0) return;
    const audio = getAudio();
    if (audio) {
      audio
        .play()
        .catch((error) => console.error("Audio could not play", error));
    } else {
      restart.current = true;
      silentStartRef.current = performance.now();
    }
  };

  return {
    recentActions,
    controllerState,
    setControllerState,
    activeControlIds,
    isPlayingLog,
    play,
    reset,
  };
}

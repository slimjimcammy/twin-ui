import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import type {
  ActiveControlId,
  ControllerState,
  MidiLogEvent,
} from "../types/controller";
import { applyMidiEvent } from "../utils/applyMidiEvent";
import { getActiveControlId } from "../utils/getActiveControlId";
import { initialControllerState } from "../state/initialControllerState";

const HIGHLIGHT_MS = 180;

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
    initialControllerState
  );
  const [activeControlIds, setActiveControlIds] = useState<Set<ActiveControlId>>(
    new Set()
  );
  const [isPlayingLog, setIsPlayingLog] = useState(false);

  // When the deck runs without audio, this is the clock time it started at.
  const silentStartRef = useRef<number | null>(null);

  const timeline = useMemo(() => {
    const timed = events
      .map((event) => ({ event, time: new Date(event.timestamp).getTime() }))
      .sort((a, b) => a.time - b.time);
    const start = startedAt ?? timed[0]?.time ?? 0;
    return timed.map(({ event, time }) => ({ event, time: time - start }));
  }, [events, startedAt]);

  const getAudio = useCallback(() => {
    const audio = audioRef?.current;
    return audio && audio.src && !audio.error ? audio : null;
  }, [audioRef]);

  useEffect(() => {
    let frame = 0;
    let applied = 0; // how many events the deck already shows
    let state = initialControllerState;
    let highlighted = "";
    const endTime = (timeline[timeline.length - 1]?.time ?? 0) + HIGHLIGHT_MS;

    const showTime = (time: number) => {
      // Going backwards means replaying the log from the start.
      const rewound = applied > 0 && timeline[applied - 1].time > time;
      if (rewound) {
        applied = 0;
        state = initialControllerState;
      }

      const before = applied;
      while (applied < timeline.length && timeline[applied].time <= time) {
        state = applyMidiEvent(state, timeline[applied].event);
        applied += 1;
      }
      if (rewound || applied !== before) setControllerState(state);

      const active = new Set<ActiveControlId>();
      for (let i = applied - 1; i >= 0; i -= 1) {
        if (timeline[i].time <= time - HIGHLIGHT_MS) break;
        const id = getActiveControlId(timeline[i].event);
        if (id) active.add(id);
      }
      const activeKey = [...active].sort().join();
      if (activeKey !== highlighted) {
        highlighted = activeKey;
        setActiveControlIds(active);
      }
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
        if (time > endTime) {
          silentStartRef.current = null;
          setIsPlayingLog(false);
        }
      } else {
        setIsPlayingLog(false);
      }
      frame = requestAnimationFrame(tick);
    };

    setControllerState(initialControllerState);
    setActiveControlIds(new Set());
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [timeline, speed, getAudio]);

  const reset = () => {
    const audio = getAudio();
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    silentStartRef.current = null;
    setControllerState(initialControllerState);
    setActiveControlIds(new Set());
  };

  const play = () => {
    if (events.length === 0) return;
    const audio = getAudio();
    if (audio) {
      audio.play().catch((error) => console.error("Audio could not play", error));
    } else {
      silentStartRef.current = performance.now();
    }
  };

  return {
    controllerState,
    setControllerState,
    activeControlIds,
    isPlayingLog,
    play,
    reset,
  };
}

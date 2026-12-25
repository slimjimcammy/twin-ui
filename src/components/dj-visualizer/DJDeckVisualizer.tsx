import FLX4Controller from "./components/layouts/FLX4Controller";
import type { RefObject } from "react";
import type { MidiLogEvent } from "./types/controller";
import "./styles/flx4.css";

type DJDeckVisualizerProps = {
  midiLog: MidiLogEvent[];
  speed?: number;
  audioRef?: RefObject<HTMLAudioElement | null>;
  startedAt?: number;
  className?: string;
};

export default function DJDeckVisualizer({
  midiLog,
  speed = 1,
  audioRef,
  startedAt,
  className = "",
}: DJDeckVisualizerProps) {
  return (
    <div className={`dj-visualizer-shell ${className}`}>
      <FLX4Controller
        events={midiLog}
        speed={speed}
        audioRef={audioRef}
        startedAt={startedAt}
      />
    </div>
  );
}

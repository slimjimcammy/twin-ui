import SB3 from "./SB3";
import Hardware from "./Hardware";
import "../../styles/hardware.css";
import "../../styles/sb3.css";
import { useState, type RefObject } from "react";
import FLX4Deck from "../decks/FLX4Deck";
import FLX4Mixer from "../decks/FLX4Mixer";
import { useMidiPlayback } from "../../hooks/useMidiPlayback";
import type { MidiLogEvent } from "../../types/controller";

const designs = new WeakMap<RefObject<HTMLAudioElement | null>, string>();

type FLX4ControllerProps = {
  events: MidiLogEvent[];
  speed?: number;
  audioRef?: RefObject<HTMLAudioElement | null>;
  startedAt?: number;
};

export default function FLX4Controller({
  events,
  speed = 1,
  audioRef,
  startedAt,
}: FLX4ControllerProps) {
  // Inline and expanded views share the same audio ref across remounts.
  const [skin, setSkin] = useState(() =>
    audioRef ? (designs.get(audioRef) ?? "flx4") : "flx4",
  );
  const {
    recentActions,
    controllerState,
    setControllerState,
    activeControlIds,
    isPlayingLog,
    play,
    reset,
  } = useMidiPlayback({
    events,
    speed,
    audioRef,
    startedAt,
  });

  const Faceplate = skin === "sb3" ? SB3 : Hardware;
  return (
    <div className="deck-preview">
      <div className="deck-tools">
        <select
          aria-label="Controller design"
          value={skin}
          onChange={(e) => {
            setSkin(e.target.value);
            if (audioRef) designs.set(audioRef, e.target.value);
          }}
        >
          <option value="flx4">Pioneer DDJ-FLX4</option>
          <option value="sb3">Pioneer DDJ-SB3</option>
        </select>

        {!audioRef && (
          <div className="deck-actions">
            <button onClick={play} disabled={isPlayingLog}>
              {isPlayingLog ? "Playing" : "▶  Play transition"}
            </button>

            <button onClick={reset}>Reset deck</button>
          </div>
        )}
      </div>

      <div inert={!!audioRef}>
        {skin !== "twin" ? (
          <Faceplate
            state={controllerState}
            update={setControllerState}
            active={activeControlIds}
            recent={recentActions}
          />
        ) : (
          <div className="visualizer-stage">
            <main className="flx-page">
              <div className="flx-controller">
                <FLX4Deck
                  side="LEFT"
                  state={controllerState.deck1}
                  activeControlIds={activeControlIds}
                  onChange={(deck1) =>
                    setControllerState((current) => ({
                      ...current,
                      deck1,
                    }))
                  }
                />

                <FLX4Mixer
                  state={controllerState.mixer}
                  activeControlIds={activeControlIds}
                  onChange={(mixer) =>
                    setControllerState((current) => ({
                      ...current,
                      mixer,
                    }))
                  }
                />

                <FLX4Deck
                  side="RIGHT"
                  state={controllerState.deck2}
                  activeControlIds={activeControlIds}
                  onChange={(deck2) =>
                    setControllerState((current) => ({
                      ...current,
                      deck2,
                    }))
                  }
                />
              </div>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}

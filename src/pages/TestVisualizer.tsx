import { useState } from "react";
import { DJDeckVisualizer } from "../components/dj-visualizer";
import midiLog from "../components/dj-visualizer/data/midiLog.json";
import { flx4Demo } from "../midi/flx4Demo";
export default function TestVisualizer() {
  const [demo, setDemo] = useState(false);
  const [check] = useState(flx4Demo);
  return (
    <div className="deck-lab">
      <div className="deck-tools">
        <select
          aria-label="Test recording"
          value={demo ? "check" : "sample"}
          onChange={(e) => setDemo(e.target.value === "check")}
        >
          <option value="sample">Original MIDI sample</option>
          <option value="check">FLX4 control check</option>
        </select>
      </div>
      <DJDeckVisualizer key={String(demo)} midiLog={demo ? check : midiLog} />
    </div>
  );
}

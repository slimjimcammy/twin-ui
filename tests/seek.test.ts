import assert from "node:assert/strict";
import { createMidiTimeline } from "../src/components/dj-visualizer/utils/midiTimeline";
import { initialControllerState } from "../src/components/dj-visualizer/state/initialControllerState";
import { applyMidiEvent } from "../src/components/dj-visualizer/utils/applyMidiEvent";
import { flx4Demo } from "../src/midi/flx4Demo";
import legacy from "../src/components/dj-visualizer/data/midiLog.json";
let checks = 0;
for (const events of [legacy, flx4Demo()]) {
  const first = Date.parse(events[0].timestamp);
  for (const delay of [0, 1500, -900]) {
    const origin = first - delay;
    const timeline = createMidiTimeline(
      [...events]
        .reverse()
        .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)),
      origin,
    );
    const sorted = [...events]
      .reverse()
      .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
    for (const t of [
      0,
      400,
      400,
      10000,
      1500,
      30000,
      0,
      54000,
      ...Array.from({ length: 110 }, (_, i) => (i * 15401) % 52000),
    ]) {
      const expected = sorted
        .filter((e) => Date.parse(e.timestamp) <= origin + t)
        .reduce(applyMidiEvent, initialControllerState);
      assert.deepEqual(timeline.at(t).state, expected);
      checks++;
    }
  }
}
const make = (ms: number, action: string, value: number) => ({
  timestamp: new Date(ms).toISOString(),
  action,
  value,
});
const t = createMidiTimeline(
  [
    make(500, "deck1_load", 127),
    make(950, "deck1_load", 0),
    make(1000, "deck1_high_eq_knob", 87),
  ],
  0,
);
assert.ok(t.at(920).recent.has("deck1_load"));
assert.ok(t.at(1179).active.has("channel1.high"));
assert.ok(!t.at(1180).active.has("channel1.high"));
assert.ok(!t.at(499).recent.size);
assert.ok(t.at(500).recent.has("deck1_load"));
console.log(
  checks,
  "playhead comparisons passed, plus held buttons and highlight boundaries",
);

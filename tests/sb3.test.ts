import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { findController } from "../src/midi/controllerMappings";
import { createMidiTranslator } from "../src/midi/translateMidi";
import { createMidiTimeline } from "../src/components/dj-visualizer/utils/midiTimeline";
import { initialControllerState as initial } from "../src/components/dj-visualizer/state/initialControllerState";
import { applyMidiEvent } from "../src/components/dj-visualizer/utils/applyMidiEvent";
import SB3 from "../src/components/dj-visualizer/components/layouts/SB3";

const map = findController("Pioneer DDJ-SB3")!.mapping;
const read = createMidiTranslator(map);
function event(status: number, key: number, value = 127, t = 0) {
  const e = read(Uint8Array.of(status, key, value), t);
  assert.ok(e);
  return e;
}
for (const ch of [0, 1]) {
  const id = ch ? "deck2" : "deck1";
  for (let mode = 0; mode < 8; mode++) {
    const select = event(144 + ch, [27, 30, 32, 34, 105, 107, 109, 110][mode]);
    assert.equal(applyMidiEvent(initial, select)[id].mode, mode);
    for (let shift = 0; shift < 2; shift++)
      for (let i = 0; i < 8; i++) {
        const note = mode * 16 + shift * 8 + i;
        const e = event(151 + ch, note);
        const state = applyMidiEvent(initial, e);
        assert.equal(state[id].mode, mode);
        assert.deepEqual(
          state[id].pads,
          initial[id].pads.map((_, j) => i === j),
        );
        assert.equal(e.action?.includes("shift_"), !!shift);
        assert.equal(
          applyMidiEvent(state, event(135 + ch, note))[id].pads[i],
          false,
        );
      }
  }
}
const events = [
  event(144, 11),
  event(176, 34, 66, 10),
  event(145, 26, 127, 30),
  event(180, 2, 30, 40),
  event(180, 34, 90, 40),
  event(181, 4, 90, 50),
  event(181, 36, 12, 50),
  event(149, 72, 127, 70),
  event(152, 127, 127, 80),
  event(145, 23, 127, 95),
  event(182, 31, 100, 110),
];
const timeline = createMidiTimeline(events, 0);
for (const t of [110, 0, 49, 80, 100, 10, 125]) {
  assert.deepEqual(
    timeline.at(t).state,
    events
      .filter((e) => Date.parse(e.timestamp) <= t)
      .reduce(applyMidiEvent, initial),
  );
}
const { state, active, recent } = timeline.at(120);
assert.equal(state.deck1.fxDepth, (100 * (30 * 128 + 90)) / 16383);
assert.equal(state.deck2.fxDepth, (100 * (90 * 128 + 12)) / 16383);
assert.ok(state.deck2.keyLock && state.deck2.vinyl && state.deck2.fxButtons[1]);
const html = renderToStaticMarkup(
  createElement(SB3, { state, active, recent, update: () => {} }),
);
assert.equal(html.match(/aria-label="Deck [12] Pad [1-8]"/g)?.length, 16);
for (const name of [
  "Deck 2 FX 2",
  "Deck 2 Vinyl",
  "Deck 2 Pad 8",
  "Deck 1 Jog wheel",
  "Deck 2 Key lock",
  "Crossfader",
]) {
  assert.ok(
    html
      .split("<")
      .find((tag) => tag.includes('aria-label="' + name + '"'))
      ?.includes(" lit"),
    name,
  );
}
console.log(
  "SB3 passed: 256 pad combinations, mode buttons, stereo FX banks, seek state and rendered controls.",
);

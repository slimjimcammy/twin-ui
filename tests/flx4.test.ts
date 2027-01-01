import assert from "node:assert/strict";
import { findController } from "../src/midi/controllerMappings";
import { createMidiTranslator } from "../src/midi/translateMidi";
import { applyMidiEvent } from "../src/components/dj-visualizer/utils/applyMidiEvent";
import { physicalAction } from "../src/components/dj-visualizer/utils/flxActions";
import { initialControllerState as initial } from "../src/components/dj-visualizer/state/initialControllerState";
import { flx4Demo } from "../src/midi/flx4Demo";
import sample from "../src/components/dj-visualizer/data/midiLog.json";

const map = findController("Pioneer DDJ-FLX4")!.mapping;
const translate = createMidiTranslator(map);
let state = initial;
const send = (status: number, key: number, value = 127) => {
  const event = translate(Uint8Array.of(status, key, value), 0);
  assert.ok(event, [status, key].join(" "));
  state = applyMidiEvent(state, JSON.parse(JSON.stringify(event)));
  return event;
};
// Independent MIDI-IN address inventory transcribed from E1 in decimal.
const addresses = new Set<string>();
function expectKeys(status: number, keys: number[]) {
  for (const key of keys) {
    const address = [status, key]
      .map((v) => v.toString(16).toUpperCase().padStart(2, "0"))
      .join(" ");
    addresses.add(address);
    assert.ok(map[address], address);
  }
}
for (const ch of [0, 1]) {
  expectKeys(
    144 + ch,
    [
      11, 14, 12, 72, 63, 54, 103, 16, 76, 17, 78, 77, 80, 81, 62, 83, 61, 88,
      92, 96, 84, 104, 102, 82, 27, 105, 30, 107, 32, 109, 34, 111,
    ],
  );
  expectKeys(
    176 + ch,
    [34, 35, 41, 33, 0, 32, 4, 36, 7, 39, 11, 43, 15, 47, 19, 51],
  );
  for (const shifted of [0, 1]) {
    for (let mode = 0; mode < 8; mode++) {
      for (let i = 0; i < 8; i++) {
        const status = 151 + ch * 2 + shifted,
          key = mode * 16 + i;
        expectKeys(status, [key]);
        const deck = ch ? "deck2" : "deck1";
        const event = send(status, key);
        assert.equal(physicalAction(event.action!), deck + "_pad_" + (i + 1));
        assert.equal(state[deck].mode, mode);
        assert.deepEqual(
          state[deck].pads,
          Array.from({ length: 8 }, (_, j) => j === i),
        );
        send(status - 16, key, 75);
        assert.deepEqual(state, {
          ...initial,
          [deck]: { ...initial[deck], mode },
        });
        state = initial;
      }
    }
  }
}
expectKeys(148, [16, 17, 99, 100, 74, 102, 75, 107, 71, 67]);
expectKeys(149, [16, 17, 71, 67]);
expectKeys(180, [2, 34]);
expectKeys(150, [99, 120, 0, 8, 1, 9, 109, 65, 66, 70, 104, 71, 122]);
expectKeys(
  182,
  [8, 40, 23, 55, 24, 56, 31, 63, 5, 37, 12, 44, 13, 45, 64, 100],
);
assert.deepEqual(new Set(Object.keys(map)), addresses);
for (const address of addresses) {
  const [status, key] = address.split(" ").map((x) => parseInt(x, 16));
  const event = send(status, key, 100);
  assert.equal(event.midi, address + " 64");
  if (status < 176) send(status, key, 0);
}
state = initial;
for (const [address, action] of Object.entries(map)) {
  if (!action.endsWith("_lsb")) continue;
  const [status, key] = address.split(" ").map((x) => parseInt(x, 16));
  for (const v of [0, 8192, 8203, 16383]) {
    send(status, key - 32, v >> 7);
    const e = send(status, key, v & 127);
    assert.equal(e.action, action.slice(0, -4));
    assert.equal(e.value14, v);
  }
}
assert.equal(state.mixer.crossfader, 100);
assert.equal(state.mixer.channel2.high, 100);
assert.equal(state.mixer.headphones, 100);
assert.equal(state.mixer.mic, 100);
state = initial;
send(144, 14);
send(144, 72);
send(144, 96);
assert.deepEqual(state, initial);
send(144, 11);
send(128, 11);
assert.ok(state.deck1.playing);
send(182, 64, 1);
send(182, 64, 1);
send(182, 100, 127);
assert.equal(state.mixer.browse, 1);
send(144, 54);
assert.ok(state.deck1.touched);
send(144, 54, 0);
assert.ok(!state.deck1.touched);
send(176, 41, 65);
send(176, 41, 65);
assert.equal(state.deck1.jogRotation, 10);
send(150, 0);
send(150, 0, 0);
send(150, 1);
send(150, 1, 0);
assert.ok(state.mixer.smart && state.mixer.cfx);
for (const mask of [3, 2, 1]) {
  send(148, 16, mask & 1 ? 127 : 0);
  send(148, 17, 0);
  send(149, 16, 0);
  send(149, 17, mask & 2 ? 127 : 0);
  assert.equal(state.mixer.fxRoute, mask);
}
assert.equal(translate(Uint8Array.of(176, 2, 99)), null);
assert.equal(translate(Uint8Array.of(159, 0, 127)), null);
assert.equal(findController("DDJ-SB3")!.mapping["98 00"], "deck2_hot_cue_1");
assert.equal(findController("DJ-505")!.mapping["90 00"], "deck1_play");
const demo = flx4Demo();
for (const events of [demo, sample]) {
  const replay = events.reduce(applyMidiEvent, initial);
  assert.ok(!JSON.stringify(replay).includes("null"));
}
console.log(
  addresses.size,
  "MIDI-IN addresses, 256 pad combinations,",
  demo.length,
  "demo events,",
  sample.length,
  "legacy events passed",
);

// Server-render the same faceplate used on posts and check the addressed control.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Hardware from "../src/components/dj-visualizer/components/layouts/Hardware";
import { getActiveControlId } from "../src/components/dj-visualizer/utils/getActiveControlId";
function checkLit(status: number, key: number, name: string) {
  state = initial;
  const event = send(status, key);
  const id = getActiveControlId(event);
  const html = renderToStaticMarkup(
    createElement(Hardware, {
      state,
      update: () => {},
      recent: new Set([event.action!, physicalAction(event.action!)]),
      active: new Set(id ? [id] : []),
    }),
  );
  const tag = html
    .split("<")
    .find((s) => s.includes('aria-label="' + name + '"'));
  assert.ok(tag?.includes(" lit"), name);
}
checkLit(0x96, 0x00, "Smart CFX");
checkLit(0x96, 0x01, "Smart fader");
checkLit(0x96, 0x7a, "Deck 2 Load");
checkLit(0x94, 0x6b, "Beat up");
checkLit(0x9a, 0x77, "Deck 2 Pad 8");
checkLit(0xb6, 0x0c, "Headphone mix");
checkLit(0x90, 0x0e, "Deck 1 Play / pause");
checkLit(0xb6, 0x64, "Browse");
console.log("Rendered FLX4 control highlights passed");

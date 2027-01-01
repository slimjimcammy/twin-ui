import { findController } from "./controllerMappings";
import { createMidiTranslator } from "./translateMidi";
import type { MidiLogEvent } from "../components/dj-visualizer";

// Silent hardware check. Generate bytes, not pretranslated actions, to exercise recording too.
export function flx4Demo() {
  const translate = createMidiTranslator(findController("DDJ-FLX4")!.mapping);
  const events: MidiLogEvent[] = [];
  let t = 0;
  function send(status: number, key: number, value: number, delay = 0) {
    const event = translate(Uint8Array.of(status, key, value), t);
    if (!event) throw Error("Missing FLX4 demo mapping: " + [status, key]);
    events.push(event);
    t += delay;
  }
  function press(status: number, key: number) {
    send(status, key, 127, 200);
    send(status, key, 0, 140);
  }
  function sweep(status: number, key: number) {
    for (let i = 0; i <= 32; i++) {
      const v = Math.round(8191.5 * (1 + Math.sin((i * Math.PI) / 16)));
      send(status, key, v >> 7);
      send(status, key + 32, v & 127, 24);
    }
  }
  for (let i = 0; i < 8; i++) send(0xb6, 0x40, 1, 80);
  press(0x96, 0x41);
  for (let side = 0; side < 2; side++) {
    const note = 0x90 + side,
      cc = 0xb0 + side;
    press(0x96, 0x46 + side);
    press(note, 0x0c);
    press(note, 0x0b);
    send(note, 0x36, 127);
    for (let i = 0; i < 24; i++) send(cc, 0x22, i < 16 ? 67 : 61, 40);
    send(note, 0x36, 0);
    for (const key of [0x10, 0x11, 0x51, 0x53, 0x4d, 0x58, 0x54])
      press(note, key);
    for (const key of [0, 4, 7, 11, 15, 19]) sweep(cc, key);
    sweep(0xb6, 0x17 + side);
    const banks = [0x1b, 0x1e, 0x20, 0x22, 0x69, 0x6b, 0x6d, 0x6f];
    for (const [i, key] of banks.entries()) {
      if (i >= 4) send(note, 0x3f, 127);
      press(note, key);
      if (i >= 4) send(note, 0x3f, 0);
      press(0x97 + 2 * side, i * 16 + i);
      send(note, 0x3f, 127);
      press(0x98 + 2 * side, i * 16 + 7 - i);
      send(note, 0x3f, 0);
    }
  }
  send(0x90, 0x3f, 127);
  for (const key of [0x0e, 0x48, 0x4c, 0x4e, 0x50, 0x3e, 0x3d, 0x60, 0x68])
    press(0x90, key);
  for (const key of [0x42, 0x68, 0x7a, 0x78, 8, 9]) press(0x96, key);
  for (const key of [0x64, 0x66, 0x6b, 0x43]) press(0x94, key);
  send(0x90, 0x3f, 0);
  for (const key of [5, 8, 12, 13, 31]) sweep(0xb6, key);
  for (const key of [0x63, 0, 1]) press(0x96, key);
  for (const route of [2, 3, 1]) {
    send(0x94, 16, route & 1 ? 127 : 0);
    send(0x94, 17, 0);
    send(0x95, 16, 0);
    send(0x95, 17, route & 2 ? 127 : 0, 480);
  }
  for (const key of [0x63, 0x4a, 0x4b, 0x47]) press(0x94, key);
  sweep(0xb4, 2);
  return events;
}

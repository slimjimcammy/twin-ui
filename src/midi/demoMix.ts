import { findController } from "./controllerMappings";
import { createMidiTranslator } from "./translateMidi";

// 32 bars at 128 BPM. The second track comes in on bar 9, bass swaps on bar 17.
export function demoMix() {
  const messages: { at: number; bytes: Uint8Array }[] = [];
  const send = (at: number, status: number, key: number, value: number) => {
    messages.push({ at, bytes: Uint8Array.of(status, key, value) });
  };
  function press(at: number, deck: number, key: number) {
    send(at, 0x90 + deck, key, 127);
    send(at + 180, 0x90 + deck, key, 0);
  }
  function fade(
    status: number,
    key: number,
    from: number,
    to: number,
    start: number,
    end: number,
  ) {
    const steps = Math.max(1, Math.ceil((end - start) / 40));
    for (let i = 0; i <= steps; i++) {
      const value = Math.round(
        16383 *
          (from + ((to - from) * (1 - Math.cos((Math.PI * i) / steps))) / 2),
      );
      const t = Math.round(start + ((end - start) * i) / steps);
      send(t, status, key, value >> 7);
      send(t, status, key + 32, value & 127);
    }
  }
  fade(0xb0, 19, 1, 1, 0, 0);
  fade(0xb1, 19, 0, 0, 0, 0);
  fade(0xb1, 15, 0, 0, 0, 0);
  press(0, 0, 11);
  press(1900, 1, 84);
  press(3700, 1, 12);
  for (let i = 0; i < 16; i++) send(5400 + i * 40, 0xb1, 0x21, 66);
  fade(0xb1, 0, 0.5, 0.54, 6500, 8100);
  press(9500, 1, 88);
  press(11400, 1, 12);
  press(15000, 1, 11);
  fade(0xb1, 19, 0, 1, 15000, 28500);
  fade(0xb0, 7, 0.5, 0.34, 22100, 28500);
  fade(0xb0, 15, 0.5, 0, 28700, 30000);
  fade(0xb1, 15, 0, 0.5, 29700, 30400);
  fade(0xb0, 11, 0.5, 0.15, 32200, 38500);
  fade(0xb6, 23, 0.5, 0.87, 37500, 46000);
  fade(0xb0, 19, 1, 0, 39800, 48600);
  press(49800, 0, 11);
  fade(0xb6, 23, 0.87, 0.5, 51500, 53000);
  fade(0xb0, 15, 0, 0.5, 53100, 54200);
  fade(0xb0, 11, 0.15, 0.5, 54200, 55000);
  fade(0xb0, 7, 0.34, 0.5, 55000, 56000);
  press(57500, 0, 12);
  const translate = createMidiTranslator(findController("DDJ-FLX4")!.mapping);
  return messages
    .sort((a, b) => a.at - b.at)
    .map(({ at, bytes }) => translate(bytes, at)!);
}

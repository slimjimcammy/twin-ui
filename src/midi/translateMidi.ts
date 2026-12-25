import type { MidiLogEvent } from "../components/dj-visualizer";
import type { ControllerMapping } from "./controllerMappings";

const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");

/** Returns a function that turns raw MIDI messages into named deck actions. */
export function createMidiTranslator(mapping: ControllerMapping) {
  const lastValues = new Map<string, number>();

  return (
    data: Uint8Array | null,
    time: number = Date.now()
  ): MidiLogEvent | null => {
    if (!data || data.length < 3) return null;
    const [status, data1, data2] = data;

    // Some controllers send a "note off" message when a button is released.
    const isNoteOff = (status & 0xf0) === 0x80;
    const key = `${hex(isNoteOff ? status + 0x10 : status)} ${hex(data1)}`;
    const value = isNoteOff ? 0 : data2;

    const action = mapping[key];
    if (!action) return null;

    // Jog wheels repeat the same value while turning, so keep those.
    if (!action.includes("jog") && lastValues.get(action) === value) return null;
    lastValues.set(action, value);

    return {
      timestamp: new Date(time).toISOString(),
      action,
      midi: `${hex(status)} ${hex(data1)} ${hex(data2)}`,
      value,
    };
  };
}

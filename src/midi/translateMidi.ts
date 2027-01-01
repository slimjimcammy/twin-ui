import type { MidiLogEvent } from "../components/dj-visualizer";
import type { ControllerMapping } from "./controllerMappings";

const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");

/** Returns a function that turns raw MIDI messages into named deck actions. */
export function createMidiTranslator(mapping: ControllerMapping) {
  const highResolution = Object.values(mapping).some((action) =>
    action.endsWith("_lsb"),
  );
  const lastValues = new Map<string, number>();
  const coarse = new Map<string, number>();

  return (
    data: Uint8Array | null,
    time: number = Date.now(),
  ): MidiLogEvent | null => {
    if (!data || data.length < 3) return null;
    const [status, data1, data2] = data;

    // Some controllers send a "note off" message when a button is released.
    const isNoteOff = (status & 0xf0) === 0x80;
    const key = `${hex(isNoteOff ? status + 0x10 : status)} ${hex(data1)}`;
    const value = isNoteOff ? 0 : data2;

    const action = mapping[key];
    if (!action) return null;

    if (!highResolution) {
      // Preserve existing DJ-505 filtering.
      if (!action.includes("jog") && lastValues.get(action) === value)
        return null;
      lastValues.set(action, value);
    }

    // Keep repeated encoder steps, button pulses and the first event of each take.
    // Store raw bytes and a 14-bit value only when a matching MSB is available.
    const base = action.replace(/_lsb$/, "");
    if (action === base && (status & 0xf0) === 0xb0) coarse.set(base, value);
    const msb = coarse.get(base);
    const fine = base !== action && msb !== undefined;

    return {
      timestamp: new Date(time).toISOString(),
      action: fine ? base : action,
      ...(fine ? { value14: msb * 128 + value } : {}),
      midi: `${hex(status)} ${hex(data1)} ${hex(data2)}`,
      value,
    };
  };
}

import type { ActiveControlId, MidiLogEvent } from "../types/controller";
import { initialControllerState } from "../state/initialControllerState";
import { applyMidiEvent } from "./applyMidiEvent";
import { physicalAction } from "./flxActions";
import { getActiveControlId } from "./getActiveControlId";

const HIGHLIGHT_MS = 180;
const INTERVAL = 128;
const momentary =
  /^(deck[12]_(shift_)?(load|loop_half|loop_double)|(?:shift_)?(browse_knob_click|beat_up|beat_down))$/;

// All times are relative to audio zero. A seek restores the preceding checkpoint
// and applies at most 127 more events, including presses held across the jump.
export function createMidiTimeline(events: MidiLogEvent[], startedAt?: number) {
  const timed = events
    .map((event) => ({ event, time: Date.parse(event.timestamp) }))
    .filter((e) => Number.isFinite(e.time))
    .sort((a, b) => a.time - b.time);
  const origin = startedAt ?? timed[0]?.time ?? 0;
  const points = timed.map(({ event, time }) => ({
    event,
    time: time - origin,
  }));
  let state = initialControllerState;
  let held = new Set<string>();
  let cursor = 0;
  const checkpoints = [{ state, held: new Set(held) }];
  function advance() {
    const event = points[cursor++].event;
    state = applyMidiEvent(state, event);
    if (event.action && momentary.test(event.action)) {
      if (event.value) held.add(event.action);
      else held.delete(event.action);
    }
  }
  while (cursor < points.length) {
    advance();
    if (cursor % INTERVAL === 0)
      checkpoints.push({ state, held: new Set(held) });
  }
  function at(time: number) {
    let lo = 0,
      hi = points.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (points[mid].time <= time) lo = mid + 1;
      else hi = mid;
    }
    const index = Math.floor(lo / INTERVAL);
    if (cursor > lo || cursor < index * INTERVAL) {
      cursor = index * INTERVAL;
      state = checkpoints[index].state;
      held = new Set(checkpoints[index].held);
    }
    while (cursor < lo) advance();
    const recent = new Set(held);
    for (const action of held) recent.add(physicalAction(action));
    const active = new Set<ActiveControlId>();
    for (
      let i = cursor - 1;
      i >= 0 && points[i].time > time - HIGHLIGHT_MS;
      i--
    ) {
      const { event } = points[i];
      if (event.action) {
        recent.add(event.action);
        recent.add(physicalAction(event.action));
      }
      const id = getActiveControlId(event);
      if (id) active.add(id);
    }
    return { state, active, recent };
  }
  return { at, endTime: (points[points.length - 1]?.time ?? 0) + HIGHLIGHT_MS };
}

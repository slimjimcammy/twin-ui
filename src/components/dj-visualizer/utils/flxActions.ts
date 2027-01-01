import { sb3Modes } from "../../../midi/sb3";
import { modes } from "../../../midi/flx4";

// Auxiliary gestures light the same physical key without invoking its unshifted function.
export function physicalAction(action: string) {
  const plain = action
    .replace(/^(deck[12]_)?shift_/, "$1")
    .replace(/_lsb$/, "");
  const pad = parsePad(plain);
  if (pad) return plain.slice(0, 6) + "pad_" + (pad.index + 1);
  return plain.replace(/sync_long$/, "sync");
}

export function modeIndex(name: string) {
  return name.startsWith("sb3_")
    ? sb3Modes.indexOf(name.slice(4))
    : modes.indexOf(name);
}
const padPattern = new RegExp(
  "^deck[12]_(?:shift_)?(" +
    [...modes, ...sb3Modes.map((m) => "sb3_" + m)].join("|") +
    ")_([1-8])(?:_activate|_clear)?$",
);
export function parsePad(action: string) {
  const match = action.match(padPattern);
  return match
    ? { mode: modeIndex(match[1]), index: Number(match[2]) - 1 }
    : null;
}

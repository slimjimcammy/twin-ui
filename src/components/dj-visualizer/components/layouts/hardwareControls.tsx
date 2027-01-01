import {
  type Dispatch,
  type SetStateAction,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { ControllerState, ActiveControlId } from "../../types/controller";

// Faceplate coordinates follow the 2048px overhead reference, centered on each control.
export const unit = (v: number) => v / 20.48 + "cqw";
export const at = (x: number, y: number, w?: number, h = w): CSSProperties => ({
  left: unit(x),
  top: unit(y - 16),
  width: w ? unit(w) : undefined,
  height: h ? unit(h) : undefined,
});
export function label(x: number, y: number, text: string, size = 16, cls = "") {
  return (
    <span
      key={text + x + y}
      className={"ink " + cls}
      style={{ ...at(x, y), fontSize: unit(size) }}
    >
      {text}
    </span>
  );
}
export type Props = {
  state: ControllerState;
  update: Dispatch<SetStateAction<ControllerState>>;
  active: Set<ActiveControlId>;
  recent: Set<string>;
};
export function key(
  x: number,
  y: number,
  w: number,
  h: number,
  name: string,
  face: ReactNode,
  cls = "",
  on = false,
  press?: () => void,
) {
  return (
    <button
      key={name}
      type="button"
      className={"hw-key " + cls + (on ? " lit" : "")}
      aria-label={name}
      title={name}
      style={at(x, y, w, h)}
      onClick={press}
    >
      {face}
    </button>
  );
}

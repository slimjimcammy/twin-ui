import { at } from "./hardwareControls";
export default function Dial({
  x,
  y,
  name,
  value,
  change,
  kind = "dial",
  lit = false,
  travel,
}: {
  x: number;
  y: number;
  name: string;
  value: number;
  change: (n: number) => void;
  kind?: string;
  lit?: boolean;
  travel?: number;
}) {
  const jog = kind === "platter",
    horizontal = kind === "cross",
    tempo = kind === "pitch",
    fader = horizontal || tempo || kind === "volume";
  const length = travel ?? (tempo ? 254 : 166);
  const size = jog ? 604 : fader ? 100 : 64;
  const set = (v: number) => change(jog ? v : Math.min(100, Math.max(0, v)));
  const angle = jog ? value : (value - 50) * 2.8;
  const position = (tempo || horizontal ? value : 100 - value) + "%";
  return (
    <div
      role="slider"
      aria-label={name}
      title={name}
      aria-valuenow={
        jog ? Math.round(((value % 360) + 360) % 360) : Math.round(value)
      }
      aria-valuemax={jog ? 360 : 100}
      tabIndex={0}
      className={"move " + kind + (lit ? " lit" : "")}
      style={at(
        x,
        y,
        horizontal ? length : size,
        fader && !horizontal ? length : size,
      )}
      onKeyDown={(e) => {
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          set(value + (e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : -1));
        }
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.start = String(e.clientY);
        e.currentTarget.dataset.value = String(value);
      }}
      onPointerMove={(e) => {
        const el = e.currentTarget;
        if (!el.hasPointerCapture(e.pointerId)) return;
        const box = el.getBoundingClientRect();
        const u = (e.clientX - box.left) / box.width,
          v = (e.clientY - box.top) / box.height;
        set(
          jog
            ? (Math.atan2(u - 0.5, 0.5 - v) * 180) / Math.PI
            : fader
              ? 100 * (horizontal ? u : tempo ? v : 1 - v)
              : Number(el.dataset.value) +
                ((Number(el.dataset.start) - e.clientY) * 36) / box.width,
        );
      }}
    >
      {fader ? (
        <>
          <i className="rail" />
          <b style={horizontal ? { left: position } : { top: position }} />
        </>
      ) : (
        <b style={{ transform: "rotate(" + angle + "deg)" }}>{jog && <i />}</b>
      )}
    </div>
  );
}

import { cn } from "../cn";
import "./seekBar.css";

interface SeekBarProps {
  className?: string;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}

export function SeekBar({
  className,
  currentTime,
  duration,
  onSeek,
}: SeekBarProps) {
  const end = Number.isFinite(duration) ? Math.max(0, duration) : 0;
  const value = Math.min(end, Math.max(0, currentTime));
  const pct = end ? (value / end) * 100 : 0;
  return (
    <div
      className={cn(
        "w-full flex items-center gap-3 px-4 tabular-nums text-xs text-subtitle",
        className,
      )}
    >
      <span>{clock(value)}</span>
      <input
        type="range"
        aria-label="Playback position"
        aria-valuetext={clock(value) + " of " + clock(end)}
        className="twin-seek"
        min={0}
        max={end}
        step="any"
        value={value}
        disabled={!end}
        style={{
          backgroundImage: `linear-gradient(90deg,#f5f6fa ${pct}%,#343b4c ${pct}%)`,
        }}
        onChange={(e) => onSeek(e.currentTarget.valueAsNumber)}
        onKeyDown={(e) => {
          if (
            ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)
          ) {
            e.preventDefault();
            const forward = e.key === "ArrowRight" || e.key === "ArrowUp";
            onSeek(
              Math.min(
                end,
                Math.max(0, value + (forward ? 1 : -1) * (e.shiftKey ? 5 : 1)),
              ),
            );
          }
        }}
      />
      <span>{clock(end)}</span>
    </div>
  );
}

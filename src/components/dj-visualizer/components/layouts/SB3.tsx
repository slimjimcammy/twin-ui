import Dial from "./Dial";
import { type Props, key, label, unit } from "./hardwareControls";

// The two wings repeat the same control order, including the tempo sliders.
export default function SB3({ state, update, active, recent }: Props) {
  const m = state.mixer;
  const mix = (patch: Partial<typeof m>) =>
    update((s) => ({ ...s, mixer: { ...s.mixer, ...patch } }));
  function side(n: 1 | 2) {
    const id = `deck${n}` as const,
      ch = `channel${n}` as const,
      d = state[id],
      c = m[ch];
    const deck = (patch: Partial<typeof d>) =>
      update((s) => ({ ...s, [id]: { ...s[id], ...patch } }));
    const channel = (patch: Partial<typeof c>) =>
      update((s) => ({
        ...s,
        mixer: { ...s.mixer, [ch]: { ...s.mixer[ch], ...patch } },
      }));
    const hit = (action: string) => recent.has(id + "_" + action);
    const name = "Deck " + n + " ",
      cx = n === 1 ? 853 : 1118;
    return (
      <div key={id}>
        <div className="wing" style={{ left: unit(n === 1 ? 0 : 1200) }}>
          <i className="fx-outline" />
          {label(94, 86, "FX " + n, 22)}
          {[0, 1, 2].map((i) => (
            <div key={i}>
              {key(
                94 + 102 * i,
                160,
                65,
                32,
                name + "FX " + (i + 1),
                i + 1,
                "sb-key",
                d.fxButtons[i] ||
                  hit("fx_button_" + i) ||
                  (i === 0 && n === 1 && m.fxOn),
                () =>
                  deck({
                    fxButtons: d.fxButtons.map((v, j) => (i === j ? !v : v)),
                  }),
              )}
              {label(
                94 + i * 102,
                187,
                ["SELECT", "◀ BEAT", "BEAT ▶"][i],
                12,
                "sub",
              )}
            </div>
          ))}
          {label(420, 108, "LEVEL", 14)}
          <Dial
            name={name + "FX level"}
            x={420}
            y={160}
            value={d.fxDepth ?? (n === 1 ? m.fxLevel : 50)}
            change={(fxDepth) => deck({ fxDepth })}
            lit={
              ["0", "1", "2", "shift"].some((k) => hit("fx_knob_" + k)) ||
              (n === 1 && recent.has("fx_level_knob"))
            }
          />
          {label(543, 127, "KEY\nLOCK", 15)}
          {key(
            543,
            160,
            64,
            32,
            name + "Key lock",
            "▬",
            "sb-key",
            d.keyLock || hit("key_lock"),
            () => deck({ keyLock: !d.keyLock }),
          )}
          {label(543, 193, "TEMPO\nRANGE", 12, "sub")}
          <Dial
            name={name + "Tempo"}
            kind="pitch"
            travel={184}
            x={677}
            y={178}
            value={d.tempo}
            change={(tempo) => deck({ tempo })}
            lit={active.has(`${id}.tempo`)}
          />
          {["−", "0", "+"].map((t, i) => label(614, 86 + i * 92, t, 17))}
          {label(677, 315, "TEMPO", 15)}
          {key(
            94,
            269,
            50,
            50,
            name + "Deck " + (n + 2),
            n + 2,
            "round cue-key",
            d.layer || hit("layer"),
            () => deck({ layer: !d.layer }),
          )}
          {label(94, 305, "DECK", 14)}
          {label(191, 278, "− SEARCH +", 13, "search sub")}
          <Dial
            name={name + "Jog wheel"}
            kind="platter"
            x={385}
            y={518}
            value={d.jogRotation}
            change={(jogRotation) => deck({ jogRotation })}
            lit={d.touched || active.has(`${id}.jog`)}
          />
          {label(190, 785, "−\nREV", 14)}
          {label(581, 785, "+\nFWD", 14)}
          {label(94, 660, "SHIFT", 14)}
          {key(
            94,
            691,
            36,
            36,
            name + "Shift",
            "",
            "",
            d.shift || hit("shift"),
            () => deck({ shift: !d.shift }),
          )}
          {key(
            94,
            764,
            52,
            52,
            name + "Sync",
            "SYNC",
            "round sb-key",
            d.sync || hit("sync"),
            () => deck({ sync: !d.sync }),
          )}
          {label(94, 805, "OFF", 11, "sub")}
          {key(
            94,
            874,
            106,
            106,
            name + "Cue",
            "CUE",
            "round transport",
            d.cue || hit("cue"),
            () => deck({ cue: !d.cue }),
          )}
          {key(
            94,
            988,
            106,
            106,
            name + "Play / pause",
            "▶ / Ⅱ",
            "round play transport",
            d.playing || hit("shift_play"),
            () => deck({ playing: !d.playing }),
          )}
          {label(94, 1052, "PLAY/PAUSE", 14)}
          {["HOT CUE", "FX FADE", "PAD SCRATCH", "SAMPLER"].map((mode, i) => {
            const x = 220 + 110 * i;
            return (
              <div key={mode}>
                {key(
                  x,
                  844,
                  91,
                  29,
                  name + mode,
                  mode,
                  "sb-key bank",
                  d.mode === i,
                  () => deck({ mode: i + (d.shift ? 4 : 0) }),
                )}
                {label(
                  x,
                  870,
                  ["BEAT JUMP", "ROLL", "SLICER", "TRANS"][i],
                  12,
                  d.mode === i + 4 ? "sub shifted" : "sub",
                )}
                {label(x - 29, 970, ["|◀", "◀◀", "▶▶", "CENSOR"][i], 10)}
              </div>
            );
          })}
          {d.pads.map((on, i) =>
            key(
              220 + 110 * (i % 4),
              919 + 98 * Math.floor(i / 4),
              92,
              80,
              name + "Pad " + (i + 1),
              "",
              "sb-key",
              on || hit("pad_" + (i + 1)),
              () => deck({ pads: d.pads.map((v, j) => (i === j ? !v : v)) }),
            ),
          )}
          {key(
            677,
            764,
            64,
            31,
            name + "Vinyl",
            "VINYL",
            "sb-key",
            d.vinyl || hit("vinyl"),
            () => deck({ vinyl: !d.vinyl }),
          )}
          {label(677, 790, "SLIP", 12, "sub")}
          {label(677, 815, "— LOOP —", 14)}
          {key(
            677,
            844,
            102,
            30,
            name + "Auto loop",
            "AUTO LOOP",
            "sb-key",
            d.loopExit || hit("auto_loop") || hit("reloop"),
            () => deck({ loopExit: !d.loopExit }),
          )}
          {label(677, 869, "RELOOP / EXIT", 12, "sub")}
          {["IN", "OUT"].map((t, i) => (
            <div key={t}>
              {label(647 + i * 60, 888, i ? "2X" : "1/2X", 14)}
              {key(
                647 + i * 60,
                912,
                44,
                30,
                name + "Loop " + t,
                "",
                "",
                i
                  ? d.loopOut || hit("loop_double") || hit("loop_out")
                  : d.loopIn || hit("loop_half") || hit("loop_in"),
                () => deck(i ? { loopOut: !d.loopOut } : { loopIn: !d.loopIn }),
              )}
              {label(647 + i * 60, 938, t, 12, "sub")}
            </div>
          ))}
          {n === 1 ? (
            label(677, 1018, "serato", 31, "brand")
          ) : (
            <>
              {label(677, 1021, "PERFORMANCE\nDJ CONTROLLER", 12)}
              {label(677, 1048, "DDJ-SB3", 21)}
            </>
          )}
        </div>
        {label(cx, 64, "LOAD", 15)}
        {key(cx, 90, 64, 32, name + "Load", "", "", hit("load"))}
        {(["trim", "high", "mid", "low", "filter"] as const).map((k, i) => {
          const y = 187 + i * 105;
          return (
            <div key={k}>
              {label(cx, y - 51, ["TRIM", "HI", "MID", "LOW", "FILTER"][i], 15)}
              {label(cx - 40, y + 42, i === 4 ? "LPF" : "MIN", 12)}
              {label(cx + 40, y + 42, i === 4 ? "HPF" : "MAX", 12)}
              <Dial
                x={cx}
                y={y}
                name={name + k}
                value={c[k]}
                change={(v) => channel({ [k]: v })}
                lit={active.has(`${ch}.${k}`)}
              />
            </div>
          );
        })}
        {label(cx, 684, String(n), 36)}
        {key(
          n === 1 ? 955 : 1016,
          644,
          34,
          34,
          name + "Headphone cue",
          n,
          "cue-key",
          c.cue || hit("headphones_cue"),
          () => channel({ cue: !c.cue }),
        )}
        <Dial
          x={cx}
          y={817}
          name={name + "Volume"}
          kind="volume"
          value={c.volume}
          change={(volume) => channel({ volume })}
          lit={
            active.has(`${ch}.volume`) ||
            hit("fader_start") ||
            hit("fader_sync") ||
            hit("fader_return")
          }
        />
      </div>
    );
  }
  return (
    <div className="hardware sb3" role="group" aria-label="DDJ-SB3">
      <div className="sb-bed">
        {side(1)}
        {side(2)}
        {label(985, 114, "BROWSE", 15)}
        {key(
          985,
          160,
          72,
          72,
          "Browse",
          <i
            className="browse-mark"
            style={{ transform: "rotate(" + m.browse * 15 + "deg)" }}
          />,
          "round transport",
          [...recent].some((a) => a.includes("browse")),
        )}
        {label(985, 208, "BACK", 12, "sub")}
        {label(985, 240, "MASTER LEVEL", 15)}
        <Dial
          x={985}
          y={292}
          name="Master level"
          value={m.master}
          change={(master) => mix({ master })}
          lit={active.has("mixer.master")}
        />
        {label(985, 334, "−∞             0", 13)}
        {label(985, 372, "HEADPHONES", 15)}
        {label(985, 397, "Ω LEVEL", 14)}
        <Dial
          x={985}
          y={451}
          name="Headphone level"
          value={m.level}
          change={(level) => mix({ level })}
          lit={recent.has("headphone_level")}
        />
        {label(985, 490, "MIN             MAX", 12)}
        {key(
          985,
          553,
          65,
          32,
          "Master cue",
          "MASTER",
          "cue-key",
          m.masterCue || recent.has("master_headphones_cue"),
          () => mix({ masterCue: !m.masterCue }),
        )}
        {label(985, 600, "Ω CUE", 15)}
        {label(985, 702, "CHANNEL LEVEL", 13)}
        <div className="sb-meter">
          {[0, 1].map((i) => (
            <div key={i}>
              {["#ff4248", "#ffac42", "#ffac42", "#bef039", "#bef039"].map(
                (color, j) => (
                  <i key={j} style={{ backgroundColor: color }} />
                ),
              )}
            </div>
          ))}
        </div>
        {label(985, 944, "Pioneer DJ", 32, "brand")}
        <Dial
          x={985}
          y={1031}
          name="Crossfader"
          kind="cross"
          value={m.crossfader}
          change={(crossfader) => mix({ crossfader })}
          lit={active.has("mixer.crossfader")}
        />
      </div>
    </div>
  );
}
